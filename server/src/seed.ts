import mongoose from "mongoose";
import { env } from "./config/env";
import { connectDatabase } from "./config/db";
import { User } from "./models/User";
import { ServiceCatalog } from "./models/ServiceCatalog";
import { CaseStudyModel } from "./models/CaseStudy";
import { FaqModel } from "./models/Faq";
import { ConsultationModel } from "./models/Consultation";
import {
  SEED_CASE_STUDIES,
  SEED_FAQS,
  SEED_SERVICES,
} from "./data/seedCatalog";

function getProductionAdminCredentials(): { email: string; password: string } {
  const email = env.initialAdminEmail;
  const password = env.initialAdminPassword;
  if (!email || !password) {
    throw new Error(
      "Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD before seeding production."
    );
  }
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 12 || password.length > 72) {
    throw new Error(
      "Production admin bootstrap requires a valid email and a 12–72 character password."
    );
  }
  return { email, password };
}

async function ensureProductionAdmin(): Promise<void> {
  const { email, password } = getProductionAdminCredentials();

  const existingAdmin = await User.findOne({ email });
  if (existingAdmin) {
    if (existingAdmin.role !== "admin") {
      throw new Error(
        "INITIAL_ADMIN_EMAIL belongs to a non-admin account; choose a different email."
      );
    }
    console.log("[Seed] Production admin account already exists; no changes made.");
    return;
  }

  await User.create({
    name: "QviSoft Admin",
    email,
    password,
    company: "QviSoft Technical Services",
    role: "admin",
  });
  console.log("[Seed] Created the initial production admin account.");
}

async function ensureDevelopmentAccounts() {
  let standardUser = await User.findOne({ email: "user@qvisoft.com" });
  if (!standardUser) {
    standardUser = await User.create({
      name: "Aarav Mehta",
      email: "user@qvisoft.com",
      password: "User@12345",
      company: "Northbridge Logistics",
      role: "user",
    });
    console.log("[Seed] Created development demo user.");
  }

  let adminUser = await User.findOne({ email: "admin@qvisoft.com" });
  if (!adminUser) {
    await User.create({
      name: "QviSoft Admin",
      email: "admin@qvisoft.com",
      password: "Admin@12345",
      company: "QviSoft Technical Services",
      role: "admin",
    });
    console.log("[Seed] Created development demo admin.");
  }

  return standardUser;
}

async function seedDevelopmentConsultations(
  standardUser: NonNullable<Awaited<ReturnType<typeof User.findOne>>>
): Promise<void> {
  const existingConsultations = await ConsultationModel.countDocuments();
  if (existingConsultations > 0) {
    console.log(
      `[Seed] Skipping consultation sample insert (${existingConsultations} records already exist).`
    );
    return;
  }

  await ConsultationModel.insertMany([
    {
      name: standardUser.name,
      email: standardUser.email,
      company: standardUser.company || "Northbridge Logistics",
      service: "Website Development",
      message:
        "We need a modern B2B shipment tracking portal with role-based customer logins and SEO-ready landing pages.",
      status: "in-review",
      notes: "Initial architecture scoping scheduled with web engineering lead.",
      userId: standardUser._id,
    },
    {
      name: standardUser.name,
      email: standardUser.email,
      company: standardUser.company || "Northbridge Logistics",
      service: "Cybersecurity",
      message:
        "Looking for a quarterly endpoint hardening and firewall audit across 3 regional dispatch offices.",
      status: "scheduled",
      notes: "Discovery call confirmed for Thursday 11:00 AM.",
      userId: standardUser._id,
    },
    {
      name: "Priya Nair",
      email: "priya.nair@civiccampus.edu",
      company: "Civic Institute of Technology",
      service: "Data Entry & Digitization",
      message:
        "Requesting a proposal for digitizing 15 years of student examination registers and campus Wi-Fi upgrades.",
      status: "new",
      notes: "",
      userId: null,
    },
  ]);
  console.log("[Seed] Inserted 3 development consultation samples.");
}

async function runSeed(): Promise<void> {
  try {
    if (env.isProd) {
      getProductionAdminCredentials();
    }

    const connected = await connectDatabase();
    if (!connected) {
      throw new Error(
        "Cannot seed because MongoDB is unavailable. Check the Atlas network access list and MONGODB_URI, then try again."
      );
    }
    console.log("[Seed] Connected to MongoDB.");

    for (const service of SEED_SERVICES) {
      await ServiceCatalog.findOneAndUpdate(
        { id: service.id },
        env.isProd ? { $setOnInsert: service } : { $set: service },
        { upsert: true, returnDocument: "after" }
      );
    }
    console.log(`[Seed] Upserted ${SEED_SERVICES.length} catalog services.`);

    for (const study of SEED_CASE_STUDIES) {
      await CaseStudyModel.findOneAndUpdate(
        { id: study.id },
        env.isProd ? { $setOnInsert: study } : { $set: study },
        { upsert: true, returnDocument: "after" }
      );
    }
    console.log(`[Seed] Upserted ${SEED_CASE_STUDIES.length} case studies.`);

    for (const faq of SEED_FAQS) {
      await FaqModel.findOneAndUpdate(
        { question: faq.question },
        env.isProd ? { $setOnInsert: faq } : { $set: faq },
        { upsert: true, returnDocument: "after" }
      );
    }
    console.log(`[Seed] Upserted ${SEED_FAQS.length} FAQs.`);

    if (env.isProd) {
      await ensureProductionAdmin();
    } else {
      const standardUser = await ensureDevelopmentAccounts();
      await seedDevelopmentConsultations(standardUser);
    }

    console.log("[Seed] Database seeding complete.");
  } catch (error) {
    console.error("[Seed Error]", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void runSeed();

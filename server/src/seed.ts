import mongoose from "mongoose";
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

async function runSeed(): Promise<void> {
  try {
    await connectDatabase();
    console.log("[Seed] Connected to MongoDB.");

    for (const service of SEED_SERVICES) {
      await ServiceCatalog.findOneAndUpdate(
        { id: service.id },
        { $set: service },
        { upsert: true, returnDocument: "after" }
      );
    }
    console.log(`[Seed] Upserted ${SEED_SERVICES.length} catalog services.`);

    for (const study of SEED_CASE_STUDIES) {
      await CaseStudyModel.findOneAndUpdate(
        { id: study.id },
        { $set: study },
        { upsert: true, returnDocument: "after" }
      );
    }
    console.log(`[Seed] Upserted ${SEED_CASE_STUDIES.length} case studies.`);

    for (const faq of SEED_FAQS) {
      await FaqModel.findOneAndUpdate(
        { question: faq.question },
        { $set: faq },
        { upsert: true, returnDocument: "after" }
      );
    }
    console.log(`[Seed] Upserted ${SEED_FAQS.length} FAQs.`);

    let standardUser = await User.findOne({ email: "user@qvisoft.com" });
    if (!standardUser) {
      standardUser = await User.create({
        name: "Aarav Mehta",
        email: "user@qvisoft.com",
        password: "User@12345",
        company: "Northbridge Logistics",
        role: "user",
      });
      console.log("[Seed] Created demo user: user@qvisoft.com / User@12345");
    } else {
      console.log("[Seed] Demo user already exists: user@qvisoft.com");
    }

    let adminUser = await User.findOne({ email: "admin@qvisoft.com" });
    if (!adminUser) {
      adminUser = await User.create({
        name: "QviSoft Admin",
        email: "admin@qvisoft.com",
        password: "Admin@12345",
        company: "QviSoft Technical Services",
        role: "admin",
      });
      console.log("[Seed] Created admin user: admin@qvisoft.com / Admin@12345");
    } else {
      console.log("[Seed] Admin user already exists: admin@qvisoft.com");
    }

    const existingConsultations = await ConsultationModel.countDocuments();
    if (existingConsultations === 0) {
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
      console.log("[Seed] Inserted 3 sample consultation requests.");
    } else {
      console.log(
        `[Seed] Skipping consultation sample insert (${existingConsultations} records already exist).`
      );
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

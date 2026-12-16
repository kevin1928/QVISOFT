import { Link } from "react-router-dom";
import { SERVICES } from "../data/siteContent";
import ServiceCard from "./ServiceCard";
import Reveal from "./Reveal";
import Tilt3D from "./Tilt3D";

interface ServicesSectionProps {
  showExploreLink?: boolean;
}

export default function ServicesSection({
  showExploreLink = false,
}: ServicesSectionProps) {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="bg-sand-primary py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="services-heading" className="sr-only">
          Core Technical Services
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {SERVICES.map((service, idx) => (
            <Reveal key={service.id} delayMs={idx * 75} className="h-full">
              <Tilt3D className="h-full" maxTiltDeg={6}>
                <ServiceCard service={service} />
              </Tilt3D>
            </Reveal>
          ))}
        </div>

        {showExploreLink && (
          <div className="mt-8 flex justify-center">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-full bg-ink-primary px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#2E2924] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
            >
              Explore All 12 Services &amp; Solutions
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

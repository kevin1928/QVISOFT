import { useState, type MouseEvent } from "react";
import { HERO_CONTENT } from "../data/siteContent";
import { useConsultationModal } from "../context/ModalContext";
import Hero3DAccent from "./Hero3DAccent";

export default function Hero() {
  const [headlineTop, headlineBottom] = HERO_CONTENT.headline.split("\n");
  const { openModal } = useConsultationModal();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({ x: nx, y: ny });
  };

  return (
    <section
      id="top"
      aria-label="Hero"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative flex min-h-[480px] w-full items-center justify-center overflow-hidden bg-[#DFC9AD] sm:min-h-[540px] lg:min-h-[590px]"
    >
      {/* Background Workspace Photo */}
      <img
        src="/images/hero-office.jpg"
        alt="Modern bright glass-walled technology workspace with engineers collaborating"
        width={1920}
        height={1080}
        fetchPriority="high"
        decoding="async"
        className="animate-hero-zoom absolute inset-0 h-full w-full select-none object-cover object-center"
      />

      {/* Warm Sand Radial & Linear Scrim for Crisp Text Legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(235,216,192,0.90)_0%,rgba(235,216,192,0.72)_45%,rgba(218,191,158,0.28)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-sand-primary/35 to-transparent"
      />

      {/* Selective Interactive 3D Geometric Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-40px] top-1/2 z-[5] hidden h-[340px] w-[340px] -translate-y-1/2 opacity-75 md:block lg:right-[3%] lg:h-[400px] lg:w-[400px]"
      >
        <Hero3DAccent pointerX={pointer.x} pointerY={pointer.y} />
      </div>

      {/* Centered Hero Copy & CTA */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="animate-hero-fade font-serif text-[2.25rem] font-bold leading-[1.12] tracking-[-0.015em] text-ink-primary sm:text-5xl lg:text-[3.5rem]">
          {headlineTop}
          <br />
          {headlineBottom}
        </h1>

        <p className="animate-hero-fade-delay-1 mx-auto mt-4 max-w-2xl font-sans text-base font-medium leading-relaxed text-ink-primary/90 sm:mt-5 sm:text-xl">
          {HERO_CONTENT.subheadline}
        </p>

        <div className="animate-hero-fade-delay-2 mt-7 sm:mt-8">
          <button
            type="button"
            data-open-consultation
            onClick={() => openModal()}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full bg-[#B88F60] px-8 py-3.5 font-sans text-base font-semibold text-white shadow-[0_8px_22px_rgba(120,86,46,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-sand-deep active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink-primary"
          >
            {HERO_CONTENT.ctaLabel}
          </button>
        </div>
      </div>
    </section>
  );
}

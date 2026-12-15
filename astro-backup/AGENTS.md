# AGENTS.md — QviSoft Technical Services Website

Instructions and architectural standards for maintaining the **QviSoft Technical Services** static website (`Astro` + `Tailwind CSS v4`, `output: 'static'`).

---

## 1. Brand Identity & Copy Rules

- **Official Brand Name:** `QviSoft Technical Services` (short mark: `QviSoft`). Never use `KuviSoft` or a `K` monogram.
- **Logo Monogram:** Geometric **`Q`** (`#1A1A1A` charcoal ring + `#C8A275` diagonal tail) defined in `src/components/Navbar.astro` and `public/favicon.svg`.
- **Copy Storage:** Keep all navigation links, hero text, service cards, trust metrics, case studies, FAQs, and contact details centralized in `src/data/siteContent.ts` rather than hardcoding text inside components.

---

## 2. Exact Design System

All design tokens are defined under `@theme` in `src/styles/global.css`. Always use these Tailwind theme utilities or CSS variables instead of arbitrary ad-hoc hex values.

### Color Palette

| Token (`@theme`) | Hex | Tailwind Utility Examples | Intended Usage |
| :--- | :--- | :--- | :--- |
| `--color-sand-primary` | `#C8A275` | `bg-sand-primary` | Services band background, CTA accents, bullet dots, `Q` tail |
| `--color-sand-light` | `#D4B795` | `bg-sand-light/30` | Category badges, subtle warm highlights, text selection |
| `--color-sand-hover` | `#B28A5B` | `hover:bg-sand-hover` | Primary button hover states |
| `--color-sand-deep` | `#967044` | `text-sand-deep`, `hover:bg-sand-deep` | Accessible dark sand for small labels, icons, and hover contrast |
| `--color-taupe-footer` | `#AD9476` | `bg-taupe-footer` | Footer background band |
| `--color-surface-white` | `#FFFFFF` | `bg-surface-white` | Service cards, metric cards, case study cards, form card |
| `--color-surface-alabaster` | `#FAF7F2` | `bg-surface-alabaster` | Sticky navbar, default page background, Why Choose Us, FAQ, modal |
| `--color-surface-sand-tint` | `#F5EFE6` | `bg-surface-sand-tint` | Portfolio & Contact alternating section backgrounds, icon pills |
| `--color-ink-primary` | `#1A1A1A` | `text-ink-primary` | Headings, card titles, primary text, `Q` ring |
| `--color-ink-secondary` | `#4A453F` | `text-ink-secondary` | Body copy, descriptions, muted captions |
| `--color-border-subtle` | `#E6DDD0` | `border-border-subtle` | Card borders, input borders, FAQ/footer dividers |

### Typography & Radii

- **Display / Section Headings (`font-serif`):** `Playfair Display` (weights `600`, `700`), self-hosted via `@fontsource/playfair-display`.
- **UI, Navigation & Body (`font-sans`):** `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`), self-hosted via `@fontsource/plus-jakarta-sans`.
- **Corner Radii:**
  - Content cards & FAQ containers: `rounded-xl` (`12px`)
  - Modal dialog & featured inline form card: `rounded-2xl` (`16px`)
  - Primary CTA & form submit buttons: `rounded-full` (pill)
  - Form inputs & icon chips: `rounded-lg` (`8px`)

---

## 3. Folder & Component Architecture

```text
public/
├── favicon.svg                      # Geometric Q monogram favicon
└── images/
    ├── hero-office.jpg              # Hero background workspace image
    └── qvisoft-logo.png             # Brand mark asset
src/
├── data/siteContent.ts              # Typed site data (single source of truth)
├── layouts/BaseLayout.astro         # HTML shell, SEO/OG tags, skip link, global.css
├── pages/
│   ├── index.astro                    # Home overview (Hero, 4 services, metrics, portfolio, contact)
│   ├── services.astro                 # 12-service catalog, Problems We Solve, Target Audience
│   ├── process.astro                  # 7-stage Work Process & 6 Engagement Models
│   ├── about.astro                    # Purpose, Vision/Mission, Commitments & Growth Roadmap
│   ├── portfolio.astro                # Case Studies & Trust Metrics
│   └── contact.astro                  # Direct Contact, Web3Forms form & FAQ Accordion
├── styles/global.css                # Tailwind v4 import, @fontsource fonts, @theme tokens
└── components/
    ├── Navbar.astro                 # Sticky header, active route highlight, mobile drawer
    ├── PageHeader.astro             # Reusable subpage breadcrumb + editorial title header
    ├── CtaBanner.astro              # Reusable #C8A275 conversion banner for subpages
    ├── Hero.astro                   # Full-bleed hero image, warm radial scrim, modal CTA
    ├── ServicesSection.astro        # #C8A275 band with 4-column flagship cards
    ├── ServiceCard.astro            # Reusable white service card + inline SVG icon
    ├── NumberedCard.astro           # Shared numbered card (purpose, audience, models, growth)
    ├── AboutPurposeSection.astro    # Company Purpose (01–03), Vision & Mission
    ├── ServiceCatalogSection.astro  # Filterable 12-service catalog with modal prefill
    ├── ProblemsSolvedSection.astro  # 4 Challenge -> QviSoft Solution cards
    ├── TargetAudienceSection.astro  # 5 client segments (Startups to Govt/GeM)
    ├── WorkProcessSection.astro     # 7-stage delivery lifecycle (01–07)
    ├── EngagementModelsSection.astro # 6 commercial & tender engagement models
    ├── WhyChooseUs.astro            # Trust metrics (SLA, response, projects, 24/7) + commitments
    ├── PortfolioSection.astro       # 3-column Case Studies grid with measured outcomes
    ├── GrowthRoadmapSection.astro   # Short/Long-term goals & 6 growth drivers
    ├── FaqAccordion.astro           # Accessible collapsible FAQ list
    ├── ConsultationForm.astro       # Shared Web3Forms form + client-side validation/submit
    ├── ConsultationModal.astro      # Native <dialog> modal wrapping ConsultationForm
    ├── ContactSection.astro         # Direct contact info + inline ConsultationForm
    └── Footer.astro                 # 3-column #AD9476 footer + social links + copyright
```

### Shared Form & Web3Forms Rules

- Never duplicate form markup or `fetch("https://api.web3forms.com/submit")` logic. Both `ConsultationModal.astro` and `ContactSection.astro` must reuse `ConsultationForm.astro`.
- Any element that opens the consultation modal must use the `data-open-consultation` attribute.
- Keep `PUBLIC_WEB3FORMS_ACCESS_KEY` configured via environment variables (documented in `.env.example`), and preserve the hidden `botcheck` honeypot field.

---

## 4. Mandatory Verification Rules

1. **Build & Type Check After Every Edit:**
   Run the full static check and production build before concluding any task:
   ```powershell
   $env:ASTRO_TELEMETRY_DISABLED="1"; npm run build
   ```
   (`npm run build` executes `astro check && astro build`.)
   - Must exit with code `0` and report **0 errors, 0 warnings, 0 hints**.
   - Never bypass `astro check` or remove type checking to silence errors.
2. **Responsive & Visual Checks (When Browser Tooling Is Available):**
   - Inspect both **desktop (`1440×900`)** and **mobile (`390×844`)** viewports.
   - Confirm zero horizontal overflow (`scrollWidth <= innerWidth`), zero console errors, and `naturalWidth > 0` on all images.
   - Verify interactive states: mobile drawer open/close, FAQ accordion toggle, `[data-open-consultation]` modal open/close, and client-side form validation.
3. **Static Deployment Parity:**
   - Keep `output: 'static'` in `astro.config.mjs` so `dist/` deploys cleanly to Vercel or Netlify with zero backend infrastructure.

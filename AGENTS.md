# QviSoft Technical Services — Project Guidance

## Active application

This repository's active site is a React + TypeScript + Vite client, an Express + TypeScript API, MongoDB persistence, and shared TypeScript types. See `README.md` for setup, scripts, and a file map.

## Brand and design

- Use the official name `QviSoft Technical Services` (short mark `QviSoft`). Never use `KuviSoft` or a `K` monogram.
- Keep brand, navigation, contact, and marketing copy in `client/src/data/siteContent.ts`.
- Use the design tokens in `client/src/styles/global.css` rather than introducing ad-hoc colors or typography.
- Preserve the existing responsive layouts, keyboard accessibility, and focus-visible states.

## Architecture

- Routes and role requirements belong in `client/src/App.tsx`; page content belongs in `client/src/pages/`.
- Reusable UI belongs in `client/src/components/`; shared client state belongs in `client/src/context/`.
- Keep API transport and error parsing in `client/src/lib/api.ts`; keep shared API/domain contracts in `shared/types.ts`.
- Put server endpoints in `server/src/routes/`, request logic and validation in `server/src/controllers/`, and persistence schemas in `server/src/models/`.
- Keep public database bootstrap data in `server/src/data/seedCatalog.ts`. Development-only fixtures live in `server/src/data/inMemoryStore.ts`.
- Protect admin UI routes by role and enforce the same authorization on the API. Never rely on client-side checks as the only access control.

## Reliability and data safety

- Never commit credentials or secrets. Production requires MongoDB and an explicitly configured origin allowlist.
- Development demo accounts and in-memory data must not be used as production fallbacks or seeded into production.
- Do not report a production write as successful if persistent storage is unavailable.
- Preserve user data and existing features. Do not remove content or assets unless they are demonstrably unused and the removal is within the request.
- Update directly related documentation when environment setup, data flows, or commands change.

## Verification

Run the relevant checks after code changes:

```powershell
npm run lint
npm test
npm run build
```

For browser-facing changes, check desktop and mobile layouts, route navigation, image loading, and the affected interactive states.

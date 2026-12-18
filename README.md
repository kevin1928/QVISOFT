# QviSoft Technical Services

The active application is a React/Vite website with an Express API and MongoDB. Shared API types live in `shared/`.

## Run locally

Requirements: Node.js 20 or newer and MongoDB (local or hosted).

1. Install dependencies from the repository root with `npm install`.
2. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and a private `JWT_SECRET`.
3. In one terminal run `npm run dev:server`.
4. In another terminal run `npm run dev:client`.
5. Open `http://localhost:3000`. Vite proxies `/api` requests to the API on port `5000`.

The Vite server listens on the local network for device testing. The API accepts private-LAN browser origins on port `3000` only in development. Production origins must be listed in `CLIENT_URL`.

`npm run dev` is an alternative single-server workflow: it builds the client and serves it from Express on port `5000`. It does not provide Vite hot reload.

## Checks and builds

```powershell
npm run lint
npm test
npm run build
```

`npm run build` type-checks and builds both the API and client. The root `npm test` command runs the server's focused Node test suite.

## Where to make changes

| Change | Location |
| --- | --- |
| Page routes and access requirements | `client/src/App.tsx` |
| Page composition | `client/src/pages/` |
| Reusable navigation, forms, cards, and sections | `client/src/components/` |
| Marketing copy, navigation, contact details, theme-independent content | `client/src/data/siteContent.ts` |
| Design tokens and global styles | `client/src/styles/global.css` |
| Client API requests and response handling | `client/src/lib/api.ts` |
| Shared request, response, and domain types | `shared/types.ts` |
| API endpoints | `server/src/routes/` |
| API behavior and validation | `server/src/controllers/` |
| MongoDB schemas | `server/src/models/` |
| Initial public content for MongoDB | `server/src/data/seedCatalog.ts` |
| Development-only in-memory fixtures | `server/src/data/inMemoryStore.ts` |
| Server environment and startup | `server/src/config/` and `server/src/index.ts` |

Public content has frontend fallback data as well as database seed data. Keep corresponding service, case-study, and FAQ entries aligned when changing either set. The admin portal can edit case studies stored in MongoDB.

## Environment and production notes

- `VITE_API_URL` may be left blank for local Vite development; the Vite proxy handles API requests. Set it to the API origin when deploying the frontend separately.
- `CLIENT_URL` is a comma-separated allowlist of production frontend origins.
- The in-memory store and demo accounts are for development only. Production API requests require MongoDB; database outages return `503` instead of claiming volatile data was saved.
- The seed command includes development fixtures. In production, set `INITIAL_ADMIN_EMAIL` and a unique `INITIAL_ADMIN_PASSWORD` of at least 12 characters before running `npm run seed`; it will not create the default demo accounts or sample consultation requests.
- Consultation submissions are saved to MongoDB and shown in the admin portal. Automated email notifications are not configured in this repository.

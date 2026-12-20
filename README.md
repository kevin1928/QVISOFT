# QviSoft Technical Services

The active application is a React/Vite website with an Express API and MongoDB. Shared API types live in `shared/`.

## Run locally

Requirements: Node.js 20 or newer and MongoDB (local or hosted).

1. Install dependencies from the repository root with `npm install`.
2. Copy `server/.env.example` to `server/.env`, set `MONGODB_URI`, and use a private `JWT_SECRET` if desired for local testing.
3. In one terminal run `npm run dev:server`.
4. In another terminal run `npm run dev:client`.
5. Open `http://localhost:3000`. The client uses `/api` as its API base and Vite proxies it to the API on port `5000`.

The Vite server listens on the local network for device testing. The API accepts private-LAN browser origins on port `3000` only in development. Production origins must be listed in `CLIENT_URL`.

`npm run dev` is an alternative single-server workflow: it builds the client and serves it from Express. It does not provide Vite hot reload.

## Checks and builds

```powershell
npm run lint
npm test
npm run build
```

`npm run build` builds the client and compiles the API. `shared/` contains TypeScript types only; its types are included in both TypeScript projects and erased from runtime imports. The root `npm test` command runs the server's focused Node test suite.

## Where to make changes

| Change | Location |
| --- | --- |
| Page routes and access requirements | `client/src/App.tsx` |
| Public and admin page composition | `client/src/pages/` |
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

Public content has frontend fallback data as well as database seed data. Keep corresponding service, case-study, and FAQ entries aligned when changing either set. The admin portal focuses on client consultation submissions and follow-up.

## Hostinger deployment

This project needs a **Hostinger Node.js Web App or VPS**; static/PHP-only hosting cannot run the Express API. The public website and its separate admin screen are served by the same app at `qvisoftt.in`. The public pages keep their existing design; the admin interface is accessed at `/admin/login` and the protected inbox at `/admin`.

## Vercel deployment

The root `vercel.json` configures one Vercel project with two services: `client` builds the Vite frontend from `client/`, and `server` runs the Express API from `server/`. Requests under `/api/` and `/mcp` go to the server; `/.well-known/mcp/server-card.json` and all other paths go to the client. The Server Card is published as a static client asset so it remains available independently of API function health. Vercel also emits a homepage `Link` header advertising `llms.txt` and the Markdown alternate. The `/api` prefix is preserved, matching the Express routes and the client's default `VITE_API_URL=/api`.

No service bindings are needed: the browser calls the API through the public same-origin `/api` rewrite, and neither service makes a server-side request to the other. The server requires production `MONGODB_URI`, a private `JWT_SECRET` of at least 32 characters, and an explicit `CLIENT_URL` origin allowlist. For a same-domain deployment, set `CLIENT_URL` to the deployed site origin (and include any additional production hostname). `CROSS_SITE_COOKIES=false` is appropriate when frontend and API share the domain. `VITE_API_URL` may be left unset because it defaults to `/api`.

### Hostinger Node.js Web App settings

- **Root folder:** repository root (`.`)
- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Build output:** `client/dist` (Vite frontend) and `server/dist` (compiled API); do not configure the frontend output as the Node app root.

Set the client build-time variable before building and the server runtime variables in Hostinger's app environment. Do not commit credentials:

| Group | Variable | Value |
| --- | --- | --- |
| Server | `NODE_ENV` | `production` |
| Server | `PORT` | Use the port assigned by Hostinger; if none is assigned, the server defaults to `3000` |
| Server | `MONGODB_URI` | Production MongoDB connection URI for a database user with only the permissions the app needs |
| Server | `JWT_SECRET` | Private random value, at least 32 characters |
| Server | `JWT_EXPIRES_IN` | `7d` (or your chosen token lifetime) |
| Server | `CLIENT_URL` | `https://qvisoftt.in`; include `,https://www.qvisoftt.in` only if serving that hostname |
| Server | `CROSS_SITE_COOKIES` | `false` for this same-domain deployment |
| Client build | `VITE_API_URL` | `/api` |
| Temporary seed | `INITIAL_ADMIN_EMAIL` | Email for the first admin account |
| Temporary seed | `INITIAL_ADMIN_PASSWORD` | Unique 12–72 character password; remove it from the environment after seeding |


### Database, domain, and smoke test

1. Create a MongoDB database and a dedicated database user. If using a hosted database, allow connections from the Hostinger app according to that provider's network access controls; do not make the database publicly accessible without restrictions.
2. Set the environment values above in Hostinger. Ensure `VITE_API_URL=/api` is available during the client build, then build and start the app.
3. Point `qvisoftt.in` to the Node.js app in hPanel, configure `www` only if you plan to serve it, and enable SSL/HTTPS.
4. In the app's terminal, from the repository root, set `INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_PASSWORD`, then run `npm run seed`. There is no migration system in this repository; Mongoose manages the schemas and the seed command inserts initial catalog data and an admin. Production seed operations preserve existing catalog records and do not replace an existing admin.
5. Remove the bootstrap password from Hostinger after successful seeding. Sign in at `https://qvisoftt.in/admin/login`.
6. To add another administrator, an existing admin opens the inbox and selects **Add administrator**. Set a unique email and a 12–72 character password, then share the sign-in details privately. New admins sign in at `/admin/login`; account creation requires MongoDB to be connected.
7. Verify `https://qvisoftt.in/`, `/about`, `/admin/login`, `/admin`, and `/api/health`. Submit a consultation and confirm it appears in the admin inbox.

The admin portal is role-protected; public registrations create regular user accounts, not administrators. Only a signed-in administrator can create another administrator account. The contact form stores submissions in MongoDB for the admin inbox; it does not send email notifications.

### MCP server

The app also exposes a stateless, read-only MCP Streamable HTTP endpoint at `/mcp`. It provides tools to list the public service catalog, case studies, and FAQs. The MCP Server Card is served as JSON from `/.well-known/mcp/server-card.json`, advertises tool support, and points to `https://qvisoftt.in/mcp`. MCP clients discover individual tools through the standard `tools/list` operation after connecting.

The public `llms.txt` is served from `client/public/llms.txt` as a static text file and summarizes the public pages and machine-readable resources.

The homepage returns `client/public/index.md` as `text/markdown` when the request accepts `text/markdown`; on Vercel, a conditional rewrite serves this static representation before the normal client route. Other homepage requests continue to receive HTML.

The homepage consultation form also exposes the existing submission action as the declarative WebMCP tool `request_consultation`. Agents should submit only when the visitor explicitly asks to contact QviSoft and confirms the details.

## Environment and production notes

- `VITE_API_URL` defaults to `/api`, so both the public pages and admin panel use the same origin and API.
- `CLIENT_URL` is a comma-separated allowlist of production frontend origins.
- The in-memory store and demo accounts are for development only. Production API requests require MongoDB; database outages return `503` instead of claiming volatile data was saved.
- The seed command includes development fixtures. In production, set `INITIAL_ADMIN_EMAIL` and a unique `INITIAL_ADMIN_PASSWORD` of 12–72 characters before running `npm run seed`; it will not create the default demo accounts or sample consultation requests and will not replace existing catalog data.
- Consultation submissions are saved to MongoDB and shown in the admin portal. Automated email notifications are not configured in this repository.

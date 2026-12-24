# Prudent Monitoring Web (`client/`)

Standalone **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + Recharts** frontend for Prudent Monitoring.

---

## Quick Start

```bash
cd client
cp .env.example .env.local   # Set NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev                  # Starts web app at http://localhost:3000
```

---

## Portal Structure & Flow

- `/` — Platform overview with Sign In entry.
- `/login`, `/signup`, `/forgot-password`, `/reset-password` — Full authentication & OTP/password-reset flow.
- `/prudent` (`PRUDENT_ADMIN`) — Create investees & transactions, manage milestones, draft/attach R2 evidence/verify/publish/amend reports, record repayments, publish recommendations, and view audit logs.
- `/investor` (`INVESTOR`) — Consolidated portfolio KPIs, scoped transactions, verified reports & evidence downloads, market intelligence, and risk alerts.
- `/investee` (`INVESTEE`) — Business obligations, scoped transactions, verified reports, milestones, recommendations, and read-only authorised investor visibility.

---

## Authentication & Token Management

- **Session Storage:** `saveAuthSession` in `src/services/api/client.ts` stores the access token (`prudent_auth_token`), refresh token (`prudent_refresh_token`), and user profile (`prudent_auth_user`) in `localStorage`.
- **Automatic Refresh Rotation:** All API calls go through `apiRequest<T>()`. On a `401` response, a single-flight lock (`refreshAccessTokenSingleFlight`) calls `POST /api/v1/auth/refresh`, saves the rotated tokens, and retries the original request transparently. If refresh fails, the session clears and redirects to `/login`.
- **Route Guarding:** `usePortalSession(expectedRole)` verifies the stored session and redirects mismatched roles to their assigned portal.
- **Evidence Uploads:** `uploadMediaFile` in `src/services/api/media.service.ts` requests a presigned R2 URL, `PUT`s the `File` directly, and falls back to `FormData` via `/api/v1/media/upload` if needed.

---

## Scripts

```bash
npm run check       # Biome lint + format
npm run type-check  # tsc --noEmit
npm run test        # Vitest unit tests
npm run build       # Production Next.js build
```

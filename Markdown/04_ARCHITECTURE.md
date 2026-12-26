# Technical architecture
## Stack decision
- Web: Next.js App Router + TypeScript, Tailwind CSS, accessible component primitives (shadcn/ui optionally), charts (Recharts optionally).
- Mobile: Flutter/Dart, Riverpod, go_router, secure token storage via platform-backed implementation.
- Shared REST JSON backend: Next.js server Route Handlers /api/v1. Zod validation, pure TS finance module. Avoid duplicate business logic in Flutter.
- DB/auth: Supabase PostgreSQL + Supabase Auth; RLS on user data, auth-aware SQL RPC for atomic commits.
- AI: provider abstraction with mock, deterministic parser, Groq or Gemini demo adapter; external calls server-side only. Local Ollama for development option, not assumed free hosting.
- Testing: Vitest, Playwright, Flutter test/integration_test; local Supabase CLI Docker when supported.
- Pin audited stable dependencies and lockfiles at setup; use current official docs to choose SDKs/versions.

```mermaid
flowchart LR
W[Next.js Web] --> API[Shared authenticated API]
M[Flutter Android] --> API
API --> AUTH[Supabase Auth]
API --> L[Ledger and finance engine]
L --> PG[(Postgres with RLS)]
API --> A[AI Router]
A --> P[Local parser / mock]
A --> Q[Approved external provider]
```

## Suggested repo
```text
terai-pocket/
  AGENTS.md
  docs/
  apps/web/
    app/(marketing)/  app/(app)/  app/api/v1/
    src/components/ src/features/ src/server/
  apps/mobile/lib/
    core/ features/ shared/
  packages/domain/     # money, dates, budget, engine, schemas
  packages/contracts/  # openapi.yaml, generated clients
  supabase/migrations/ seed.sql
  tests/fixtures/      # synthetic only
  .github/workflows/
  .env.example
```
Next.js server verifies bearer JWT from Flutter or server-side authenticated cookie from web; for request mutations using cookies enforce origin/CSRF. All database actions carry user context; service role restricted to operator jobs. Never trust user_id in JSON. Authentication library session refresh; mobile persistence via secure storage. Use HTTPS only for non-local. Flutter talks to API, not Groq/Gemini.

## Environment
Server: SUPABASE_URL, SUPABASE_ANON_KEY, GROQ_API_KEY optional, GEMINI_API_KEY optional, AI_PROVIDER=mock, AI_MODE=demo, AI_MODEL, AI_GLOBAL_RPD, AI_USER_RPD. Public web: only Supabase publishable config if client needs it. Mobile build-time API_BASE_URL and public Supabase config; never AI keys. Separate staging and prod, fake seed only staging. Provide .env.example no real values.
## Operational flow
Write requests with idempotency keys; server computes; clients invalidate caches on success. Online-first MVP; when offline show read-only cached view with timestamp if secure cache configured, otherwise no cache; manual draft kept in memory, no automatic queue/hidden commit. Web & mobile fetch same canonical API.

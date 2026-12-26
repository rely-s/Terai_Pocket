# Prompts siap tempel untuk vibe coding
Gunakan tahap satu per satu. Attach folder docs and AGENTS.md; jangan menghabiskan seluruh token sekaligus. Sesuaikan path bila file diletakkan di root.
## Fase 1 — Full initial UI/UX prompt
```text
You are a senior product designer and frontend/mobile engineer building TERAI POCKET, an original AI personal finance assistant for Indonesian users aged 18+. Read README.md, AGENTS.md, 01_PRODUCT_BLUEPRINT.md, 02_PRD_USER_FLOWS.md and 03_UI_UX_DESIGN_SYSTEM.md before writing code. If docs are in docs/, locate them there. Inspect existing repository, don't overwrite working code. This phase is UI/UX only: create a high-fidelity functional prototype using Next.js + TypeScript + Tailwind for responsive web and Flutter for Android mobile, with shared visual tokens and the same mock data fixture. If the environment doesn't support Flutter, create web first, document mobile screen specs and stop before mobile implementation. Use supplied Terai logo only if present; otherwise branded text placeholder. Do not copy another finance app. Use indigo/white clean premium style, clear spacing, accessible contrast, tabular money, localized Indonesian UI and Rp formatting.

Build the marketing landing, login/onboarding mock, dashboard, assistant chat with editable transaction draft cards and explicit review/confirm/cancel, transactions, wallets, planning including budget, goal and safe-to-spend simulator, reports, privacy/settings. Flutter bottom nav: Home, Riwayat, Catat/AI, Pocket, Rencana. Use desktop sidebar on web. Use synthetic seed Rp1.8m balance, 500k commitments, 300k reserved goal, 200k buffer, 10 days; safe-to-spend Rp80k/day; simulation Rp250k -> Rp55k/day. Keep calculations deterministic in fixture adapter. Make mock explicitly labeled, no real data, no real authentication, backend, billing, API keys or third party calls. Interactions must work in demo state: edit draft, confirm updates sample ledger, cancel does not, what-if no mutation, filter transactions, mask balance. Show loading/empty/error/AI quota/offline states. Avoid filler, giant headings or random stats. Reuse components and test desktop 1440, mobile 390, narrow 320. Keep keyboard and screen reader access. Provide screenshots or preview, commands, component map, test output and known limitations. Do not proceed to actual backend until I approve UI. First provide a short plan and verify available tools.
```

## Fase 2 — Foundation
```text
Read AGENTS.md and docs 04–06 and 09. Preserve approved UI. Set up monorepo, TypeScript and Flutter tooling, env example, OpenAPI contracts, local Supabase migrations, Auth, RLS, owner constraints and atomic RPC design. No real API keys. Split mock and real adapters. Build tests for cross-user isolation. Run checks and stop for schema review. Do not deploy.
```
## Fase 3 — Manual ledger
```text
Read 02, 05, 06, 08, 09. Implement one vertical slice per step: wallets, manual income/expense, transfer, history/edit/void. Source ownership from JWT, idempotency key, optimistic version, atomic write. Reuse UI and keep data layer testable. Test fee/transfer and duplicates. Report test results, update progress, stop before AI.
```
## Fase 4 — Planning and dashboard
```text
Implement finance engine in pure TS with test fixtures from 08. Never use LLM to calculate. Connect summary, budget, goal reserves, commitments, cash runway and what-if endpoints and screens. Explain assumptions; missing data produces unavailable state. Verify 80k -> 55k fixture and no simulation writes. Stop after review.
```
## Fase 5 — AI
```text
Read 07, 06, 09. Implement parser-first, structured result schema, mock provider, approved synthetic-only Groq/Gemini adapters behind server feature flags, daily quotas and no raw logs. Draft preview and atomic confirm; ambiguous amounts require clarification. Route query to allowlisted finance functions. No actual data to external providers before privacy gate; no automatic switching. Run synthetic corpus, adversarial and failure tests; report evidence and stop.
```
## Fase 6 — Flutter integration
```text
Connect Flutter to the same v1 API and Supabase auth as web. Secure token storage, generated typed client, consistent IDR and date locale. Preserve approved mobile UI. Test online sync, logout, errors, idempotent confirm and offline no fake success. Build debug APK only, report results.
```
## Fase 7 — QA and launch gate
```text
Read 09 and 10. Run full regression, accessibility, dependency/security tests, privacy controls, export/delete and staging demo. Document blockers, no claims of passing without logs. Prepare demo script and pilot metrics. Do not publish or activate billing without approval. Update 13_PROGRESS.md.
```

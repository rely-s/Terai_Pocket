# Roadmap, quality and deployment
Estimate 8 weeks for small student team part-time, adapt based on capacity.
| Week | Work | Exit gate |
|---|---|---|
| 1 | Interview 10–15 users, approve target and UI prototype | UX flows reviewed; usability feedback |
| 2 | Repo, design components, auth, schema/RLS | staging auth and isolation tests |
| 3 | Ledger manual, wallets, transaction history | create/edit/void/transfer tests |
| 4 | Finance engine, budget/goals/commitments, dashboard, simulator | fixtures match expected values |
| 5 | AI mock/parser/provider demo, confirmation, limits | corpus and duplicate/retry tests |
| 6 | Flutter app integrate same APIs, cross-device | Android debug build, web responsive, sync |
| 7 | QA, privacy, export/delete, internal demo | demo-ready; privacy gate separately |
| 8 | Pilot after approval, feedback, revise | metrics review; go/no-go |
P2 later: OCR, voice, reminder, subscription; avoid parallel feature sprawl.

## Testing matrix
Unit: money normalization, relative dates, transfer, goal reserve, budget, cash runway, D=0, amount caps. API integration: auth, invalid category/wallet, cross-tenant IDs, expired draft, duplicate concurrent confirmation, same key different body, bad model JSON, quota, missing consent, RPC rollback. E2E web and Flutter: onboarding, offline, manual, edit/confirm draft, cancel, simulate no write, report, export, login/logout, delete, sync. Accessibility: keyboard, screen reader labels, text scaling up to 200%, contrast, chart text alternatives. Performance targets: manual save p95 < 1s after network baseline; AI parse p95 < 5s goal, show loading; measure actual. Security regression: request spoof, injected user_id, secret in client bundle, rate limit concurrency, CSV formula.
AI test plan: 100 synthetic Indonesian samples across slang, decimals, multi-item, ambiguous, transfers, relative dates, adversarial. Exact amount/type/date match; category accuracy; clarification recall; report count and errors. No live personal data. Gate: amount >=90% offline corpus and 100% schema validity after validation/rejection, zero unconfirmed writes. Review misclassifications.

## Deploy for demo
Use local Next.js + Supabase local/free sandbox; build Android debug APK for demo. For hosted preview Vercel Hobby (personal/noncommercial eligible use only; verify plan), Supabase Free; check API provider key and free quota. Before commercial launch choose compliant hosting plan with backups/monitoring. Free services may pause or change; no uptime promise.
CI: npm ci lint/typecheck/test/build; flutter pub get/analyze/test/build apk (debug staging); supabase migration lint/test; secret scan. Separate environments; apply migrations staging, test, backup, deploy API then clients; rollback app release if needed, forward-fix migrations. Android debug sideload for internal demo; signing secrets private for release. Do not publish or enable paid plan automatically.
## Demo script to Pak Abul (5–7 min)
1. Open branded landing, explain user pain.
2. Login demo with synthetic wallets (1.8m total).
3. Chat "makan 25rb dan parkir 2rb tunai" -> edit preview -> confirm -> show updated history and dashboard.
4. Show baseline planning (separate seeded scenario if needed) with 80k/day, explain Rp250k what-if gives 55k/day in baseline. If same data after transaction, calculate updated numbers; don't reset silently.
5. Ask report question, open source breakdown. Trigger AI mock outage, show manual fallback.
6. Explain actual data/privacy boundary, free quota, next milestone and pilot research. No fake "live AI" if mock; label.
## Runbook
AI outage: disable provider flag, keep manual and templates, notify UI, inspect status metadata. DB outage: read-only/empty with error, no fake success. Suspected leak: revoke keys/session, stop affected flow, preserve minimal evidence, incident assessment/notification process. Rollback: prior deploy artifact, migrations forward-fix; verify ledger.

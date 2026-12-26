# Security, privacy and responsible AI
## Rules before pilot with real data
Treat transaction records, financial metadata, chat, and receipts as sensitive. Demo defaults to synthetic. Allow real pilot only when privacy notice, lawful processing basis, user controls, vendor processing terms/data controls, retention, security tests, incident response, and any applicable Indonesian requirements reviewed by qualified specialist. This is engineering guidance, not legal determination. Do not request PIN, OTP, bank passwords, full card numbers, or KTP for MVP. Wallets are labels for records, no funds held or moved.
## Threat model / controls
| Risk | Control |
|---|---|
| Cross-account access | RLS + composite FKs, owner token checks, 404 for other IDs, automated tenant tests |
| AI hallucination | strict schema + domain validation + confirmed drafts; authoritative engine |
| Prompt injection | treat data as untrusted, allowlisted intent, no dynamic SQL or arbitrary tools |
| Key leak | server env secrets, rotation, secret scanning, no sensitive logging |
| Duplicate commit | idempotency + atomic transaction, unique key and status lock |
| Abuse/cost | authenticated rate limit, global/per-user/token quotas, request size bounds |
| Session theft | TLS, secure cookie + CSRF/origin checks, OS-secure mobile tokens, session expiry/revocation |
| Receipt leakage | P2 only; use local OCR where feasible, scoped private object keys, short signed URLs, validate MIME/magic bytes, size, strip EXIF, TTL/delete |
| CSV injection | escape spreadsheet formula prefixes, quote cells, owner scoped |
| Data loss | encrypted backup policy, restore drill, verified export/delete |
## Privacy model
Explicit AI processing choice separate from account signup. Give manual mode regardless. Consent alone does not override provider restrictions. For demo use mock/fictitious dataset; real data never sent to Gemini unpaid; other provider only after approved processing assessment. If user accidentally inputs secrets, block and provide guidance; don't log raw content. Do not store full chat unless a feature later explicitly opts in (MVP store draft payload only with TTL, essential notes in confirmed transaction). For optional analytics collect aggregate events, not amounts/text. No ad profiling/financial data sale.
Proposed retention (confirm with legal/ops): pending drafts 24h, usage metadata 30d, audit 90d, user transactions until deletion, backups according to verified paid/free plan and published deletion policy. Export user data, reauth for delete, revoke access, delete active rows/storage/caches, handle backup expiration transparently. Define incident contact and runbook; don't promise immediate backup purge.
## Investment boundary
Do not implement Invest Advisor as recommendations to buy/sell/hold an asset or forecast return. Later, general educational content about risk, diversification, and financial concepts with no personalized product selection; evaluate legal/regulatory implications before expansion. No trading or third-party referral incentives in MVP.
## Release gate
Auth/RLS tested end-to-end with users A/B; no cross-user reads/writes; no raw financial log; dependency scan; quota fallback; restore test; privacy policy, age 18+, consent and account deletion tested; external vendor approved or disabled. If gate fails, demo only.

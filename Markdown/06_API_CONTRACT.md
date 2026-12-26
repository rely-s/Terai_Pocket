# Shared REST API v1
All responses JSON, HTTPS, Authorization Bearer JWT for mobile; same-origin web session. Request/response schema versioned in OpenAPI; generated TS/Dart clients. GET pagination cursor opaque (date+id), limit 1–100. Dates YYYY-MM-DD, timezone Asia/Jakarta; currency IDR integer, no floating point. Error shape {error:{code,message,fields?,request_id}}. Never expose provider prompt or DB errors.

| Method | Route | Contract |
|---|---|---|
| GET/PATCH | /api/v1/profile | preferences, next_income_on, safety_buffer; no role updates |
| GET/POST | /api/v1/wallets | list/create name,type,opening_balance,opening_on |
| PATCH | /api/v1/wallets/:id | rename/archive; prevent new use |
| GET/POST | /api/v1/categories | list/create name,kind |
| GET/POST | /api/v1/transactions | filters from/to_exclusive/type/wallet/category/cursor; create manual confirmed input |
| PATCH | /api/v1/transactions/:id | editable fields + expected version |
| POST | /api/v1/transactions/:id/void | version, reason; void only |
| POST | /api/v1/assistant | message, optional client timezone validated; returns draft/answer/clarification |
| PATCH | /api/v1/drafts/:id | payload + version; validate with owner scope |
| POST | /api/v1/drafts/:id/confirm | version and Idempotency-Key; atomic all rows once |
| POST | /api/v1/drafts/:id/cancel | status canceled, no write to ledger |
| GET/POST/PATCH | /api/v1/budgets[/:id] | category, period, limit |
| GET/POST/PATCH | /api/v1/goals[/:id] | target, reserved, deadline, status |
| GET/POST/PATCH | /api/v1/commitments[/:id] | due date, amount, fulfill link |
| GET | /api/v1/summary | from,to_exclusive; totals, wallets, breakdown, coverage |
| GET | /api/v1/planning | as_of; returns assumptions + computed safe_to_spend |
| POST | /api/v1/simulations | amount, wallet_id optional, occurred_on=today; read-only |
| GET | /api/v1/usage | remaining requests, reset time |
| GET | /api/v1/export | CSV synthetic-safe/formula-escaped, own data |
| POST | /api/v1/account/delete | reauth, confirm; status job |

## Examples
POST /assistant {"message":"makan 20rb pakai tunai"}
Response {"kind":"draft","draft_id":"<uuid>","version":1,"items":[{"type":"expense","amount":20000,"wallet_id":"<owned-uuid>","to_wallet_id":null,"category_id":"<owned-uuid>","occurred_on":"2026-12-25","note":"makan"}],"missing_fields":[],"expires_at":"<ISO>"}
A draft with missing fields may include null; only valid posted input is allowed through confirm.
POST /drafts/:id/confirm {"version":1} header Idempotency-Key: unique client UUID -> 201 {"transaction_ids":["<uuid>"],"status":"posted"}; retry same key and body returns same receipt.
GET /summary -> {"from":"2026-12-01","to_exclusive":"2027-01-01","income":2000000,"expense":1250000,"net":750000,"transfer":100000,"wallets":[],"categories":[],"coverage":"recorded_only"}
POST /simulations {"amount":250000} -> {"before":{"daily":80000},"after":{"daily":55000},"assumptions":["10 days","recorded balances"],"writes":false}
## Codes
400 invalid JSON; 401 no session; 403 permission/consent restrictions; 404 missing or other owner (do not reveal); 409 version/idempotency conflict; 422 missing/invalid business data; 429 quota with retry-after; 503 AI unavailable with fallback guidance.
Writes have Idempotency-Key (including manual create); patch requires version where supported. Quota checked atomically before provider admission. Do not retry mutations automatically unless same key and body. Use request_id across layers without logging sensitive content.

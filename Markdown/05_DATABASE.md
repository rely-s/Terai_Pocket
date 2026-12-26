# Database contract
PostgreSQL, UUID PK, created_at/updated_at timestamptz, occurred_on date in user's timezone Asia/Jakarta, integer rupiah (bigint with business cap <= 1e12 per transaction; API numbers remain safe integers and validate aggregate serialization).
## Tables
| Table | Fields beyond PK/time | Constraints |
|---|---|---|
| profiles | id = auth.users.id, timezone, locale, ai_consent_version, next_income_on | owner id; timezone validated |
| wallets | user_id, name, type, opening_balance, opening_on, archived_at | unique user/name; wallet types cash/bank/ewallet/other; opening balance may be signed |
| categories | user_id, name, kind, archived_at | kind income/expense; per-owner unique; seed copies |
| transactions | user_id, type, wallet_id, to_wallet_id nullable, category_id nullable, amount, occurred_on, note, group_id nullable, status, version | amount >0; transfer requires distinct destination and no category; income/expense no destination, category kind matching; status posted/void |
| budgets | user_id, category_id, period_start, period_end exclusive, limit_amount | no overlapping per category; limit >0; expense categories |
| goals | user_id, title, target_amount, reserved_amount, deadline, status | target positive, reserved nonnegative <= target; reserves virtual |
| commitments | user_id, title, amount, due_on, fulfilled_transaction_id nullable, status | amount >0; exclude fulfilled/canceled |
| settings | user_id, safety_buffer, plan | safety_buffer >=0; plan change server only |
| drafts | user_id, payload jsonb, status, expires_at, version | pending/confirmed/canceled/expired; TTL 24h |
| idempotency_keys | user_id, key, resource, request_hash, response jsonb, expires_at | unique user/key; same body returns same result; mismatch 409 |
| ai_usage | user_id, provider, operation, input_tokens, output_tokens, status, billed_estimate, created_at | no prompt/raw receipt, indexed user/day |
| audit_events | user_id, entity_type, entity_id, action, created_at | no sensitive payload; restricted read |

Composite FK (user_id,wallet_id) and similar to unique (user_id,id) in wallets, categories, transactions. Prevent cross-tenant references even if attacker provides valid UUID. Immutable opening data after first posted transaction unless explicit adjustment flow. Archived wallet remains in historical totals; cannot post new entries to archive. Reject occurred_on before wallet opening; reject future posting (future planned expenses belong to commitments).
## Ledger invariants
Balance(wallet, as_of)=opening_balance if opening_on <= as_of + income - expense + transfer in - transfer out for posted transactions with occurred_on <= as_of. No mutable cached balance in MVP. Negative balance can represent an actual shortfall, display warning not silently clamp. Transfer single row, no duplicated expenses. Fees separate expense row under same group. Void/edit recomputes projections; optimistic version check prevents lost updates.
## RLS
Enable for every user-owned table. SELECT USING auth.uid()=user_id; INSERT WITH CHECK; UPDATE USING + WITH CHECK; DELETE restricted to controlled lifecycle. Profiles use id. RLS and grants cannot permit bypass of invariants: ledger writes only via approved RPC/backend path (authenticated role execute on narrowly scoped RPC). Use invoker context wherever possible; if definer necessary, set fixed search_path, verify auth.uid() and revoke PUBLIC execute; explicitly check ownership. Operator metrics aggregated without user data.
## Migration ordering
1 extensions/types/auth profile trigger
2 wallets/categories and constraints
3 ledger, budget, goals/commitments/settings
4 drafts/idempotency/usage/audit
5 RLS/grants/indexes; owner isolation tests
6 atomic RPCs; migration integration tests
7 synthetic seed (not production)
Indices: transactions(user_id,occurred_on desc,status), wallet/destination, budgets(user_id,period_start), drafts(user_id,status,expires_at), commitments(user_id,due_on). Do not delete row to correct transaction; void with audit. Account deletion is separate verified lifecycle and must address backups/retention.

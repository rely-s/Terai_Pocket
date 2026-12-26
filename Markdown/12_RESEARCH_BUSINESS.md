# Market validation, sources and cost
Checked 25 December 2026; provider limits/terms and competitors change, verify before launch. Competitor feature claims based on public sites/listings, not independent hands-on evaluation.
| Product | Publicly marketed features | Implication |
|---|---|---|
| Finku | FinGPT chat, budgeting, reporting | AI chat already common |
| Monefi | Chat, photo, voice, web/app | Multi-modal not unique |
| Kedut | Indonesian natural language, Telegram, budgets | Local language alone not differentiated |
| Simetri | Personal/family, review extracted drafts | Confirmation expected |
| MoneyKu | AI text/voice/OCR, offline, wallets | Offline & wallet tracking competitive |
Links: https://www.finku.id/id ; https://www.monefi.id/ ; https://www.kedut.app/ ; https://simetri.co.id/ ; https://play.google.com/store/apps/details?id=com.kode.moneykuapp
Test hypothesis: young users value decision before spend more than expanded transaction capture. Interview 10–15, test prototype tasks with 5–8, pilot 15–30/14 days. Ask last actual case of losing budget, today's current method, willingness to pay after demo, privacy concerns. Avoid leading questions. Compare time to record and confidence understanding calculation; no claims of market size without data.
## Infrastructure options
| Service | Initial experiment | Constraint |
|---|---|---|
| Groq | Free text inference | model-level rate limits, privacy checks |
| Gemini | Free synthetic text or receipt image demo | unpaid data-use restrictions, verify model |
| Local parser/Ollama | no paid API | parser limited; LLM local compute and model license |
| Supabase | Free Postgres/Auth | 500 MB database, 1 GB storage, project pauses after inactivity per docs |
| Vercel | Hobby for eligible noncommercial personal prototype | commercial release needs eligible plan |
| Android APK | internal installation | store launch/signing separate |
Sources: https://console.groq.com/docs/rate-limits ; https://console.groq.com/docs/your-data ; https://console.groq.com/docs/structured-outputs ; https://ai.google.dev/gemini-api/docs/pricing ; https://ai.google.dev/gemini-api/terms ; https://supabase.com/pricing ; https://vercel.com/docs/plans/hobby
## Cost and sustainability
Demo can target Rp0 in API/cloud fees using local/free eligible plans, excluding internet, hardware, domain/store fees, paid hosting, and operational effort. No guarantee. Example quota capacity: 100 requests/day * 80% cap = 80 daily, 20 active users * 4 = 80; tokens/RPM may be lower. Check exact model/org in console. For paid scale monthly AI cost USD=(input_tokens/1e6 * input_price)+(output_tokens/1e6 * output_price); add hosting/storage/egress, tax, FX, payment fee, support. Measure real per-user cost before setting plan gates. Example gross subscription revenue 50 paying users * Rp19.000 = Rp950.000/month before costs; illustrative, not forecast.
## Go-to-market
Demo internally at Terai and LPPM; recruit campus/early-career community; collect feedback within opt-in pilot; publish privacy-first demo video; referral through community (not financial affiliate). Iterate on repeated-use signal. No misleading "AI guarantees financial freedom" marketing.

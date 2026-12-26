# UI/UX specification
## Visual direction
Logo yang disuplai: simbol putih geometris pada kotak indigo; gunakan aset asli milik tim bila tersedia, bukan redraw untuk produksi. Arah visual clean futuristic, professional, tenang, tidak meniru aplikasi bank tertentu. Flat cards, grid tipis, gradients hanya sebagai aksen, outline icons. Hindari dekorasi AI robot, terlalu banyak glassmorphism, fake stats, badges kosong.

Token usulan (cek kontras WCAG AA): primary #30258B, primary-hover #241B6E, accent #6757DE, canvas #F7F8FC, surface #FFFFFF, text #171B2D, muted #5D6476, border #E2E5EE, positive #167653, negative #B4233A, warning #925A15. Dark mode setelah MVP. Font Inter/Plus Jakarta Sans (lisensi verifikasi); tabular numbers. Grid 8px; radius 12/16/24; focus outline 2px; touch target 44–48px; visual status jangan warna saja. IDR tampil Rp125.000, tanggal Indonesia; mask saldo dengan toggle. Kurangi animasi jika user prefer reduced motion.

## Web layout
Desktop >= 1024: 240px sidebar; content fluid max 1440; dashboard 12-column. Sidebar Overview, Assistant, Transactions, Pockets, Planning, Reports, Settings. Top bar periode, sync state, mask balance. Main: available balance, safe-to-spend per hari, cash runway, income/expense; spending breakdown chart dengan label, budget status; latest transactions. Assistant: conversation area, quick actions, composer, right context panel/draft pada desktop. Tablet nav collapsed; mobile web bottom nav/sheet. Landing: value prop, interactive synthetic example, feature evidence, CTA demo, privacy summary; no made-up testimonial.
## Flutter layout
Bottom navigation Home, Riwayat, [Catat/AI], Pocket, Rencana. Home: salam opsional, saldo masked toggle, daily budget, compact pocket cards, activity, target. Chat: assistant bubbles, text composer, suggested actions, inline editable transaction cards, sticky confirm. Riwayat: tanggal grup, search/filter, correction sheet. Pocket: virtual wallets and transfers. Rencana: budget, goal, what-if. Settings: profile, privacy, AI consent/quota, export/delete.

## Key component specs
- FinancialMetricCard: label, amount, period/source, expanded calculation, loading/empty.
- TransactionDraftCard: editable type/category/amount/date/wallet, warning, remove; confirm only if valid; disable while saving; show failure plus retry.
- SpendSimulator: nominal input, date (MVP now), before/after, assumption list, no mutation.
- WalletCard: name, type, balance, masking; transfer route.
- BudgetProgress: used/limit and remaining, accessible progress and over-budget wording.
- Chart: bar or donut categories and list, axis/unit, dates, no misleading scaling.
- Composer: explicit AI disclosure (demo/real), keyboard safe area, send, manual alternative.
- Empty state: action plus brief explanatory message; offline banner and retry.
- Error: inline field error, preserve draft, no raw stack trace.

## Example sample data (synthetic)
Tunai Rp350.000, Bank Rp1.250.000, e-wallet Rp200.000; total Rp1.800.000; commitments Rp500.000, reserved goal Rp300.000, safety buffer Rp200.000, 10 days => Rp80.000/day. What-if Rp250.000 => Rp55.000/day. Label sample everywhere; do not mix with real users.

## Design deliverables and gate
First build only clickable front-end with fake repository adapter; no credentials. Desktop 1440, mobile 390, narrow 320 test. Include default/loading/empty/error/draft/confirmation/quota states. User reviews web and Android designs, navigation and token sheet. Keep components reusable; after approval integrate contract, don't redesign.

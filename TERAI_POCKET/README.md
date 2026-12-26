# TERAI POCKET — Project Markdown Kit
Version 1.0 | 25 Desember 2026 | Bahasa Indonesia
Status: prototipe web dan Android fase 1 siap ditinjau. Lihat [panduan menjalankan dan menguji demo](PHASE1.md) serta [catatan progres](13_PROGRESS.md).

## Mulai dari sini
Terai Pocket adalah produk pertama yang diusulkan untuk Terai (AI terapan Indonesia). Gunakan paket ini sebagai sumber requirement saat vibe coding dalam repository Git. Letakkan AGENTS.md di root, file lainnya di docs/ atau pertahankan path relatif ini. Jangan meminta agent membangun semua fase sekaligus.

| File | Kapan dibaca |
|---|---|
| 01_PRODUCT_BLUEPRINT.md | Visi, pasar, diferensiasi, MVP, bisnis |
| 02_PRD_USER_FLOWS.md | Requirement, UX flow, acceptance |
| 03_UI_UX_DESIGN_SYSTEM.md | Desain web/mobile terlebih dahulu |
| 04_ARCHITECTURE.md | Setup monorepo dan teknologi |
| 05_DATABASE.md | Data model, RLS, transaksi atomik |
| 06_API_CONTRACT.md | API dan error untuk web & Flutter |
| 07_AI_ENGINE.md | AI parsing, prompt, privacy, kuota |
| 08_FINANCIAL_ENGINE.md | Rumus deterministik, simulasi |
| 09_SECURITY_PRIVACY.md | Gate sebelum pengguna nyata |
| 10_ROADMAP_TESTING_DEPLOYMENT.md | Tahapan, QA, release |
| 11_BUILD_PROMPTS.md | Prompt siap tempel per fase |
| 12_RESEARCH_BUSINESS.md | Sumber, kompetitor, validasi pasar |
| AGENTS.md | Aturan coding agent |
| 13_PROGRESS.md | Checklist dan keputusan |

## Urutan eksekusi
1. Baca 01–03; jalankan prompt fase 1 dari 11. Review desain dengan tim.
2. Setup repo (04); backend, database, auth (05–06, 09).
3. Implementasi ledger manual dan perhitungan (08), uji sebelum AI.
4. Implementasi AI dengan mock/sintetis (07), konfirmasi draft.
5. Sambungkan web dan Flutter ke API yang sama; uji cross-platform.
6. Demo internal, lanjut pilot terbatas hanya setelah privacy gate, lalu evaluasi.
7. Tambah OCR, voice, monetisasi setelah core tervalidasi.

Dokumen ini menggunakan asumsi: market Indonesia, usia 18+, IDR, Android-first, web responsif, satu pemilik per akun, demo data sintetis. Nama, palet, harga, dan target metrik adalah proposal yang perlu disetujui tim. Tidak ada rekening bank nyata yang dihubungkan dan tidak ada rekomendasi pembelian produk investasi. Kuota API gratis bukan SLA produksi.

# Product blueprint
## Brand dan positioning
Terai = AI terapan, komunitas/edukasi, riset lokal. Pocket menjadi proof of applied AI untuk masyarakat. Nama kerja: Terai Pocket; tagline usulan: Your money, understood. Janji: Catat cepat, pahami keuangan, rencanakan langkah berikutnya. Bukan bank, broker, dompet penyimpan dana atau penasihat investasi.

## Masalah dan persona
Rely, 20 tahun, anak kos, uang bulanan tidak selalu datang tepat waktu, transaksi tunai/e-wallet, lupa catat; ingin tahu budget harian. Arif, 24, fresh graduate, gaji bulanan, biaya tetap, ingin membeli laptop. Keduanya perlu pencatatan mudah, informasi yang dapat dipercaya, dan privasi.

JTBD: ketika mengeluarkan uang, pengguna dapat mencatat tanpa form panjang; ketika mau membeli sesuatu, pengguna dapat menguji dampaknya pada anggaran dan target; menjelang tanggal pemasukan, pengguna tahu sisa dana yang dapat digunakan berdasarkan data tercatat.

## Value proposition
Chat bahasa sehari-hari + ledger terstruktur + engine keuangan deterministik. Chat bukan sumber kebenaran; transaksi terkonfirmasi adalah sumber data. Fokus hipotesis diferensiasi: Cash Runway, Safe-to-Spend yang dapat ditelusuri, simulasi What-if, periode uang saku yang fleksibel, dan offline/manual fallback. Fitur-fitur tersebut bukan klaim unik; perlu validasi pengguna dan kompetitor.

## Scope
| Fase | Fitur |
|---|---|
| Demo P0 | Onboarding, akun/wallet virtual, input manual/chat teks, draft/edit/confirm, dashboard, histori, budget kategori, target, estimasi safe-to-spend, laporan bulanan, data demo |
| Pilot P1 | Sync web/mobile, ekspor CSV, reminder lokal, delete/export account, koreksi dan rekonsiliasi, feedback, batas penggunaan AI |
| P2 | OCR lokal/layanan sesuai privacy, voice opt-in, insight mingguan, recurring reminders, skenario multi-target |
| P3 | Shared household, analisis pendapatan tidak tetap, integrasi resmi jika layak, edukasi investasi umum tanpa rekomendasi aset spesifik |
Non-goals: payment, transfer dana nyata, bank credential collection, auto-trading, pinjaman, rekomendasi efek, jaminan hasil keuangan, payroll/akuntansi UMKM, train LLM sendiri.

## Model bisnis usulan; jangan paywall fungsi dasar privasi
Basic gratis: manual unlimited dalam batas wajar, wallet, laporan dasar, chat terbatas (kuota pilot ditetapkan dari kapasitas API), satu target.
Plus eksperimen Rp19.000/bulan: lebih banyak AI, beberapa target, ekspor lebih lengkap, OCR setelah siap.
Pro eksperimen Rp39.000/bulan: simulator lanjutan dan analisis periodik. Tidak menjual investment advice. Harga belum hasil survei; entitlement dihitung di server, demo belum ada pembayaran.
Tidak menjual data pengguna; ekspor dan hapus data tersedia untuk semua tier.

## Outcome dan hipotesis
Target pilot 15–30 pengguna dewasa, 14 hari. Target awal (bukan hasil): median waktu mencatat <=10 detik setelah familiar; >=90% exact match nominal pada corpus uji; >=80% draft tanpa koreksi kategori/nominal pada pilot; 40% kembali minggu kedua; 0 kebocoran lintas akun, 0 commit tanpa konfirmasi. Ukur penyebab gagal, bukan vanity downloads.

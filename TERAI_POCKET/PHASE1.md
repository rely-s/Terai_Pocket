# Terai Pocket · Review fase 1

Prototipe lokal untuk data sintetis. Tanggal acuan 25 Desember 2026 WIB. Gunakan Rely sebagai profil contoh. Tidak ada pengiriman transaksi ke server, kredensial, pembayaran, atau penyedia AI. Perubahan hanya bertahan selama sesi aplikasi di memori. Muat ulang web atau pilih Keluar dan reset di Flutter untuk kembali ke contoh awal.

## Menjalankan web

Dari TERAI_POCKET dengan Node 24 dan npm 11, jalankan di PowerShell.

```powershell
Set-Location apps/web
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1 --port 3001
```

[Buka ringkasan](http://127.0.0.1:3001/#ringkasan) atau [mulai dari halaman publik](http://127.0.0.1:3001/#beranda). Navigasi memakai fragmen URL dalam satu halaman App Router agar sesi lokal tetap tersedia. Pada layar kecil, pilih avatar RA untuk pengaturan dan Rencana untuk anggaran, target, simulasi dan laporan.

Di terminal lain dari apps/web, instal Chromium Playwright sekali jika belum tersedia. Pengujian memakai port 3001. Untuk port lain, atur variabel lingkungan URL ke alamat dasar dengan garis miring akhir.

```powershell
npx.cmd playwright install chromium
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

Lihat pratinjau [desktop](apps/web/preview-1440.png), [tablet](apps/web/preview-820.png), [ponsel](apps/web/preview-390.png) dan [layar sempit](apps/web/preview-320.png). Pengujian menulis ulang PNG tersebut.

## Uji Flutter di browser

Dari apps/mobile jalankan perintah berikut untuk membuka versi mobile dari komputer yang sama.

```powershell
flutter pub get
flutter build web --no-web-resources-cdn --pwa-strategy=none
python -m http.server 4173 --bind 127.0.0.1 --directory build/web
```

Buka [pratinjau mobile](http://127.0.0.1:4173/preview.html), pilih lebar 320, 390 atau 430 piksel dan klik Mulai demo. Versi browser Flutter memakai input teks. Uji mikrofon Android di perangkat yang mendukung. Dari apps/web, jalankan `node test-mobile-preview.mjs` untuk menguji pratinjau dengan Chromium.

## Menjalankan Android

Dari TERAI_POCKET dengan Flutter 3.29.2, Dart 3.7.2 dan Android SDK. Pilih emulator atau perangkat uji Android untuk menjalankan aplikasi.

```powershell
Set-Location apps/mobile
flutter pub get
flutter analyze
flutter test
flutter build apk --debug
flutter run
```

APK lokal ada di apps/mobile/build/app/outputs/flutter-apk/app-debug.apk setelah build. Gunakan hanya untuk peninjauan internal. Flutter memuat salinan aset demo.json. Setelah mengganti fixture, jalankan `Copy-Item ../../packages/domain/demo.json ./demo.json` dari apps/mobile. Tes memeriksa kesamaan isi.

## Alur peninjauan

Di web, Pengaturan → Animasi dan paralaks menyediakan Ikuti perangkat (bawaan), Aktif dan Nonaktif. [Buka dengan animasi aktif](http://127.0.0.1:3001/?motion=on#ringkasan) untuk mengaktifkan gerakan di Terai meskipun sistem mengurangi gerakan. Browser menyimpan preferensi ini untuk situs tersebut. Untuk kembali mengikuti sistem, pilih Ikuti perangkat. Pengaturan Windows tidak berubah. Data keuangan tetap hanya di memori.

Untuk meninjau animasi, gulir Ringkasan sekitar 180 piksel lalu kembali ke atas. Langit dan bukit pada kartu saldo bergeser dengan kecepatan berbeda. Di desktop, kolom kanan juga bergeser sedikit. Kartu dan baris transaksi web muncul bertahap setiap kali masuk kembali ke layar. Beranda publik menyediakan grafik interaktif dan contoh pencatatan di bawah simulator. Aktifkan pengurangan gerakan untuk menonaktifkan parallax dan animasi gulir.

Di pratinjau Flutter, gunakan roda mouse atau seret layar. Periksa tautan pocket pada kartu saldo, buka dan tutup Rincian perhitungan, lalu pilih Coba simulasi. Gunakan Lihat semua untuk menuju riwayat.

Di web, tekan transaksi untuk melihat detail. Gunakan Escape atau tombol tutup untuk kembali. Arahkan kursor atau fokus keyboard ke kategori untuk membaca persentasenya. Pilih kategori untuk membuka riwayat terfilter. Pada ponsel, panel detail muncul dari bawah.

Di web dan Flutter, coba penggeser harga Rp10.000–Rp1.000.000 atau tombol 100 rb, 250 rb dan 500 rb. Kolom nominal tetap menerima nilai lain. Di Flutter, pintasan Simulasi di Home membuka Rencana.

1. Periksa Tunai Rp350.000, BCA Rp1.250.000 dan DANA Rp200.000. Buka rincian batas belanja. Saldo Rp1.800.000 dikurangi kos Rp500.000, target Rp300.000 dan cadangan Rp200.000 menyisakan Rp800.000 selama sepuluh hari sampai 4 Januari.
2. Simulasikan pembelian Rp250.000. Estimasi berubah dari Rp80.000 menjadi Rp55.000 per hari. Periksa kembali saldo awal.
3. Buka Terai AI dan pilih Contoh transaksi. Batalkan lalu ulangi. Ubah makan menjadi Rp20.000 dan biarkan bensin Rp30.000. Konfirmasi dan cari bensin di riwayat. Saldo menjadi Rp1.750.000.
4. Pilih Pengaturan dan ubah kondisi demo. Coba Offline, buat draf manual, lalu pulihkan sebelum konfirmasi. Kuota AI habis tetap menyediakan parser lokal. Memuat, Kosong dan Error adalah keadaan simulasi yang dapat dipulihkan.
5. Uji perubahan anggaran, alokasi target, dan transfer antar-pocket. Transfer hanya memindahkan saldo virtual. Periksa ringkasan dan laporan.

## Chat dan dikte

Pertanyaan tidak memerlukan angka. Coba “Halo Terai”, “Berapa sisa uang saya sekarang?”, “Berapa pengeluaran makanan bulan ini?”, “Berapa pemasukan saya?” atau “Hari ini boleh belanja berapa?”. Jawaban memakai transaksi demo yang sudah dikonfirmasi dan tanggal acuan 25 Desember 2026.

Untuk menguji percakapan dua langkah, kirim “tadi beli kopi”. Terai meminta nominal. Balas “lima belas ribu tunai” untuk membuka draf Rp15.000 atau “batal” untuk melupakan permintaan. Nominal tanpa satuan belum dianggap jelas. Tidak ada perubahan saldo sampai konfirmasi. Pemahaman bahasa memakai aturan lokal dan belum mencakup semua kalimat bebas.

Ketuk mikrofon di Terai AI, izinkan akses saat diminta, lalu ucapkan “makan dua puluh lima ribu tunai”. Periksa dan koreksi teks sebelum menekan Kirim. Pesan yang dipahami menjadi draf. Periksa semua kolom sebelum konfirmasi. Untuk tanya jawab demo, gunakan Cek saldo atau Pengeluaran. Riwayat hanya di memori dan dapat hilang saat meninggalkan layar.

Web menggunakan SpeechRecognition lokal pada localhost atau HTTPS. Browser harus mendukung processLocally dan menyediakan paket id-ID. Jika tersedia untuk diunduh, instalasi paket memerlukan koneksi dan tindakan pengguna. Android memakai pengenal di perangkat melalui MethodChannel pada Android 12 atau lebih baru. Ketersediaan bahasa tergantung perangkat. Tidak ada fallback ke pengenal awan atau penyimpanan rekaman oleh aplikasi. Saat dukungan atau izin tidak tersedia, gunakan teks.

Untuk uji perangkat, periksa izin ditolak, ucapan hening, berhenti, hasil pengenalan yang salah, lalu edit dan batalkan. Pastikan saldo tidak berubah. Gunakan contoh fiktif.

## Peta komponen dan desain

| Lokasi | Tanggung jawab |
|---|---|
| packages/domain/demo.json | Saldo awal, transaksi, asumsi dan tanggal yang digunakan kedua platform |
| apps/web/app | Shell, navigasi, halaman publik dan area demo, tema Tailwind |
| apps/web/src/mock.ts | Adapter fixture, parser terbatas dan kalkulasi deterministik |
| apps/web/src/ui.tsx, button.tsx | Activity, Breakdown, Meter, Select dan Button yang disesuaikan dari shadcn/ui |
| apps/web/src/assistant.tsx | Pesan, draf yang dapat diedit, validasi dan konfirmasi |
| apps/mobile/lib/main.dart | Tema, GoRouter, profil simulasi dan onboarding |
| apps/mobile/lib/core | Adapter Riverpod, Entry dan perhitungan demo |
| apps/mobile/lib/shared | Token, panel, formulir dan kartu draf |
| apps/mobile/lib/features | Navigasi, layar dan alur sesi Flutter |

Token di app/style.css dan shared/widgets.dart mengikuti 03_UI_UX_DESIGN_SYSTEM.md. Inter lokal, angka rupiah, warna utama #30258B, aksen #6757DE, latar #F7F8FC, kartu putih radius 16 px. Web memakai ikon 20 px, sasaran minimal 44 px, transisi 160 ms dengan reduced motion, sidebar penuh mulai 1024 px dan navigasi bawah sampai 700 px. Flutter memakai Material dan navigasi bawah. Wordmark teks sementara menunggu logo resmi. Ilustrasi pegunungan web dibuat dalam SVG lokal.

## Batas review

- Profil masuk dan daftar hanya pilihan demo. Periode transaksi terbatas 1–25 Desember. Riwayat dapat dicari. Koreksi setelah pencatatan, sinkronisasi, ekspor dan penghapusan akun nyata belum tersedia.
- Parser mengenali pola sederhana dengan satuan seperti ribu, rb atau juta. Gunakan input manual untuk transfer dan tanggal lain. Tanya jawab memakai pola lokal untuk saldo, pemasukan, pengeluaran, ringkasan dan batas harian. Tidak ada model AI. Koneksi dan kuota disimulasikan melalui pengaturan.
- Flutter berfokus pada anggaran makanan dan satu target laptop. Grafik membandingkan makanan dengan pengeluaran lain. Web mendukung beberapa batas kategori. Adapter lokal terpisah digantikan API bersama setelah tahap integrasi disetujui.
- Masking menyamarkan nilai ringkasan. Input yang perlu diedit tetap terlihat. Jangan gunakan data pribadi. Pengujian otomatis belum mencakup pembaca layar, semua rasio kontras, zoom 200%, perangkat Android fisik atau peramban selain Chromium.
- Tinjau hierarki visual, navigasi, perhitungan, alur draf, dan identitas merek sebelum menyetujui fase berikutnya.

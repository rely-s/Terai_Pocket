# PRD dan user flows
## Roles
Guest: landing, mock demo tanpa akun; Member: mengelola miliknya; Operator: status layanan dan metrik agregat, bukan melihat transaksi mentah. Admin panel opsional pasca MVP.

## Stories dan acceptance
| ID | User story | Acceptance |
|---|---|---|
| P01 | Daftar dan login | Email verified; auth gagal jelas; logout membersihkan cache |
| P02 | Atur wallet dan tanggal pemasukan | Nama, saldo awal, tanggal berikutnya opsional; saldo awal bukan pendapatan periode |
| P03 | Catat transaksi dengan form | Amount positif integer, wallet milik sendiri, kategori valid, simpan atomik, tampil di histori |
| P04 | Catat lewat chat | 1 atau lebih draft per pesan; unknown field ditanya; preview dapat diedit; batal tidak mengubah ledger |
| P05 | Transfer antar wallet | From != to; kedua wallet milik user; tidak dihitung income/expense; atomik |
| P06 | Lihat ringkasan | Rentang tanggal konsisten, balance dan net flow berbeda, sumber angka dapat dibuka |
| P07 | Budget kategori | Periode dan limit positif; persentase dapat melebihi 100%; alert tidak menghakimi |
| P08 | Buat target | Target, dana reserved, deadline; reserve tidak dihitung expense; tidak boleh reserve dua kali |
| P09 | Tanya kondisi | Engine menghitung, AI hanya parafrasa; data kurang => minta input |
| P10 | What-if | Tidak membuat transaksi; tunjukkan sebelum/sesudah dan asumsi |
| P11 | Histori / koreksi | Filter, edit dengan versi, soft void; saldo dan laporan konsisten |
| P12 | Ekspor/hapus | Ekspor hanya data sendiri; konfirmasi hapus dan status proses |
| P13 | AI error | Manual tetap jalan, tidak ada duplikasi; formulir terisi dari parser bila valid |

## Alur inti
Onboarding -> pilih demo atau buat akun -> buat wallet (tunai, bank, e-wallet virtual) -> optional pemasukan berikutnya -> home -> chat atau input manual.
Chat "tadi makan 20rb dan parkir 2rb pakai tunai" -> parser menemukan dua draft -> review nominal, wallet, tanggal, kategori -> konfirmasi eksplisit -> commit batch -> receipt -> dashboard refresh.
Jika "kemarin makan sama teman 50" -> tanya apakah Rp50 atau Rp50.000; jangan menebak. Jika "dapat gaji 2,5 juta" -> income; wallet harus diketahui.
Jika "top up 100rb dari BCA ke DANA, admin 1rb" -> transfer Rp100.000 + expense biaya Rp1.000 dalam satu group; jika rekening tidak ditemukan, pilih wallet.
Query "berapa pengeluaran makanan bulan ini?" -> aggregate scoped -> angka dan interval -> detail transaksi terkait.
Simulasi "kalau beli sepatu 300rb?" -> engine gunakan saldo, komitmen, target, deadline -> hasil dan asumsi -> tidak menulis ledger.

## Screen inventory
Web: landing, auth, onboarding, overview, assistant, transactions, pockets, budgets, goals, reports, settings/privacy, optional simulator section.
Mobile: onboarding/auth, home, chat, history, pockets, planning (budget/goals/simulator), settings; scan later.
States: logged-out, loading skeleton, no wallets, missing income date, empty transactions, zero/negative balance, budget exceeded, AI exhausted, malformed AI, offline, permission denied, retry, destructive confirmation, deleted account.

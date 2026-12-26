import { parse, seed, type Row } from "./mock";
const intent = {
  cancel: /\b(?:^(batal|batalkan|lupakan|tidak jadi|nggak jadi)$)\b/,
  greeting:
    /\b(?:^(hai|halo|hello|hi|hey|hei|pagi|siang|sore|malam|selamat (pagi|siang|sore|malam)|apa kabar)( terai( ai)?)?$)\b/,
  thanks: /\b(?:^(terima kasih|makasih|thanks)( ya)?( terai)?$)\b/,
  help: /\b(?:bantuan|bisa apa|apa saja yang|apa yang bisa|cara (pakai|menggunakan|mencatat|catat)|tolong bantu|help|siapa kamu)\b/,
  daily:
    /\b(?:batas (belanja|pengeluaran)|anggaran harian|budget harian|boleh (belanja|jajan)|aman (untuk )?(belanja|dibelanjakan)|bisa (belanja|jajan)|per hari)\b/,
  balance:
    /\b(?:saldo(ku|nya)?|sisa (uang|dana|duit)(ku)?|(uang|duit)(ku)? (saya |aku )?(tersisa|tinggal|masih|sisa|berapa))\b/,
  expense:
    /\b(?:pengeluaran(ku|nya)?|uang keluar|total belanja|habis berapa|keluar berapa|menghabiskan|dihabiskan|biaya makan)\b/,
  income: /\b(?:pemasukan(ku|nya)?|pendapatan(ku|nya)?|uang masuk)\b/,
  summary:
    /\b(?:ringkasan|kondisi keuangan|keuangan(ku)? (saya |aku )?(gimana|bagaimana)|laporan)\b/,
  question:
    /\b(?:berapa|apakah|gimana|bagaimana|kenapa|kapan|siapa|apa|cek|lihat|tampilkan|kasih tahu)\b/,
  activity:
    /\b(?:beli|bayar|makan|kopi|bensin|ojek|gaji|honor|belanja|jajan|catat)\b/,
  past: /\b(?:bulan lalu|minggu lalu|minggu ini|tahun ini|besok)\b/,
};
export type Context = {
  rows: Row[];
  balances: Record<string, number>;
  total: number;
  daily: number | null;
  money: (value: number | null) => string;
};
type Answer = {
  text: string;
  pending?: string;
  summary?: boolean;
  drafts?: Row[];
};
export function respond(
  message: string,
  pending: string,
  ctx: Context,
): Answer {
  const q = message
    .toLowerCase()
    .replace(/[?!.,;:]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
  const { money, balances } = ctx;
  const wallets = Object.keys(balances);
  const help =
    "Aku bisa cek saldo, pemasukan, pengeluaran, dan batas belanja harian. Untuk mencatat, coba “beli kopi lima belas ribu tunai”.";
  if (intent.cancel.test(q))
    return { text: "Baik, dibatalkan. Saldo tidak berubah." };
  if (intent.greeting.test(q)) return { text: "Halo, Rani! " + help, pending };
  if (intent.thanks.test(q)) return { text: "Sama-sama, Rani!", pending };
  if (intent.help.test(q)) return { text: help, pending };
  const asking = intent.question.test(q) || message.includes("?");
  const wallet = wallets.find((w) => q.split(" ").includes(w.toLowerCase()));
  if (intent.past.test(q))
    return { text: "Data demo hanya mencakup 1–25 Desember 2026." };
  if (intent.daily.test(q))
    return {
      text:
        ctx.daily === null
          ? "Atur tanggal pemasukan berikutnya dahulu."
          : "Estimasi batas belanja harianmu " + money(ctx.daily) + ".",
    };
  if (intent.balance.test(q) && !intent.expense.test(q))
    return {
      text: wallet
        ? "Saldo " + wallet + " saat ini " + money(balances[wallet]) + "."
        : "Saldo saat ditanya " + money(ctx.total) + ".",
    };
  const expense = intent.expense.test(q),
    income = intent.income.test(q);
  if (
    (asking || !intent.activity.test(q)) &&
    (expense || income || intent.summary.test(q))
  ) {
    const day = q.includes("hari ini")
      ? seed.today
      : q.includes("kemarin")
        ? "2026-12-24"
        : "";
    const cat = /makan|kopi/.test(q)
      ? "Makanan"
      : /transportasi|bensin|ojek/.test(q)
        ? "Transportasi"
        : /hunian|kos/.test(q)
          ? "Hunian"
          : /tagihan/.test(q)
            ? "Tagihan"
            : /belanja/.test(q) && !q.includes("total belanja")
              ? "Belanja"
              : "";
    const rows = ctx.rows.filter(
      (r) =>
        (!day || r.date === day) &&
        (!wallet || r.wallet === wallet) &&
        r.cat !== "Transfer",
    );
    const sum = (inflow: boolean) =>
      rows.reduce(
        (n, r) =>
          n +
          ((r.cat === "Pendapatan") === inflow &&
          (inflow || !cat || r.cat === cat)
            ? r.amount
            : 0),
        0,
      );
    const period =
      (day ? day.slice(-2) : "1–25") +
      " Desember" +
      (wallet ? " · " + wallet : "");
    if (intent.summary.test(q) || (expense && income))
      return {
        text:
          period +
          " · Masuk " +
          money(sum(true)) +
          ", keluar " +
          money(sum(false)) +
          ".",
      };
    return {
      text:
        (income ? "Pemasukan" : "Pengeluaran" + (cat ? " " + cat : "")) +
        " " +
        period +
        " sebesar " +
        money(sum(income)) +
        ".",
      summary: expense && !day && !cat && !wallet,
    };
  }
  if (asking) return { text: help, pending };
  const source =
    pending && !intent.activity.test(q) ? pending + " " + message : message;
  const drafts = parse(source, wallets);
  if (drafts.length)
    return {
      drafts,
      text:
        "Ada " +
        drafts.length +
        " draf. Periksa nominal dan pocket sebelum konfirmasi.",
    };
  if (
    !/\d|ribu|juta|rupiah|kemarin|transfer|top up|\bdan\b/.test(
      source.toLowerCase(),
    ) &&
    intent.activity.test(q)
  )
    return {
      pending: message,
      text: "Berapa nominalnya? Balas misalnya “lima belas ribu tunai”, atau ketik “batal”.",
    };
  if (pending)
    return {
      text: "Sebutkan nominal beserta satuannya, misalnya “dua puluh ribu tunai”.",
      pending,
    };
  return { text: "Aku belum memahami pesan itu. " + help };
}

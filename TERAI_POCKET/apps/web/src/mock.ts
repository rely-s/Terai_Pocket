import seed from "../../../packages/domain/demo.json";
export { seed };
export const cats = [
  "Hunian",
  "Makanan",
  "Transportasi",
  "Belanja",
  "Tagihan",
  "Lainnya",
  "Pendapatan",
  "Transfer",
];
export const example =
  "Tadi beli makan 25 ribu dan bensin 30 ribu pakai tunai.";
export type Row = {
  name: string;
  amount: number;
  cat: string;
  wallet: string;
  to: string;
  date: string;
};
export const blank: Row = {
  name: "",
  amount: 0,
  cat: "Lainnya",
  wallet: "Tunai",
  date: seed.today,
  to: "",
};
export const initial: Row[] = seed.rows.map(
  ([name, amount, cat, wallet, d]) => ({
    ...blank,
    name: String(name),
    amount: +amount,
    cat: String(cat),
    wallet: String(wallet),
    date: "2026-12-" + String(d).padStart(2, "0"),
  }),
);
export const valid = (n: number) =>
  Number.isSafeInteger(n) && n > 0 && n <= 1e12;
const units = [
  "",
  "satu",
  "dua",
  "tiga",
  "empat",
  "lima",
  "enam",
  "tujuh",
  "delapan",
  "sembilan",
  "sepuluh",
  "sebelas",
];
function spell(n: number): string {
  if (n < 12) return units[n];
  if (n < 20) return units[n - 10] + " belas";
  const scale = n < 100 ? 10 : 100;
  const prefix =
    n < 100
      ? units[Math.floor(n / 10)] + " puluh"
      : n < 200
        ? "seratus"
        : units[Math.floor(n / 100)] + " ratus";
  return (prefix + " " + spell(n % scale)).trim();
}
const numbers = new Map(
  Array.from({ length: 999 }, (_, i) => [spell(i + 1), String(i + 1)]),
);
function normalizeWords(text: string) {
  return text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\bseribu\b/g, "1 ribu")
    .replace(
      /\b((?:(?:satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|seratus|puluh|belas|ratus) )+)(?=ribu\b|juta\b|rupiah\b)/g,
      (phrase) => (numbers.get(phrase.trim()) ?? phrase.trim()) + " ",
    );
}
export function parse(text: string, wallets: string[]): Row[] {
  const t = normalizeWords(text)
    .toLowerCase()
    .replace(
      /\b(?:rp\s*)?(\d{1,3}(?:\.\d{3})+)\b(?:\s*rupiah)?/g,
      (_, n: string) => n.replaceAll(".", "") + " rupiah",
    );
  if (/transfer|top up|kemarin|besok/.test(t)) return [];
  const wallet = wallets.find((w) => t.includes(w.toLowerCase())) || "";
  const result = t.split(/\s+dan\s+/).map((s) => {
    const m = s.match(
      /^([^\d]+?)\s*(\d+(?:,\d+)?)\s*(rb|ribu|jt|juta|rupiah)(?!\w)[^\d]*$/,
    );
    if (!m) return null;
    const cat = /gaji|honor/.test(s)
      ? "Pendapatan"
      : /bensin|ojek/.test(s)
        ? "Transportasi"
        : /makan|kopi/.test(s)
          ? "Makanan"
          : "Lainnya";
    return {
      ...blank,
      cat,
      name: m[1].replace(/^(tadi |beli |dapat )+/, "").trim(),
      amount:
        Number(m[2].replace(",", ".")) *
        (m[3] === "rupiah" ? 1 : m[3].startsWith("j") ? 1e6 : 1000),
      wallet,
    };
  });
  return result.includes(null) ? [] : (result as Row[]);
}
export function summarize(
  rows: Row[],
  opening: Record<string, number>,
  reserved: number,
  next: string,
) {
  const balances = { ...opening },
    groups: Record<string, number> = {};
  let income = 0,
    expense = 0,
    burn = 0;
  for (const r of rows) {
    const n = r.amount;
    balances[r.wallet] += r.cat === "Pendapatan" ? n : -n;
    if (r.cat === "Transfer") balances[r.to] += n;
    else if (r.cat === "Pendapatan") income += n;
    else {
      expense += n;
      groups[r.cat] = (groups[r.cat] || 0) + n;
      if (r.date >= "2026-12-11" && r.date < seed.today) burn += n;
    }
  }
  const total = Object.values(balances).reduce((a, b) => a + b, 0);
  const days = (Date.parse(next) - Date.parse(seed.today)) / 86400000;
  const rent = next >= "2026-12-28" ? seed.rent : 0;
  const free = total - reserved - rent - seed.buffer;
  return {
    balances,
    total,
    income,
    expense,
    groups,
    free,
    days,
    rent,
    runway: burn ? Math.floor((Math.max(0, total) * 14) / burn) : null,
    daily: (buy = 0) =>
      days > 0 ? Math.max(0, Math.floor((free - buy) / days)) : null,
  };
}

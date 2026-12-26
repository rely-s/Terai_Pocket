import { useRef, useState } from "react";
import { ChevronRight, X } from "lucide-react";
import { PieChart, Pie } from "recharts";
import {
  ArrowDownLeft,
  ArrowUpRight,
  House,
  Utensils,
  Car,
  ShoppingBag,
  Zap,
  Wallet,
  ArrowLeftRight,
} from "lucide-react";
import { cats, type Row } from "./mock";
export const colors = [
  "#5747c9",
  "#23ad97",
  "#f2af54",
  "#8b80ef",
  "#559bd6",
  "#ce6299",
  "#167653",
  "#30258b",
];
export function Activity({
  row: r,
  money,
}: {
  row: Row;
  money: (n: number) => string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const i = cats.indexOf(r.cat),
    Icon =
      [
        House,
        Utensils,
        Car,
        ShoppingBag,
        Zap,
        Wallet,
        ArrowDownLeft,
        ArrowLeftRight,
      ][i] || ArrowUpRight;
  return (
    <>
      <button
        className="line"
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <i style={{ background: colors[i] + "22", color: colors[i] }}>
          <Icon />
        </i>
        <span className="grow">
          <b>{r.name}</b>
          <small>
            {r.date.slice(-2)} Des · {r.wallet}
            {r.to && r.cat === "Transfer" ? " → " + r.to : ""} · {r.cat}
          </small>
        </span>
        <b className={i === 6 ? "positive" : ""}>
          {i === 6 ? "+" : i === 7 ? "" : "−"}
          {money(r.amount)}
        </b>
        <ChevronRight />
      </button>
      <dialog
        className="receipt"
        aria-label="Detail transaksi"
        ref={dialog}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <section className="stack">
          <div className="between">
            <b>Detail transaksi</b>
            <button
              type="button"
              aria-label="Tutup detail"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <div>
            <h2>{r.name}</h2>
            <h3>{money(r.amount)}</h3>
          </div>
          <dl>
            {[
              [
                "Jenis",
                i === 6 ? "Pendapatan" : i === 7 ? "Transfer" : "Pengeluaran",
              ],
              ["Kategori", r.cat],
              ["Pocket", r.wallet],
              ...(i === 7 ? [["Tujuan", r.to]] : []),
              ["Tanggal", r.date.slice(-2) + " Desember 2026"],
            ].map(([k, v]) => (
              <div className="between" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <small>Demo · Data sintetis</small>
        </section>
      </dialog>
    </>
  );
}
export function Breakdown({
  inspect,
  groups,
  money,
}: {
  inspect: (category: string) => void;
  groups: Record<string, number>;
  money: (n: number) => string;
}) {
  const [hover, highlight] = useState("");
  const total = Object.values(groups).reduce((a, b) => a + b, 0);
  const selected = groups[hover] ? hover : "";
  const data = Object.entries(groups)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({
      name,
      value,
      opacity: !selected || selected === name ? 1 : 0.35,
      fill: colors[cats.indexOf(name)],
    }));
  return data.length ? (
    <>
      <div className="donut" onMouseLeave={() => highlight("")}>
        <div className="donutLabel" aria-hidden>
          <small>{selected || "Total"}</small>
          <b>
            {selected
              ? Math.round((100 * groups[selected]) / total) + "%"
              : money(total)}
          </b>
        </div>
        <PieChart accessibilityLayer={false} width={172} height={172}>
          <Pie
            data={data}
            dataKey="value"
            innerRadius={54}
            outerRadius={79}
            paddingAngle={2}
            cornerRadius={4}
            isAnimationActive={false}
            onMouseEnter={(_, index) => highlight(data[index].name)}
            onClick={(_, index) => inspect(data[index].name)}
          />
        </PieChart>
      </div>
      {data.map((d) => (
        <button
          type="button"
          className="legendRow"
          key={d.name}
          onFocus={() => highlight(d.name)}
          onBlur={() => highlight("")}
          onMouseEnter={() => highlight(d.name)}
          onMouseLeave={() => highlight("")}
          onClick={() => inspect(d.name)}
        >
          <span
            className="size-3 rounded-full"
            style={{ background: d.fill }}
          />
          {d.name}
          <b className="ml-auto">{money(d.value)}</b>
          <ChevronRight />
        </button>
      ))}
    </>
  ) : (
    <p>Belum ada pengeluaran.</p>
  );
}
export function Meter({
  name,
  used,
  max,
  money,
}: {
  name: string;
  used: number;
  max: number;
  money: (n: number) => string;
}) {
  return (
    <div>
      <b>
        {name} · {Math.floor((100 * used) / max)}%
      </b>
      <progress aria-label={name} value={used} max={max} />
      {money(used)} dari {money(max)} ·{" "}
      {used > max ? "Melebihi batas " : "Sisa "}
      {money(Math.abs(max - used))}
    </div>
  );
}
export function Select({
  label,
  list,
  value,
  set,
}: {
  label: string;
  list: string[];
  value: string;
  set: (s: string) => void;
}) {
  return (
    <label>
      {label}
      <select required value={value} onChange={(e) => set(e.target.value)}>
        {!value && <option value="">Pilih…</option>}
        {list.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}

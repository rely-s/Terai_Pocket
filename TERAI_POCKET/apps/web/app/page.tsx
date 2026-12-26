"use client";
import { Landscape } from "../src/landscape";
import {
  useCardLight,
  useScrollMotion,
  useMotionPreference,
  motionOptions,
} from "../src/motion";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Sparkles,
  ArrowLeftRight,
  Wallet,
  ChartPie,
  Settings,
  Target,
  SlidersHorizontal,
  PanelLeft,
  Eye,
  EyeOff,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  ArrowRight,
  CalendarClock,
  Layers,
  ArrowUpRight as Open,
} from "lucide-react";
import { seed, Row, initial, summarize, cats, valid } from "../src/mock";
import { Select, Meter, Breakdown, Activity } from "../src/ui";
import Assistant from "../src/assistant";
const pages = [
  "Ringkasan",
  "Transaksi",
  "Terai AI",
  "Pocket",
  "Anggaran",
  "Target",
  "Simulasi",
  "Laporan",
  "Pengaturan",
  "Beranda",
  "Fitur",
  "Harga",
  "Masuk",
  "Daftar",
  "Mulai",
  "Catat manual",
];
const icons = [
  LayoutDashboard,
  ArrowLeftRight,
  Sparkles,
  Wallet,
  Layers,
  Target,
  SlidersHorizontal,
  ChartPie,
  Settings,
];
const paths = [
  "ringkasan",
  "transaksi",
  "ai",
  "pocket",
  "anggaran",
  "target",
  "simulasi",
  "laporan",
  "pengaturan",
  "beranda",
  "fitur",
  "harga",
  "masuk",
  "daftar",
  "mulai",
  "manual",
];
const modes = [
  "Normal",
  "Memuat",
  "Kosong",
  "Error",
  "Offline",
  "Kuota AI habis",
];
function go(i: number) {
  location.hash = paths[i];
}
export default function Page() {
  const [page, show] = useState(0),
    [mini, collapse] = useState(false),
    [mask, hide] = useState(false),
    [mode, status] = useState("Normal");
  const [rows, set] = useState(initial),
    [opening, update] = useState<Record<string, number>>(seed.opening),
    [next, date] = useState(seed.incomeDate),
    [buy, price] = useState(250000),
    [goal, target] = useState({
      name: "Laptop baru",
      amount: seed.goal,
      reserve: seed.reserve,
      end: "2027-06-01",
    }),
    [limits, budget] = useState<Record<string, number>>({
      Makanan: 500000,
      Transportasi: 250000,
      Belanja: 300000,
    }),
    [filter, search] = useState(""),
    [cat, choose] = useState("Semua"),
    [notice, tell] = useState(""),
    [complete, check] = useState(true);
  const motion = useMotionPreference();
  useCardLight(page);
  useScrollMotion(page, mode, motion.enabled);
  useEffect(() => {
    function route() {
      const i = paths.indexOf(location.hash.slice(1));
      show(i < 0 ? 0 : i);
      window.scrollTo(0, 0);
    }
    route();
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, []);
  const empty = mode === "Kosong",
    wallets = empty ? {} : opening,
    history = empty ? [] : rows;
  const s = summarize(history, wallets, empty ? 0 : goal.reserve, next);
  const money = (n: number | null) =>
    mask
      ? "••••••"
      : n === null
        ? "Belum tersedia"
        : "Rp" + n.toLocaleString("id-ID");
  function nav(i: number, label = pages[i]) {
    const Icon = icons[i];
    return (
      <a
        key={i}
        title={label}
        aria-label={label}
        aria-current={i === page ? "page" : undefined}
        href={"#" + paths[i]}
      >
        {Icon && <Icon />}
        <span>{label}</span>
      </a>
    );
  }
  const logo = (
    <a href="#beranda" className="logo">
      <strong>TERAI</strong> Pocket
    </a>
  );
  const demo = <small className="badge">Demo · Data sintetis</small>;
  const toggle = (
    <button
      aria-label={mask ? "Tampilkan saldo" : "Sembunyikan saldo"}
      onClick={() => hide(!mask)}
    >
      {mask ? <EyeOff /> : <Eye />}
    </button>
  );
  const sim = (
    <section className="card stack">
      <h2>Bagaimana kalau beli hari ini?</h2>
      <label>
        Harga (Rp)
        <input
          type="number"
          min={1}
          max={1e12}
          value={buy || ""}
          onChange={(e) => price(+e.target.value)}
        />
      </label>
      <div>
        <input
          className="priceRange"
          aria-label="Geser harga"
          type="range"
          min={10000}
          max={1000000}
          step={10000}
          value={Math.max(10000, Math.min(1000000, buy))}
          onChange={(e) => price(+e.target.value)}
        />
        <div className="presets">
          {[100000, 250000, 500000].map((n) => (
            <button key={n} aria-pressed={buy === n} onClick={() => price(n)}>
              {n / 1000} rb
            </button>
          ))}
        </div>
      </div>
      {valid(buy) && s.days > 0 ? (
        <>
          <h3 className="simulationResult" aria-live="polite">
            {money(s.daily())} → {money(s.daily(buy))} / hari
          </h3>
          {buy > s.free && <p role="alert">Defisit {money(buy - s.free)}</p>}
        </>
      ) : (
        <p>Periksa nominal dan tanggal pemasukan.</p>
      )}
      <p>
        Estimasi dari seluruh pocket selama {s.days > 0 ? s.days : "—"} hari.
        Saldo tidak berubah.
      </p>
    </section>
  );
  const daily = (
    <section className="card daily">
      <h2>
        <CalendarClock /> Batas belanja harian
      </h2>
      <h3>
        {money(s.daily())}
        <small> / hari</small>
      </h3>
      <p>
        {s.days > 0
          ? s.days + " hari menuju pemasukan berikutnya"
          : "Atur tanggal pemasukan di Pengaturan"}
      </p>
      <details>
        <summary>Rincian perhitungan</summary>Saldo {money(s.total)} − kos{" "}
        {money(s.rent)} − target {money(goal.reserve)} − cadangan{" "}
        {money(seed.buffer)} = {money(s.free)}. Dibagi jumlah hari hingga {next}
        . Estimasi berdasarkan catatan demo.
      </details>
      {s.free < 0 && <p role="alert">Defisit {money(-s.free)}</p>}
      <a href="#simulasi">
        Coba simulasi <ArrowRight />
      </a>
    </section>
  );
  if (page >= 9 && page < 15)
    return (
      <main className="public" data-motion={motion.enabled ? "on" : "off"}>
        <header>
          {logo}
          {demo}
          <div className="actions">{[10, 11, 12, 13].map((i) => nav(i))}</div>
        </header>
        <div key={page} className="grid2 featureView">
          {page < 12 ? (
            <>
              <section className="hero stack">
                <Landscape />
                <b>Your money, understood.</b>
                <h1>
                  {
                    [
                      "Uangmu cukup sampai kapan?",
                      "Dari cerita jadi catatan",
                      "Pilih sesuai kebutuhan",
                    ][page - 9]
                  }
                </h1>
                {page === 11 ? (
                  <p>
                    Basic gratis · Plus Rp19.000/bulan · Pro Rp39.000/bulan.
                    Usulan harga, tanpa pembayaran.
                  </p>
                ) : (
                  <p>
                    Catat pengeluaran lewat percakapan, periksa draf, lalu lihat
                    dampaknya pada anggaran harianmu.
                  </p>
                )}
                <a className="primary" href="#ringkasan">
                  Buka demo <ArrowRight />
                </a>
              </section>
              {sim}
              {page !== 11 && !empty && (
                <section className="tour" aria-label="Jelajahi demo">
                  <div className="tourIntro">
                    <small>DEMO INTERAKTIF · DESEMBER 2026</small>
                    <h2>Ke mana uangmu pergi?</h2>
                    <p>
                      Pilih kategori untuk melihat transaksi yang membentuk
                      total pengeluaranmu.
                    </p>
                  </div>
                  <div className="card">
                    <h2>
                      <ChartPie /> Pengeluaran bulan ini
                    </h2>
                    <Breakdown
                      groups={s.groups}
                      money={money}
                      inspect={(category) => {
                        choose(category);
                        search("");
                        go(1);
                      }}
                    />
                  </div>
                  <div className="tourSteps stack">
                    <article className="card stack">
                      <h2>
                        <Sparkles /> Ceritakan belanjamu
                      </h2>
                      <p className="quote">
                        “Tadi beli makan 25 ribu dan bensin 30 ribu pakai
                        tunai.”
                      </p>
                      <p>
                        Pilih Contoh transaksi di Terai AI. Periksa kedua draf,
                        lalu konfirmasi jika sudah sesuai.
                      </p>
                      <a href="#ai">
                        Coba Terai AI <ArrowRight />
                      </a>
                    </article>
                    <article className="card stack">
                      <h2>
                        <Target /> Pantau target
                      </h2>
                      <Meter
                        name={goal.name}
                        used={goal.reserve}
                        max={goal.amount}
                        money={money}
                      />
                      <a href="#target">
                        Atur dana target <ArrowRight />
                      </a>
                    </article>
                  </div>
                </section>
              )}
            </>
          ) : (
            <section className="card stack">
              <h1>{pages[page]}</h1>
              <p>Profil simulasi Rely · 18+ · Tanpa akun atau kata sandi.</p>
              {page === 14 ? (
                <>
                  <label>
                    Pemasukan berikutnya
                    <input
                      type="date"
                      value={next}
                      onChange={(e) => date(e.target.value)}
                    />
                  </label>
                  <p>Mulai dengan Tunai, BCA dan DANA virtual.</p>
                  {nav(3, "Atur pocket")}
                  {nav(0, "Mulai demo")}
                </>
              ) : (
                <>
                  {nav(
                    14,
                    page === 12 ? "Masuk sebagai Rely" : "Buat profil demo",
                  )}
                  {nav(page === 12 ? 13 : 12)}
                </>
              )}
            </section>
          )}
        </div>
        <p>
          Privasi · Data contoh hanya di memori tab ini. Muat ulang untuk
          mengatur ulang. Jangan masukkan data asli.
        </p>
      </main>
    );
  const list = history.filter(
    (r) =>
      (cat === "Semua" || cat === r.cat) &&
      (r.name + " " + r.wallet).toLowerCase().includes(filter.toLowerCase()),
  );
  const activity = (
    <section className="card">
      <div className="between">
        <h2>{page === 0 ? "Transaksi terbaru" : "Riwayat transaksi"}</h2>
        {page === 0 && (
          <a href="#transaksi">
            Lihat semua <ArrowRight />
          </a>
        )}
      </div>
      {page === 1 && (
        <div className="fields">
          <label>
            Cari transaksi
            <input
              type="search"
              placeholder="Nama atau pocket"
              value={filter}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <Select
            label="Kategori"
            list={["Semua", ...cats]}
            value={cat}
            set={choose}
          />
        </div>
      )}
      {(page === 0 ? history.slice(0, 5) : list).map((r, i) => (
        <Activity key={i} row={r} money={money} />
      ))}
      {page === 1 && !list.length && <p>Tidak ada transaksi yang cocok.</p>}
    </section>
  );
  const chart = (
    <section className="card">
      <h2>Pengeluaran per kategori</h2>
      <Breakdown
        inspect={(name) => {
          choose(name);
          search("");
          go(1);
          window.scrollTo(0, 0);
        }}
        groups={s.groups}
        money={money}
      />
    </section>
  );
  const meters = (
    <section className="card stack">
      <h2>Anggaran Desember</h2>
      {Object.entries(limits).map(([name, max]) => (
        <Meter
          key={name}
          name={name}
          max={max}
          used={s.groups[name] || 0}
          money={money}
        />
      ))}
    </section>
  );
  const flows = (
    <div className="flows">
      {["Pemasukan", "Pengeluaran"].map((v, i) => (
        <div key={v}>
          <i>{i ? <ArrowUpRight /> : <ArrowDownLeft />}</i>
          <div>
            {v}
            <b>{money(i ? s.expense : s.income)}</b>
          </div>
        </div>
      ))}
    </div>
  );
  const runway = (
    <section className="card stack">
      <h2>Estimasi daya tahan saldo</h2>
      <h3>
        {complete && s.runway !== null && !mask ? s.runway + " hari" : "—"}
      </h3>
      <p>
        Saldo bruto dibagi rata-rata seluruh pengeluaran 11–24 Desember, tanpa
        proyeksi pemasukan atau pengurangan cadangan.
      </p>
      <label>
        <input
          type="checkbox"
          checked={complete}
          onChange={(e) => check(e.target.checked)}
        />{" "}
        Catatan 14 hari lengkap
      </label>
    </section>
  );
  const modeSelect = (
    <Select label="Kondisi demo" list={modes} value={mode} set={status} />
  );
  return (
    <div
      data-motion={motion.enabled ? "on" : "off"}
      className={mini ? "shell mini" : "shell"}
    >
      <aside>
        {logo}
        <small>MENU UTAMA</small>
        {[0, 1, 2, 3].map((i) => nav(i))}
        <small>PERENCANAAN</small>
        {[4, 5, 6, 7].map((i) => nav(i))}
        <div className="mt-auto">
          {nav(8)}
          {nav(9, "Tentang Terai")}
        </div>
      </aside>
      <nav>
        {[0, 1, 2, 3, 4].map((i) =>
          nav(i, ["Home", "Riwayat", "Terai AI", "Pocket", "Rencana"][i]),
        )}
      </nav>
      <main>
        <header>
          <button
            className="fold"
            aria-label="Ubah sidebar"
            onClick={() => collapse(!mini)}
          >
            <PanelLeft />
          </button>
          <span className="period">
            <CalendarDays />
            25 Des 2026 · WIB
          </span>
          {demo}
          <a
            href="#pengaturan"
            aria-label="RA · Profil dan pengaturan"
            className="avatar"
          >
            RA
          </a>
        </header>
        <div key={page} className="content stack featureView">
          <div className="between">
            <div>
              <h1>{page === 0 ? "Halo, Rely" : pages[page]}</h1>
              {page === 0 && <p>Ini ringkasan keuanganmu bulan Desember.</p>}
            </div>
            {page < 2 && (
              <div className="actions">
                <a href="#ai">
                  <Sparkles />
                  Terai AI
                </a>
                <a className="primary" href="#manual">
                  <Plus />
                  Catat transaksi
                </a>
              </div>
            )}
          </div>
          {page >= 4 && page <= 7 && (
            <div className="links">{[4, 5, 6, 7].map((i) => nav(i))}</div>
          )}
          {notice && (
            <div role="status">
              {notice}
              <button onClick={() => tell("")}>Tutup</button>
            </div>
          )}
          {mode !== "Normal" && (
            <div role="status">
              {mode}{" "}
              {mode === "Offline"
                ? "· Hanya baca. Draf tetap tersedia."
                : mode === "Kuota AI habis"
                  ? "· Parser lokal dan manual tersedia."
                  : ""}
              <button onClick={() => status("Normal")}>Pulihkan</button>
            </div>
          )}
          {page === 8 ? (
            <section className="card stack">
              <h2>Rely · Profil demo</h2>
              {modeSelect}
              <Select
                label="Animasi dan paralaks"
                list={motionOptions}
                value={motion.choice}
                set={motion.change}
              />
              <p role="status">
                Animasi {motion.enabled ? "aktif" : "nonaktif"}
                {motion.choice === "Ikuti perangkat"
                  ? " mengikuti pengaturan perangkat"
                  : ""}
                . Pilihan ini hanya berlaku untuk Terai Pocket.
              </p>
              <label>
                Tanggal pemasukan berikutnya
                <input
                  type="date"
                  value={next}
                  onChange={(e) => date(e.target.value)}
                />
              </label>
              <p>
                Tanpa sinkronisasi, penyedia AI, atau penyimpanan permanen.
                Gunakan data sintetis saja.
              </p>
              <div className="actions">
                {toggle}Saldo {money(s.total)}
              </div>
              {nav(9, "Beranda publik")}
              <button
                onClick={() => {
                  if (confirm("Hapus perubahan demo?")) location.reload();
                }}
              >
                Atur ulang demo
              </button>
            </section>
          ) : empty ? (
            <section className="card">
              Belum ada pocket atau transaksi.{" "}
              <button
                onClick={() => {
                  status("Normal");
                  go(3);
                }}
              >
                Muat pocket contoh
              </button>
            </section>
          ) : mode === "Memuat" ? (
            <section className="card animate-pulse">Memuat ringkasan…</section>
          ) : mode === "Error" ? (
            <section className="card" role="alert">
              Data gagal dimuat.{" "}
              <button onClick={() => status("Normal")}>Coba lagi</button>
            </section>
          ) : (
            <div className="grid2">
              {page === 0 && (
                <>
                  <section className="hero">
                    <Landscape />
                    <div className="actions">Total saldo {toggle}</div>
                    <h2>{money(s.total)}</h2>
                    <a href="#pocket">
                      {Object.keys(wallets).length} pocket <Open />
                    </a>
                    {flows}
                  </section>
                  {daily}
                  {activity}
                  {chart}
                  {meters}
                  {runway}
                </>
              )}
              {page === 1 && (
                <>
                  {activity}
                  {chart}
                </>
              )}
              {(page === 2 || page === 15) && (
                <>
                  <Assistant
                    context={{
                      rows: history,
                      balances: s.balances,
                      total: s.total,
                      daily: s.daily(),
                      money,
                    }}
                    masked={mask}
                    summary={
                      <div className="stack">
                        <b>1–25 Des 2026 · {money(s.expense)}</b>
                        {chart}
                        {nav(7, "Lihat laporan")}
                      </div>
                    }
                    key={page}
                    mode={mode}
                    manual={page === 15}
                    wallets={Object.keys(wallets)}
                    save={(batch) => {
                      set(
                        [...batch, ...rows].sort((a, b) =>
                          b.date.localeCompare(a.date),
                        ),
                      );
                      search("");
                      choose("Semua");
                      if (page === 15) {
                        tell(batch.length + " transaksi demo tersimpan");
                        go(1);
                      }
                    }}
                  />
                  {daily}
                </>
              )}
              {page === 3 && (
                <>
                  <section className="card stack">
                    {Object.entries(s.balances).map(([k, v]) => (
                      <div className="between" key={k}>
                        <h2>
                          <Wallet />
                          {k}
                        </h2>
                        {money(v)}
                      </div>
                    ))}
                    {nav(15, "Catat atau transfer antar-pocket")}
                  </section>
                  <form
                    className="card stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = new FormData(e.currentTarget),
                        k = String(f.get("name")).trim();
                      if (!k || k in opening)
                        return tell("Gunakan nama pocket baru");
                      update({ ...opening, [k]: Number(f.get("amount")) });
                      e.currentTarget.reset();
                    }}
                  >
                    <h2>Pocket virtual baru</h2>
                    <label>
                      Nama
                      <input name="name" required maxLength={30} />
                    </label>
                    <label>
                      Saldo awal
                      <input
                        name="amount"
                        type="number"
                        required
                        min={0}
                        max={1e12}
                      />
                    </label>
                    <button disabled={mode === "Offline"} className="primary">
                      Tambah pocket
                    </button>
                  </form>
                </>
              )}
              {page === 4 && (
                <>
                  {meters}
                  <form
                    className="card stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = new FormData(e.currentTarget);
                      budget({
                        ...limits,
                        [String(f.get("cat"))]: Number(f.get("limit")),
                      });
                    }}
                  >
                    <h2>Atur batas bulanan</h2>
                    <label>
                      Kategori
                      <select name="cat">
                        {cats.slice(0, 6).map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Batas (Rp)
                      <input
                        name="limit"
                        type="number"
                        min={1}
                        max={1e12}
                        required
                      />
                    </label>
                    <button disabled={mode === "Offline"} className="primary">
                      Simpan anggaran
                    </button>
                    {nav(5)}
                    {nav(6)}
                  </form>
                </>
              )}
              {page === 5 && (
                <>
                  <form
                    className="card stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = new FormData(e.currentTarget);
                      target({
                        name: String(f.get("name")),
                        amount: Number(f.get("amount")),
                        reserve: Number(f.get("reserve")),
                        end: String(f.get("end")),
                      });
                      tell("Target diperbarui");
                    }}
                  >
                    <Meter
                      name={goal.name + " · " + goal.end}
                      used={goal.reserve}
                      max={goal.amount}
                      money={money}
                    />
                    <label>
                      Nama target
                      <input required name="name" defaultValue={goal.name} />
                    </label>
                    <label>
                      Target (Rp)
                      <input
                        required
                        type="number"
                        name="amount"
                        min={1}
                        max={1e12}
                        defaultValue={goal.amount}
                      />
                    </label>
                    <label>
                      Dana disisihkan
                      <input
                        required
                        type="number"
                        name="reserve"
                        min={0}
                        max={Math.max(0, s.total)}
                        defaultValue={goal.reserve}
                      />
                    </label>
                    <label>
                      Tenggat
                      <input
                        required
                        type="date"
                        min="2026-12-26"
                        name="end"
                        defaultValue={goal.end}
                      />
                    </label>
                    <button disabled={mode === "Offline"} className="primary">
                      Simpan target
                    </button>
                  </form>
                  {daily}
                </>
              )}
              {page === 6 && (
                <>
                  {sim}
                  {daily}
                </>
              )}
              {page === 7 && (
                <>
                  <section className="card stack">
                    <h2>Arus kas · 1–25 Des 2026</h2>
                    <h3>{money(s.income - s.expense)}</h3>
                    {flows}
                    {nav(1, "Telusuri transaksi")}
                  </section>
                  {chart}
                  {runway}
                  {meters}
                </>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

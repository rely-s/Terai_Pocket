import { respond, type Context } from "./conversation";
import { useEffect, useRef } from "react";
import { useDictation } from "./dictation";
import { Send } from "lucide-react";
import { Button } from "./button";
import { useState } from "react";
import { Sparkles, Plus, Trash2 } from "lucide-react";
import { Select } from "./ui";
import { seed, example, cats, blank, Row } from "./mock";
export default function Assistant({
  summary,
  context,
  masked,
  wallets,
  save,
  mode,
  manual,
}: {
  context: Context;
  masked: boolean;
  summary: React.ReactNode;
  wallets: string[];
  save: (r: Row[]) => void;
  mode: string;
  manual: boolean;
}) {
  const fresh = { ...blank, wallet: wallets[0] || "" };
  const [pending, remember] = useState("");
  const [insight, reveal] = useState(false);
  const [rows, set] = useState<Row[]>(manual ? [fresh] : []),
    [msg, type] = useState(""),
    [error, warn] = useState("");
  const [turns, record] = useState<{ text: string; mine: boolean }[]>([]);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const voice = useDictation((text) => {
    type((prev) => (prev + " " + text).trim());
    input.current?.focus();
  });
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, rows.length]);
  function reply(text: string) {
    record((old) => [...old, { mine: false, text }]);
  }
  function send(message: string) {
    const text = message.trim();
    if (!text || voice.busy) return;
    record((old) => [...old, { text, mine: true }]);
    warn("");
    type("");
    reveal(false);
    const answer = respond(text, pending, context);
    remember(answer.pending ?? "");
    reveal(Boolean(answer.summary));
    set(answer.drafts ?? []);
    reply(answer.text);
  }
  return (
    <form
      className="card stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (rows.length) {
          if (mode === "Offline" || mode === "Error") {
            warn("Gagal menyimpan. Pulihkan koneksi lalu coba lagi.");
            return;
          }
          save(rows);
          if (!manual) {
            set([]);
            warn("");
            reply(rows.length + " transaksi demo tersimpan. Mau catat lagi?");
          }
          return;
        }
        send(msg);
      }}
    >
      {!manual && (
        <>
          <div className="between">
            <h2>
              <Sparkles /> Terai AI
            </h2>
            <small>Demo lokal · Data sintetis</small>
          </div>
          <div
            className="conversation"
            role="log"
            aria-label="Percakapan Terai"
            ref={log}
          >
            <p>
              Halo, Rely! Mau cek saldo, lihat pengeluaran, atau catat
              transaksi?
            </p>
            {masked && turns.length > 0 ? (
              <p>Riwayat disembunyikan selama saldo disamarkan.</p>
            ) : (
              turns.map((turn, i) => (
                <p key={i} className={turn.mine ? "mine" : ""}>
                  <span className="sr-only">
                    {turn.mine ? "Kamu" : "Terai"} ·{" "}
                  </span>
                  {turn.text}
                </p>
              ))
            )}
          </div>
          {insight && summary}
        </>
      )}
      {!rows.length ? (
        <>
          <div className="suggestions">
            {[
              ["Cek saldo", "Berapa saldo saya?"],
              ["Pengeluaran", "Berapa pengeluaran bulan ini?"],
              ["Contoh transaksi", example],
            ].map(([label, text]) => (
              <button
                key={label}
                type="button"
                disabled={voice.busy}
                onClick={() => send(text)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="composer">
            <textarea
              ref={input}
              aria-label="Pesan untuk Terai"
              placeholder="Tulis pesan, mis. makan 25 ribu tunai"
              value={msg}
              readOnly={voice.busy}
              onChange={(e) => type(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  send(msg);
                }
              }}
            />
            <div className="between">
              <div className="actions">{voice.controls}</div>
              <Button disabled={!msg.trim() || voice.busy}>
                <Send /> Kirim
              </Button>
            </div>
          </div>
          {voice.status}
        </>
      ) : (
        rows.map((r, i) => {
          function change(p: Partial<Row>) {
            set(rows.map((v, j) => (j === i ? { ...v, ...p } : v)));
          }
          return (
            <fieldset className="fields" key={i}>
              <legend>Transaksi {i + 1}</legend>
              <label>
                Nama
                <input
                  required
                  pattern=".*\S.*"
                  value={r.name}
                  onChange={(e) => change({ name: e.target.value })}
                />
              </label>
              <label>
                Nominal (Rp)
                <input
                  required
                  type="number"
                  min={1}
                  max={1e12}
                  value={r.amount || ""}
                  onChange={(e) => change({ amount: +e.target.value })}
                />
              </label>
              <Select
                label="Jenis"
                list={["Pengeluaran", "Pendapatan", "Transfer"]}
                value={cats.indexOf(r.cat) < 6 ? "Pengeluaran" : r.cat}
                set={(cat) =>
                  change({
                    cat: cat === "Pengeluaran" ? "Lainnya" : cat,
                    to: "",
                  })
                }
              />
              {cats.indexOf(r.cat) < 6 && (
                <Select
                  label="Kategori"
                  list={cats.slice(0, 6)}
                  value={r.cat}
                  set={(cat) => change({ cat })}
                />
              )}
              <Select
                label="Pocket"
                list={wallets}
                value={r.wallet}
                set={(wallet) => change({ wallet, to: "" })}
              />
              {r.cat === "Transfer" && (
                <Select
                  label="Tujuan"
                  list={wallets.filter((w) => w !== r.wallet)}
                  value={r.to}
                  set={(to) => change({ to })}
                />
              )}
              <label>
                Tanggal
                <input
                  type="date"
                  required
                  min="2026-12-01"
                  max={seed.today}
                  value={r.date}
                  onChange={(e) => change({ date: e.target.value })}
                />
              </label>
              <Button
                variant="ghost"
                type="button"
                onClick={() => set(rows.filter((_, j) => i !== j))}
              >
                <Trash2 /> Hapus draf
              </Button>
            </fieldset>
          );
        })
      )}
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <Button
          variant="ghost"
          disabled={voice.busy}
          type="button"
          onClick={() => {
            warn("");
            if (!rows.length) reply("Isi detail transaksi untuk ditinjau.");
            remember("");
            set([...rows, fresh]);
          }}
        >
          <Plus />
          Catat manual
        </Button>
        {!!rows.length && (
          <>
            <Button
              variant="ghost"
              type="button"
              onClick={() => {
                set([]);
                reply("Draf dibatalkan. Saldo tidak berubah.");
                warn("");
              }}
            >
              Batal
            </Button>
            <Button>Konfirmasi & simpan</Button>
          </>
        )}
      </div>
    </form>
  );
}

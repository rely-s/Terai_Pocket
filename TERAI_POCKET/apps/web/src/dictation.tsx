import { useState, useRef, useEffect } from "react";
import { Mic, Square, X } from "lucide-react";

type LocalSpeech = {
  processLocally: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: (e: {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
  }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
};
type SpeechAPI = {
  new (): LocalSpeech;
  available?: (options: {
    langs: string[];
    processLocally: true;
  }) => Promise<string>;
  install?: (options: {
    langs: string[];
    processLocally: true;
  }) => Promise<boolean>;
};
const options = { langs: ["id-ID"], processLocally: true as const };
export function useDictation(append: (text: string) => void) {
  const session = useRef<LocalSpeech | null>(null);
  const [busy, busySet] = useState(false),
    [status, say] = useState(""),
    [download, offer] = useState(false);
  useEffect(
    () => () => {
      const old = session.current;
      session.current = null;
      old?.abort();
    },
    [],
  );
  function cancel() {
    const old = session.current;
    session.current = null;
    old?.abort();
    busySet(false);
    say("Dikte dibatalkan.");
  }
  async function listen() {
    if (session.current) {
      session.current.stop();
      return;
    }
    const w = window as Window & {
      SpeechRecognition?: SpeechAPI;
      webkitSpeechRecognition?: SpeechAPI;
    };
    const API = w.SpeechRecognition || w.webkitSpeechRecognition;
    const unavailable =
      "Dikte lokal Bahasa Indonesia belum tersedia di browser ini. Ketik pesan atau gunakan perangkat yang mendukungnya.";
    if (!API?.available || !window.isSecureContext) {
      say(unavailable);
      return;
    }
    try {
      const speech = new API();
      if (!("processLocally" in speech)) {
        say(unavailable);
        return;
      }
      speech.processLocally = true;
      speech.lang = "id-ID";
      if (download && API.install) {
        offer(false);
        say("Mengunduh paket Bahasa Indonesia…");
        if (!(await API.install(options))) {
          say(unavailable);
          return;
        }
        say("Coba ketuk mikrofon untuk memulai dikte.");
        return;
      }
      session.current = speech;
      busySet(true);
      say("Memeriksa dukungan bahasa…");
      const state = await API.available(options);
      if (session.current !== speech) return;
      if (state !== "available") {
        session.current = null;
        busySet(false);
        if (state === "downloadable" && API.install) {
          offer(true);
          say("Paket bahasa diperlukan untuk dikte lokal.");
        } else say(unavailable);
        return;
      }
      const finish = (message: string) => {
        if (session.current !== speech) return;
        session.current = null;
        busySet(false);
        say(message);
      };
      speech.onresult = (e) => {
        if (session.current !== speech) return;
        const transcript = Array.from(e.results, (r) => r[0].transcript)
          .join(" ")
          .trim();
        if (transcript) append(transcript);
        finish(
          transcript
            ? "Periksa transkrip sebelum mengirim."
            : "Suara belum terbaca. Coba lagi.",
        );
      };
      speech.onerror = (e) =>
        finish(
          e.error === "not-allowed"
            ? "Izin mikrofon ditolak. Periksa izin browser atau ketik pesan."
            : "Dikte tidak berhasil. Coba lagi atau ketik pesan.",
        );
      speech.onend = () => finish("Suara belum terbaca. Coba lagi.");
      speech.start();
      say("Mendengarkan… Ketuk berhenti jika selesai.");
    } catch {
      session.current = null;
      busySet(false);
      say(unavailable);
    }
  }
  const controls = (
    <>
      <button
        type="button"
        title={busy ? "Berhenti" : "Dikte Bahasa Indonesia"}
        aria-label={busy ? "Berhenti" : "Dikte Bahasa Indonesia"}
        onClick={listen}
      >
        {busy ? <Square /> : <Mic />}
      </button>
      {busy && (
        <button type="button" aria-label="Batalkan dikte" onClick={cancel}>
          <X />
        </button>
      )}
    </>
  );
  return {
    busy,
    controls,
    status: (
      <small role="status">
        {status || "Dikte di perangkat · Periksa pesan sebelum mengirim."}
        {download && (
          <button type="button" onClick={listen}>
            Unduh paket bahasa
          </button>
        )}
      </small>
    ),
  };
}

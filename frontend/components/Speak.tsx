"use client";
import { API, getToken } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useCallback, useEffect, useRef, useState } from "react";

type Status = "idle" | "loading" | "playing" | "paused" | "error";
let stopActive: (() => void) | null = null;
const audioCache = new Map<string, string>();

function chunks(text: string, max: number): string[] {
  const out: string[] = []; let cur = "";
  for (const p of text.split(/(?<=[।.!?])\s+/)) {
    if (cur && (cur + " " + p).length > max) { out.push(cur); cur = p; } else cur = cur ? cur + " " + p : p;
  }
  if (cur) out.push(cur);
  return out.flatMap((c) => (c.length > max ? c.match(new RegExp(`.{1,${max}}`, "g")) ?? [] : [c]));
}

export default function Speak({ text }: { text: string }) {
  const { lang, t } = useI18n();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [vi, setVi] = useState(0);
  const [rate, setRate] = useState(0.9);
  const [status, setStatus] = useState<Status>("idle");
  const [err, setErr] = useState("");
  const run = useRef(0), mode = useRef<"browser" | "server">("browser"), rateRef = useRef(0.9);
  const audio = useRef<HTMLAudioElement | null>(null), ctl = useRef<AbortController | null>(null);
  const hasTts = typeof window !== "undefined" && "speechSynthesis" in window;

  const halt = useCallback(() => {
    run.current++; ctl.current?.abort();
    if (typeof window !== "undefined" && "speechSynthesis" in window) speechSynthesis.cancel();
    if (audio.current) { audio.current.pause(); audio.current.removeAttribute("src"); }
    setStatus("idle");
  }, []);

  useEffect(() => {
    if (!hasTts) return;
    const load = () => {
      const l = speechSynthesis.getVoices();
      // বাংলা ভয়েস ফিল্টার করার চেষ্টা করবে, না পেলে ব্রাউজারের সব ভয়েস লোড করবে
      const filtered = l.filter((v) => v.lang.toLowerCase().startsWith(lang));
      const finalVoices = filtered.length > 0 ? filtered : l; 

      finalVoices.sort((a, b) => Number(/bd|bn/i.test(b.lang)) - Number(/bd|bn/i.test(a.lang)));
      setVoices(finalVoices);
      setVi(0);
    };
    load();
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = load;
    }
  }, [lang, hasTts]);
  
  useEffect(() => { halt(); setErr(""); }, [lang, halt]);
  useEffect(() => () => { halt(); }, [halt]);
  useEffect(() => { rateRef.current = rate; if (audio.current) audio.current.playbackRate = rate; }, [rate]);

  const fetchAudio = async (txt: string, signal: AbortSignal) => {
    const key = lang + "|" + txt, hit = audioCache.get(key);
    if (hit) return hit;
    const r = await fetch(`${API}/tts`, { method: "POST", signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }, body: JSON.stringify({ text: txt, lang }) });
    if (!r.ok) throw new Error("tts " + r.status);
    const url = URL.createObjectURL(await r.blob()); audioCache.set(key, url); return url;
  };

  const playServer = async (id: number) => {
    mode.current = "server"; setStatus("loading"); ctl.current = new AbortController();
    try {
      for (const part of chunks(text, 3500)) {
        const url = await fetchAudio(part, ctl.current.signal);
        if (id !== run.current) return;
        const a = (audio.current ??= new Audio());
        a.src = url; a.playbackRate = rateRef.current; setStatus("playing");
        await new Promise<void>((ok, bad) => { a.onended = () => ok(); a.onerror = () => bad(new Error("audio")); a.play().catch(bad); });
        if (id !== run.current) return;
      }
      setStatus("idle");
    } catch { if (id === run.current) { setStatus("error"); setErr("আপনার ব্রাউজারে বাংলা ভয়েস কাজ করছে না। দয়া করে Google Chrome বা Microsoft Edge ব্যবহার করুন।"); } }
  };

  const playBrowser = (id: number) => {
    mode.current = "browser"; setStatus("playing");
    const parts = chunks(text, 180); let i = 0;
    const next = () => {
      if (id !== run.current) return;
      if (i >= parts.length) return setStatus("idle");
      const u = new SpeechSynthesisUtterance(parts[i++]);
      
      if (voices.length > 0) {
          u.voice = voices[vi];
      }
      u.lang = voices[vi]?.lang ?? (lang === "bn" ? "bn-BD" : "en-US"); 
      u.rate = rateRef.current;
      
      u.onend = next;
      u.onerror = (e) => { 
          if (id === run.current && e.error !== "interrupted" && e.error !== "canceled") { 
              speechSynthesis.cancel(); 
              // সার্ভারে ফলব্যাক করার আগে ব্রাউজারে আরেকবার চেষ্টা করবে
              setStatus("error");
              setErr("ভয়েস লোড হতে সমস্যা হচ্ছে। দয়া করে পেজটি রিলোড দিয়ে আবার 'শুনুন' বাটনে ক্লিক করুন।");
          } 
      };
      speechSynthesis.speak(u);
    };
    next();
  };

  const play = () => {
    stopActive?.(); stopActive = halt; setErr("");
    const id = ++run.current;
    
    // সব সময় ব্রাউজারের ভয়েসকেই আগে প্রাধিকার দেওয়া হবে
    if (hasTts) {
        playBrowser(id);
    } else {
        playServer(id);
    }
  };
  
  const pause = () => { mode.current === "browser" ? speechSynthesis.pause() : audio.current?.pause(); setStatus("paused"); };
  const resume = () => { mode.current === "browser" ? speechSynthesis.resume() : audio.current?.play(); setStatus("playing"); };

  return (
    <div className={`mt-3 rounded-xl p-3 ${status === "playing" || status === "loading" ? "bg-green-100 ring-2 ring-green-600" : "bg-green-50"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn !py-2" onClick={play} disabled={!text || status === "loading" || status === "playing"}>{status === "loading" ? t("ttsLoading") : t("listen")}</button>
        <button className="btn-light" disabled={status !== "playing"} onClick={pause}>{t("pause")}</button>
        <button className="btn-light" disabled={status !== "paused"} onClick={resume}>{t("resume")}</button>
        <button className="btn-light" disabled={status === "idle" || status === "error"} onClick={halt}>{t("stop")}</button>
        <label className="ml-auto flex items-center gap-2 text-sm">{t("speed")}
          <input type="range" min={0.5} max={1.5} step={0.1} value={rate} onChange={(e) => setRate(+e.target.value)} /></label>
      </div>
      {hasTts && voices.length > 0 && (
        <label className="mt-2 block text-sm">{t("voice")}:{" "}
          <select className="rounded border px-2 py-1" value={vi} onChange={(e) => setVi(+e.target.value)}>
            {voices.map((v, i) => <option key={v.name} value={i}>{v.name}</option>)}</select></label>)}
      {err && <p className="mt-2 text-sm text-red-800" role="alert">{err}</p>}
    </div>
  );
}
"use client";
import { api, errText, getToken } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const OK = ["image/jpeg", "image/png", "image/webp"];

export default function Detect() {
  const { t, lang } = useI18n(); 
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null); 
  const [url, setUrl] = useState(""); 
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false); 
  const [drag, setDrag] = useState(false);
  
  useEffect(() => { 
    if (!getToken()) router.replace("/login"); 
  }, [router]);
  
  const pick = (f?: File) => {
    setErr(""); 
    if (!f) return;
    if (!OK.includes(f.type)) return setErr(lang === "bn" ? "শুধু JPG, PNG বা WebP ছবি দিন।" : "Only JPG, PNG or WebP images.");
    if (f.size > 5 * 1024 * 1024) return setErr(lang === "bn" ? "ছবি ৫ MB এর কম হতে হবে।" : "Image must be under 5 MB.");
    setFile(f); 
    setUrl(URL.createObjectURL(f));
  };
  
  const clear = () => { setFile(null); setUrl(""); };
  
  const submit = async () => {
    if (!file) return; 
    setBusy(true); 
    setErr("");
    try { 
      const fd = new FormData(); 
      fd.append("file", file); 
      const r = await api("/predictions", { method: "POST", body: fd }); 
      router.push(`/result/${r.id}`); 
    } catch (e: any) { 
      if (e?.status === 401) router.replace("/login"); 
      setErr(errText(e, lang)); 
      setBusy(false); 
    }
  };

  return (
    <div 
      className="flex-1 flex items-center justify-center relative rounded-2xl overflow-hidden min-h-[75vh]"
      style={{
        backgroundImage: "url('/login-bg.jpg')", // লগইন পেজের একই ব্যাকগ্রাউন্ড ছবি
        backgroundSize: "cover",
        backgroundPosition: "center"
      }}
    >
      {/* ব্যাকগ্রাউন্ডের উপর হালকা কালো আস্তরণ এবং ব্লার এফেক্ট */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

      <div className="card w-full max-w-2xl space-y-6 relative z-10 bg-white/95 shadow-2xl p-8 rounded-2xl m-4">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-forest">{t("detect")}</h1>
          <p className="text-gray-600 font-medium">{t("detectHint")}</p>
        </div>
        
        {url ? (
          <img src={url} alt="" className="max-h-96 w-full rounded-xl object-contain bg-gray-100 p-2 border" />
        ) : (
          <div 
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} 
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}
            className={`rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${drag ? "border-green-600 bg-green-50" : "border-gray-300 bg-gray-50 hover:bg-gray-100"}`}
          >
            <div className="text-5xl mb-4">📸</div>
            <p className="mb-6 text-gray-700 font-medium">
              {lang === "bn" ? "ছবি এখানে টেনে আনুন (JPG, PNG, WebP · সর্বোচ্চ ৫ MB)" : "Drag a photo here (JPG, PNG, WebP · max 5 MB)"}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <label className="btn cursor-pointer text-center px-8 py-3 text-lg shadow-md hover:shadow-lg transition-all">
                📁 {t("upload")}
                <input type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
              </label>
              <label className="btn-light cursor-pointer text-center px-8 py-3 text-lg border-2 border-green-600 text-green-700 hover:bg-green-50 transition-all">
                📷 {t("camera")}
                <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => pick(e.target.files?.[0])} />
              </label>
            </div>
          </div>
        )}
        
        {err && (
          <p className="rounded-xl bg-red-100 p-4 text-red-800 font-medium text-center border border-red-200" role="alert">
            {err}
          </p>
        )}
        
        {file && (
          <div className="flex gap-4 pt-2">
            <button className="btn flex-1 py-3 text-lg shadow-md" disabled={busy} onClick={submit}>
              {busy ? t("analyzing") : t("analyze")}
            </button>
            <button className="btn-light py-3 px-6 text-lg border border-gray-300 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors" disabled={busy} onClick={clear}>
              {t("remove")}
            </button>
          </div>
        )}
        
        {busy && (
          <div className="h-3 overflow-hidden rounded-full bg-green-100 mt-4">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-green-600" />
          </div>
        )}
      </div>
    </div>
  );
}
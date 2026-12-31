"use client";
import Speak from "@/components/Speak";
import { api, API, getToken } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const CATS = ["fertilizer", "cultural", "biological"];
export default function Result() {
  const { id } = useParams<{ id: string }>(); const router = useRouter(); const { t, lang } = useI18n();
  const [r, setR] = useState<any>(null); const [img, setImg] = useState(""); const [recs, setRecs] = useState<any>(null); const [op, setOp] = useState(0.5);
  const [diseaseDetails, setDiseaseDetails] = useState<any>(null);

  useEffect(() => {
    if (!getToken()) return router.replace("/login");
    api(`/predictions/${id}`).then(setR).catch(() => router.replace("/login"));
    fetch(`${API}/predictions/${id}/image`, { headers: { Authorization: `Bearer ${getToken()}` } }).then((x) => x.blob()).then((b) => setImg(URL.createObjectURL(b)));
  }, [id, router]);

  useEffect(() => { 
    if (r) {
        api(`/diseases/${r.prediction.class_key}/recommendations?lang=${lang}`).then(setRecs);
        api(`/diseases`).then((data) => {
            const currentDisease = data.find((d: any) => d.class_key === r.prediction.class_key);
            setDiseaseDetails(currentDisease);
        });
    }
  }, [r, lang]);

  if (!r) return null;
  const p = r.prediction, u = r.uncertainty, hm = r.explainability?.grad_cam, name = p.name[lang] ?? p.name.en;
  const unsure = r.status === "uncertain";
  
  const why: string = (recs?.explanation ?? []).map((x: any) => x.content).join(" ");
  const treatItems: any[] = [...CATS.flatMap((c) => recs?.[c] ?? []), ...(recs?.chemical ?? [])];
  
  // পরিবর্তন ১: অডিও টেক্সট থেকে ওয়ার্নিং মেসেজটি রিমুভ করা হয়েছে
  const treatText = [...treatItems.map((x) => x.content)].join(" ").trim();

  const combinedWhyText = [diseaseDetails?.causes, why].filter(Boolean).join(". ");
  const combinedTreatText = [diseaseDetails?.solutions, treatText].filter(Boolean).join(". ");

  return (
    <div className="space-y-5">
      <section className="card">
        <div className="grid gap-4 md:grid-cols-2">
          {img && <img src={img} alt="" className="max-h-80 w-full rounded-xl object-contain" />}
          <div>
            <p className="text-sm text-gray-500">{t("disease")}</p>
            <h1 className="text-3xl font-bold text-green-900">{name}</h1>
            <p className="text-gray-600">{lang === "bn" ? p.name.en : p.name.bn}</p>
            <p className="mt-4 text-sm text-gray-500">{t("confidence")}: <b>{(p.confidence * 100).toFixed(1)}%</b></p>
            <div className="mt-1 h-3 overflow-hidden rounded bg-gray-200"><div className={`h-full ${unsure ? "bg-amber-500" : "bg-green-600"}`} style={{ width: `${p.confidence * 100}%` }} /></div>
            <p className="mt-2 text-xs text-gray-500">{t("confNote")}</p>
            <p className={`mt-3 rounded-xl p-3 ${unsure ? "bg-amber-50 text-amber-900" : "bg-green-50 text-green-900"}`}>{unsure ? t("uncertain") : t("confident")}</p>
          </div>
        </div>
        {r.alternatives?.length > 0 && <div className="mt-4"><p className="font-semibold">{t("others")}</p>
          <ul className="text-sm">{r.alternatives.map((a: any) => <li key={a.class_key}>{a.name[lang] ?? a.name.en} — {(a.confidence * 100).toFixed(1)}%</li>)}</ul></div>}
      </section>

      <section className="card">
        <h2 className="text-xl font-bold">{t("why")}</h2>
        
        {diseaseDetails?.causes && (
            <p className="mt-2 leading-relaxed font-medium text-red-800">{diseaseDetails.causes}</p>
        )}
        
        {why ? <p className="mt-2 leading-relaxed">{why}</p> : (!diseaseDetails?.causes && <p className="mt-2 text-gray-600">{t("noContent")}</p>)}
        
        <Speak text={combinedWhyText} />
      </section>

      <section className="card">
        <h2 className="text-xl font-bold">{t("treat")}</h2>
        
        {diseaseDetails?.solutions && (
            <div className="mb-4">
                <p className="mt-2 leading-relaxed font-medium text-green-800">{diseaseDetails.solutions}</p>
            </div>
        )}

        {CATS.map((c) => (recs?.[c]?.length ? <div key={c} className="mt-3"><h3 className="font-semibold">{t("cat_" + c)}</h3>
          {recs[c].map((x: any, i: number) => <p key={i} className="mt-1">{x.content}</p>)}</div> : null))}
        
        {/* পরিবর্তন ২: UI থেকে ওয়ার্নিং মেসেজটি সম্পূর্ণ মুছে ফেলা হয়েছে */}
        {recs?.chemical?.length > 0 && (
            <div className="mt-3"><h3 className="font-semibold">{t("cat_chemical")}</h3>
              {recs.chemical.map((x: any, i: number) => (
                <div key={i} className="mt-1 rounded-xl bg-gray-50 p-3 text-sm">
                  <p>{x.content}</p>
                  {x.active_ingredient && <p>{x.active_ingredient}{x.dose ? ` — ${x.dose}` : ""}{x.crop_stage ? ` (${x.crop_stage})` : ""}</p>}
                  {x.safety && <p>⚠ {x.safety}</p>}
                  <p className="text-gray-500">{x.source} {x.verified_on}</p>
                </div>
              ))}
            </div>
        )}

        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">{t("safety")}</p>
        
        <Speak text={combinedTreatText} />
      </section>

      <section className="card"><h2 className="text-xl font-bold">{t("xai")}</h2><p className="text-sm text-gray-600">{t("xaiHint")}</p>
        {hm?.available ? <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div><p className="text-sm">{t("original")}</p><img src={img} alt="" className="w-full rounded-xl" /></div>
          <div><p className="text-sm">{t("heatmap")}</p>
            <div className="relative"><img src={img} alt="" className="w-full rounded-xl" />
              <img src={`data:image/png;base64,${hm.heatmap_png_base64}`} alt="" className="absolute inset-0 h-full w-full rounded-xl" style={{ opacity: op }} /></div>
            <label className="mt-2 block text-sm">{t("opacity")}: {Math.round(op * 100)}%
              <input type="range" min={0} max={1} step={0.05} value={op} onChange={(e) => setOp(+e.target.value)} className="w-full" /></label></div>
        </div> : <p className="mt-2 text-gray-600">Grad-CAM: N/A</p>}
        <p className="mt-3 rounded-xl bg-gray-50 p-3 text-sm text-gray-600">{t("rollout")}</p></section>

      <section className="card"><h2 className="text-xl font-bold">{t("trust")}</h2>
        <p className="mt-2 text-sm">{t("entropy")}: <b>{u.normalized_entropy}</b> · {t("margin")}: <b>{u.top1_top2_margin}</b></p>
        <p className="mt-1 text-xs text-gray-500">{t("trustNote")} ({r.model_version})</p></section>
    </div>);
}
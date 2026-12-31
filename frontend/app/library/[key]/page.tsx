"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useI18n, useL } from "@/lib/i18n";
import Speak from "@/components/Speak";
const SECTIONS: [string, { bn: string; en: string }][] = [
  ["explanation", { bn: "রোগের বিবরণ ও কারণ", en: "Overview & Causes" }], ["fertilizer", { bn: "সার ব্যবস্থাপনা", en: "Fertilizer Management" }],
  ["cultural", { bn: "প্রতিরোধ ও ব্যবস্থাপনা", en: "Prevention & Management" }], ["biological", { bn: "জৈবিক নিয়ন্ত্রণ", en: "Biological Control" }],
  ["chemical", { bn: "রাসায়নিক নিয়ন্ত্রণ", en: "Chemical Control" }]];
export default function Detail() {
  const { key } = useParams<{ key: string }>(); const { lang, t } = useI18n(); const L = useL();
  const [d, setD] = useState<any>(null); const [recs, setRecs] = useState<any>(null);
  useEffect(() => { api("/diseases").then((x) => setD(x.find((y: any) => y.class_key === key) ?? false)).catch(() => setD(false)); }, [key]);
  useEffect(() => { api(`/diseases/${key}/recommendations?lang=${lang}`).then(setRecs).catch(() => setRecs({})); }, [key, lang]);
  if (d === false) return <p>{L({ bn: "রোগটি পাওয়া যায়নি।", en: "Disease not found." })}</p>;
  if (!d) return null;
  const any = SECTIONS.some(([c]) => recs?.[c]?.length);
  const spoken = ["explanation", "fertilizer", "cultural", "biological"].flatMap((c) => recs?.[c] ?? []).map((x: any) => x.content).join(" ");
  return (
    <div className="space-y-4">
      <Link href="/library" className="text-sm text-leaf underline">← {L({ bn: "লাইব্রেরি", en: "Library" })}</Link>
      <h1 className="text-3xl font-bold text-forest">{lang === "bn" ? d.name_bn ?? d.name_en : d.name_en}</h1>
      <p className="text-gray-500">{lang === "bn" ? d.name_en : d.name_bn}</p>
      {SECTIONS.map(([c, title]) => recs?.[c]?.length ? <section key={c} className="card"><h2 className="font-bold">{L(title)}</h2>
        {recs[c].map((x: any, i: number) => <p key={i} className="mt-2">{x.content}{x.source && <span className="block text-xs text-gray-500">{x.source}</span>}</p>)}</section> : null)}
      {!any && <p className="card bg-mint">{t("noContent")}</p>}
      {recs?.chemical_unavailable_notice && <p className="rounded-xl bg-amber-50 p-3 text-amber-900">{recs.chemical_unavailable_notice}</p>}
      <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">{t("safety")}</p>
      {spoken && <Speak text={spoken} />}
      <Link href="/detect" className="btn">{t("detect")}</Link>
    </div>);
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getToken } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
export default function History() {
  const { t, lang } = useI18n(); const router = useRouter();
  const [rows, setRows] = useState<any[] | null>(null); const [names, setNames] = useState<Record<string, any>>({});
  useEffect(() => {
    if (!getToken()) return router.replace("/login");
    api("/predictions").then(setRows).catch(() => router.replace("/login"));
    api("/diseases").then((d) => setNames(Object.fromEntries(d.map((x: any) => [x.class_key, x]))));
  }, [router]);
  if (!rows) return null;
  return (
    <div className="space-y-3"><h1 className="text-2xl font-bold">{t("history")}</h1>
      {rows.length === 0 && <p>{t("noHistory")}</p>}
      {rows.map((r) => (
        <Link key={r.id} href={`/result/${r.id}`} className="card flex items-center justify-between hover:bg-green-50">
          <span className="font-semibold">{names[r.class_key]?.[lang === "bn" ? "name_bn" : "name_en"] ?? r.class_key}</span>
          <span className="text-sm text-gray-600">{(r.confidence * 100).toFixed(1)}% · {new Date(r.created_at).toLocaleString()}</span>
        </Link>))}
    </div>);
}

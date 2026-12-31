"use client";
import { useState } from "react";
import { api, errText } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
export default function Register() {
  const { t, lang } = useI18n();
  const [f, setF] = useState({ full_name: "", email: "", password: "" }); const [consent, setConsent] = useState(false); const [err, setErr] = useState("");
  const submit = async () => {
    try {
      await api("/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, language: lang, consent }) });
      const r = await api("/auth/login", { method: "POST", body: new URLSearchParams({ username: f.email, password: f.password }) });
      localStorage.setItem("token", r.access_token); location.href = "/detect";
    } catch (e) { setErr(errText(e, lang)); }
  };
  return (
    <div className="card mx-auto max-w-md space-y-3">
      <h1 className="text-2xl font-bold">{t("register")}</h1>
      <input className="input" placeholder={t("name")} value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} />
      <input className="input" placeholder={t("email")} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <input className="input" type="password" placeholder={t("password") + " (8+)"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />{t("consent")}</label>
      {err && <p className="text-red-700">{err}</p>}
      <button className="btn w-full" disabled={!consent} onClick={submit}>{t("register")}</button>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useState } from "react";
import { api, errText, API } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

export default function Login() {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState(""); 
  const [pw, setPw] = useState(""); 
  const [err, setErr] = useState("");
  
  const submit = async () => {
    try {
      const r = await api("/auth/login", { 
        method: "POST", 
        body: new URLSearchParams({ username: email, password: pw }) 
      });
      localStorage.setItem("token", r.access_token); 
      location.href = "/detect";
    } catch (e) { 
      setErr(errText(e, lang)); 
    }
  };

  return (
    <div 
      className="min-h-[80vh] flex items-center justify-center relative rounded-2xl overflow-hidden my-4"
      style={{
        backgroundImage: "url('/login-bg.jpg')", // এখানে আপনার ছবির নাম থাকবে
        backgroundSize: "cover",
        backgroundPosition: "center"
      }}
    >
      {/* ব্যাকগ্রাউন্ডের উপর হালকা কালো আস্তরণ (যাতে লগইন বক্স স্পষ্ট দেখা যায়) */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* লগইন বক্স */}
      <div className="card w-full max-w-md space-y-4 relative z-10 bg-white/95 backdrop-blur shadow-2xl p-8 rounded-2xl">
        <h1 className="text-3xl font-bold text-center text-forest mb-4">{t("login")}</h1>
        
        <div className="space-y-4">
          <input 
            className="input w-full border-gray-300 focus:border-green-500" 
            placeholder={t("email")} 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
          />
          <input 
            className="input w-full border-gray-300 focus:border-green-500" 
            type="password" 
            placeholder={t("password")} 
            value={pw} 
            onChange={(e) => setPw(e.target.value)} 
          />
        </div>

        {err && <p className="text-red-600 text-sm font-medium text-center">{err}</p>}
        
        <button className="btn w-full py-3 mt-4 text-lg" onClick={submit}>
          {t("login")}
        </button>
        
        <p className="text-center text-sm font-medium mt-4">
          <Link className="text-green-700 hover:text-green-900 transition-colors" href="/register">
            {t("register")}
          </Link>
        </p>
      </div>
    </div>
  );
}
"use client";
import { useI18n, useL } from "@/lib/i18n";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/", l: { bn: "হোম", en: "Home" } },
  { href: "/detect", l: { bn: "রোগ শনাক্তকরণ", en: "Detect Disease" } },
  { href: "/library", l: { bn: "রোগ লাইব্রেরি", en: "Disease Library" } },
  { href: "/about", l: { bn: "আমাদের সম্পর্কে", en: "About Us" } },
];

export default function Navbar() {
  const { lang, setLang, t } = useI18n(); 
  const L = useL(); 
  const path = usePathname();
  const [open, setOpen] = useState(false); 
  const [authed, setAuthed] = useState(false);
  
  useEffect(() => setAuthed(!!localStorage.getItem("token")), [path]);
  useEffect(() => setOpen(false), [path]);
  
  const out = () => { localStorage.removeItem("token"); location.href = "/"; };
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-200 shadow-sm transition-all">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-3 lg:py-4" aria-label="Main">
        
        {/* লোগো */}
        <Link href="/" className="text-2xl font-extrabold text-forest tracking-tight flex items-center gap-2 hover:opacity-80 transition-opacity">
          <span className="text-2xl">🌾</span> RiceCare AI
        </Link>
        
        {/* ডেস্কটপ মেনু লিংক */}
        <div className="hidden items-center gap-2 lg:flex">
          {LINKS.map((x) => (
            <Link 
              key={x.href} 
              href={x.href} 
              aria-current={active(x.href) ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ${
                active(x.href) 
                  ? "bg-green-100 text-green-800 shadow-sm" 
                  : "text-gray-600 hover:bg-green-50 hover:text-green-700"
              }`}
            >
              {L(x.l)}
            </Link>
          ))}
          {authed && (
            <Link 
              href="/history" 
              className={`rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ${
                active("/history") 
                  ? "bg-green-100 text-green-800 shadow-sm" 
                  : "text-gray-600 hover:bg-green-50 hover:text-green-700"
              }`}
            >
              {t("history")}
            </Link>
          )}
        </div>
        
        {/* ডানদিকের বাটনগুলো */}
        <div className="flex items-center gap-3">
          {/* ভাষা পরিবর্তন বাটন */}
          <button 
            onClick={() => setLang(lang === "bn" ? "en" : "bn")} 
            className="rounded-full px-4 py-1.5 border-2 border-gray-200 text-sm font-extrabold text-gray-700 hover:border-green-500 hover:bg-green-50 hover:text-green-700 transition-colors shadow-sm" 
            aria-label="Language"
          >
            {lang === "bn" ? "EN" : "বাংলা"}
          </button>
          
          <Link 
            href="/detect" 
            className="hidden sm:inline-flex bg-forest text-white px-5 py-2 rounded-full text-sm font-bold shadow-md hover:bg-green-800 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            {L({ bn: "এখনই শনাক্ত করুন", en: "Detect Now" })}
          </Link>
          
          <div className="hidden lg:block">
            {authed ? (
              <button onClick={out} className="px-4 py-2 rounded-full text-sm font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors border border-transparent hover:border-red-200">
                {t("logout")}
              </button>
            ) : (
              <Link href="/login" className="px-4 py-2 rounded-full text-sm font-bold text-forest hover:bg-green-50 hover:text-green-800 transition-colors border border-transparent hover:border-green-200">
                {t("login")}
              </Link>
            )}
          </div>
          
          {/* মোবাইল মেনু বাটন */}
          <button 
            className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors" 
            aria-expanded={open} 
            aria-label="Menu" 
            onClick={() => setOpen(!open)}
          >
            {open ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            )}
          </button>
        </div>
      </nav>
      
      {/* মোবাইল মেনু ড্রপডাউন */}
      {open && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white/95 backdrop-blur-md border-b border-green-100 shadow-xl px-4 py-4 flex flex-col gap-2 animate-in slide-in-from-top-2 duration-200">
          {LINKS.map((x) => (
            <Link 
              key={x.href} 
              href={x.href} 
              className={`block rounded-xl px-4 py-3 font-bold transition-colors ${
                active(x.href) ? "bg-green-100 text-green-800" : "text-gray-700 hover:bg-green-50"
              }`}
            >
              {L(x.l)}
            </Link>
          ))}
          {authed && (
            <Link 
              href="/history" 
              className={`block rounded-xl px-4 py-3 font-bold transition-colors ${
                active("/history") ? "bg-green-100 text-green-800" : "text-gray-700 hover:bg-green-50"
              }`}
            >
              {t("history")}
            </Link>
          )}
          
          <div className="h-px bg-gray-100 my-2"></div>
          
          <Link href="/detect" className="block text-center bg-forest text-white px-5 py-3 rounded-xl font-bold shadow-md hover:bg-green-800 transition-colors">
            {L({ bn: "এখনই শনাক্ত করুন", en: "Detect Now" })}
          </Link>
          
          <div className="mt-1">
            {authed ? (
              <button onClick={out} className="w-full text-center px-5 py-3 rounded-xl font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors">
                {t("logout")}
              </button>
            ) : (
              <Link href="/login" className="block w-full text-center px-5 py-3 rounded-xl font-bold text-forest bg-green-50 hover:bg-green-100 transition-colors">
                {t("login")}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
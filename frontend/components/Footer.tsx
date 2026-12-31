"use client";
import Link from "next/link";
import { useL } from "@/lib/i18n";
export default function Footer() {
  const L = useL();
  const col = (title: { bn: string; en: string }, items: [string, { bn: string; en: string }][]) => (
    <div><h3 className="mb-2 font-semibold text-white">{L(title)}</h3>
      <ul className="space-y-1 text-sm">{items.map(([h, l]) => <li key={h}><Link href={h} className="hover:underline">{L(l)}</Link></li>)}</ul></div>);
  return (
    <footer className="mt-10 bg-forest text-green-100">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-3">
        <div><p className="text-xl font-bold text-white">🌾 RiceCare AI</p>
          <p className="mt-2 text-sm">{L({ bn: "ধানের পাতার রোগ শনাক্তকরণ ও কৃষি তথ্যের জন্য একটি AI-ভিত্তিক সহায়ক প্ল্যাটফর্ম।", en: "An AI-powered platform for rice leaf disease detection and agricultural information." })}</p></div>
        {col({ bn: "দ্রুত লিংক", en: "Quick Links" }, [["/", { bn: "হোম", en: "Home" }], ["/detect", { bn: "রোগ শনাক্তকরণ", en: "Detect Disease" }],
          ["/library", { bn: "রোগ লাইব্রেরি", en: "Disease Library" }], ["/about", { bn: "আমাদের সম্পর্কে", en: "About Us" }]])}
        {col({ bn: "আইনি তথ্য", en: "Legal" }, [["/legal/privacy", { bn: "গোপনীয়তা নীতি", en: "Privacy Policy" }],
          ["/legal/terms", { bn: "শর্তাবলি", en: "Terms & Conditions" }], ["/legal/disclaimer", { bn: "AI ডিসক্লেইমার", en: "AI Disclaimer" }]])}
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs">
        <p>{L({ bn: "© ২০২৬ RiceCare AI। সর্বস্বত্ব সংরক্ষিত।", en: "© 2026 RiceCare AI. All rights reserved." })}</p>
        <p>{L({ bn: "আরও স্মার্ট ধান চাষের স্বপ্ন নিয়ে তৈরি।", en: "Developed with the vision of smarter rice farming." })}</p>
      </div>
    </footer>);
}

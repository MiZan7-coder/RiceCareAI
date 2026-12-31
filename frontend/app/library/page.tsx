"use client";
import { api } from "@/lib/api";
import { useI18n, useL } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Library() {
  const { lang } = useI18n(); 
  const L = useL(); 
  const [ds, setDs] = useState<any[] | null>(null); 
  const [q, setQ] = useState(""); 
  const [fail, setFail] = useState(false);

  useEffect(() => { 
    api("/diseases").then(setDs).catch(() => setFail(true)); 
  }, []);

  const shown = (ds ?? []).filter((d) => 
    (d.name_en + " " + (d.name_bn ?? "")).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-forest">{L({ bn: "রোগ লাইব্রেরি", en: "Disease Library" })}</h1>
      
      <input 
        className="input max-w-md w-full border-2 border-green-200 focus:border-green-500 rounded-xl px-4 py-2" 
        placeholder={L({ bn: "রোগের নাম খুঁজুন…", en: "Search diseases…" })} 
        value={q} 
        onChange={(e) => setQ(e.target.value)} 
        aria-label="search" 
      />
      
      {fail && (
        <p className="rounded-xl bg-amber-50 p-3 text-amber-900">
          {L({ bn: "তালিকা আনা যায়নি। পরে আবার চেষ্টা করুন।", en: "Could not load the list. Please try again later." })}
        </p>
      )}
      
      {ds && shown.length === 0 && (
        <p className="text-gray-500 font-medium text-lg">
          {L({ bn: "কোনো রোগ পাওয়া যায়নি।", en: "No diseases found." })}
        </p>
      )}
      
      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((d) => (
          <Link 
            key={d.class_key} 
            href={`/library/${d.class_key}`} 
            className="card overflow-hidden !p-0 hover:shadow-xl transition-all duration-300 border border-gray-200 flex flex-col group rounded-2xl bg-white"
          >
            {/* ছবির অংশ */}
            <div className="w-full h-52 overflow-hidden bg-gray-100 relative">
              <img 
                src={`/diseases/${d.class_key}.png`} 
                alt={d.name_en} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=No+Image';
                }}
              />
            </div>
            
            {/* লেখার অংশ */}
            <div className="p-5 flex flex-col flex-1">
              <h2 className="text-xl font-bold text-forest mb-1">
                {lang === "bn" ? (d.name_bn ?? d.name_en) : d.name_en}
              </h2>
              <p className="text-sm text-gray-500 mb-4 font-medium">
                {lang === "bn" ? d.name_en : d.name_bn}
              </p>
              
              {/* রোগের কারণ */}
              {d.causes && (
                <div className="mb-3">
                  <p className="text-sm font-bold text-red-700">{L({ bn: "কারণ:", en: "Causes:" })}</p>
                  <p className="text-sm text-gray-700 line-clamp-2 mt-1 leading-relaxed" title={d.causes}>
                    {d.causes}
                  </p>
                </div>
              )}
              
              {/* প্রতিকার ও সমাধান */}
              {d.solutions && (
                <div className="mt-auto pt-3 border-t border-gray-100">
                  <p className="text-sm font-bold text-green-700">{L({ bn: "প্রতিকার:", en: "Solutions:" })}</p>
                  <p className="text-sm text-gray-700 line-clamp-2 mt-1 leading-relaxed" title={d.solutions}>
                    {d.solutions}
                  </p>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
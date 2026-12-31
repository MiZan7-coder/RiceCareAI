import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { I18nProvider } from "@/lib/i18n";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: "RiceCare AI", description: "Rice leaf disease detection" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Bengali:wght@400;600;700&display=swap" />
      </head>
      {/* বডিকে ফুল-স্ক্রিন করার জন্য bg-gray-50 যোগ করা হয়েছে */}
      <body className="flex min-h-screen flex-col font-sans bg-gray-50">
        <I18nProvider>
          <Navbar />
          {/* max-w-7xl করে দেওয়া হয়েছে যেন ওয়েবসাইটটি স্ক্রিন জুড়ে ছড়ানো থাকে এবং flex flex-col দিয়ে উচ্চতা ফুল-স্ক্রিন করা হয়েছে */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
            {children}
          </main>
          <Footer />
        </I18nProvider>
      </body>
    </html>
  );
}
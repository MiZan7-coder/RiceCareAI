"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
export type Lang = "bn" | "en";
const D: Record<string, Record<Lang, string>> = {
  tagline: { bn: "আগে শনাক্ত করুন। ভালো বুঝুন। ধান বাঁচান।", en: "Detect Early. Understand Better. Protect Your Rice." },
  detect: { bn: "রোগ শনাক্ত করুন", en: "Detect Disease" },
  history: { bn: "আগের ফলাফল", en: "History" },
  login: { bn: "লগইন", en: "Login" }, register: { bn: "নিবন্ধন", en: "Register" }, logout: { bn: "লগআউট", en: "Logout" },
  email: { bn: "ইমেইল", en: "Email" }, password: { bn: "পাসওয়ার্ড", en: "Password" }, name: { bn: "পুরো নাম", en: "Full name" },
  consent: { bn: "আমি আমার ছবি ও তথ্য বিশ্লেষণের জন্য ব্যবহারে সম্মতি দিচ্ছি।", en: "I consent to my images and data being processed." },
  upload: { bn: "ছবি আপলোড করুন", en: "Upload photo" }, camera: { bn: "ক্যামেরা দিয়ে তুলুন", en: "Take photo" },
  analyze: { bn: "বিশ্লেষণ করুন", en: "Analyze" }, analyzing: { bn: "বিশ্লেষণ চলছে…", en: "Analyzing…" },
  remove: { bn: "ছবি সরান", en: "Remove" },
  detectHint: { bn: "ধানের পাতার একটি পরিষ্কার ছবি দিন। পাতা যেন ছবির মাঝখানে ও আলোয় থাকে।", en: "Provide a clear photo of one rice leaf, well lit and centered." },
  disease: { bn: "শনাক্তকৃত রোগ", en: "Detected disease" }, confidence: { bn: "মডেলের আত্মবিশ্বাস", en: "Model confidence" },
  others: { bn: "অন্যান্য সম্ভাবনা", en: "Other possibilities" },
  confNote: { bn: "এটি মডেলের নিজস্ব স্কোর, রোগ নিশ্চিত হওয়ার প্রমাণ নয়।", en: "This is the model's own score, not verified proof of disease." },
  uncertain: { bn: "⚠️ মডেল এই ফলাফল নিয়ে নিশ্চিত নয়। দয়া করে কৃষি কর্মকর্তা বা বিশেষজ্ঞের পরামর্শ নিন।", en: "⚠️ The model is not sure about this result. Please consult an agricultural officer or expert." },
  confident: { bn: "মডেল তুলনামূলক নিশ্চিত, তবুও বিশেষজ্ঞের মতামত নেওয়া ভালো।", en: "The model is relatively confident; expert confirmation is still advised." },
  why: { bn: "এই রোগ কেন হয়?", en: "Why Does This Disease Occur?" },
  treat: { bn: "রোগের প্রতিকার ও কৃষি পরামর্শ", en: "Treatment & Agricultural Recommendations" },
  noContent: { bn: "এই অংশের যাচাইকৃত তথ্য এখনো যোগ করা হয়নি। কৃষি কর্মকর্তার পরামর্শ নিন।", en: "Verified content for this section has not been added yet. Please consult an agricultural officer." },
  safety: { bn: "নিরাপত্তা সতর্কতা: পণ্যের লেবেলের নির্দেশ মানুন, সুরক্ষা সরঞ্জাম পরুন, বাংলাদেশের বর্তমান কৃষি নির্দেশিকা যাচাই করুন এবং রোগ নিয়ে সন্দেহ থাকলে কৃষি কর্মকর্তার সঙ্গে কথা বলুন। AI-এর পরামর্শ পেশাদার কৃষি পরামর্শের বিকল্প নয়।", en: "Safety notice: follow the registered product label, wear protective equipment, verify against current Bangladesh agricultural guidance, and consult an agricultural officer when unsure. AI guidance is not a substitute for professional advice." },
  xai: { bn: "AI কীভাবে সিদ্ধান্ত নিল", en: "How the AI decided" },
  xaiHint: { bn: "AI ছবির কোন অংশগুলো বিশ্লেষণ করে রোগ শনাক্ত করেছে। লাল অংশে মডেল বেশি মনোযোগ দিয়েছে। এটি রোগের কারণের প্রমাণ নয় এবং সঠিক রোগনির্ণয়ের নিশ্চয়তাও নয়।", en: "The parts of the image the AI focused on. Red areas had more influence on the model. This is not proof of cause or a guarantee of correctness." },
  opacity: { bn: "হিটম্যাপের স্বচ্ছতা", en: "Heatmap opacity" }, original: { bn: "মূল ছবি", en: "Original" }, heatmap: { bn: "হিটম্যাপ সহ", en: "With heatmap" },
  rollout: { bn: "ViT Attention Rollout এই মডেলের জন্য এখনো উপলব্ধ নয়।", en: "ViT Attention Rollout is not yet available for this model." },
  trust: { bn: "নির্ভরযোগ্যতা", en: "Reliability" }, entropy: { bn: "অনিশ্চয়তা (এন্ট্রপি)", en: "Uncertainty (entropy)" }, margin: { bn: "প্রথম ও দ্বিতীয় উত্তরের ব্যবধান", en: "Gap between top two answers" },
  trustNote: { bn: "এই স্কোর অপ্রাসঙ্গিক (ধানের পাতা নয় এমন) ছবি নির্ভরযোগ্যভাবে ধরতে পারে না।", en: "These scores cannot reliably detect images that are not rice leaves." },
  listen: { bn: "🔊 শুনুন", en: "🔊 Listen" }, pause: { bn: "⏸ বিরতি", en: "⏸ Pause" }, resume: { bn: "▶ চালু", en: "▶ Resume" }, stop: { bn: "⏹ বন্ধ", en: "⏹ Stop" },
  speed: { bn: "গতি", en: "Speed" }, voice: { bn: "কণ্ঠ", en: "Voice" },
  noTts: { bn: "এই ব্রাউজারে কথা শোনার সুবিধা নেই।", en: "Speech is not supported in this browser." },
  noBnVoice: { bn: "এই ডিভাইসে বাংলা কণ্ঠ পাওয়া যায়নি। Chrome বা Edge ব্যবহার করুন, অথবা ডিভাইসের সেটিংসে বাংলা ভয়েস যোগ করুন।", en: "No Bangla voice found on this device. Try Chrome/Edge or add a Bangla voice in system settings." },
  ttsFail: { bn: "দুঃখিত, এই মুহূর্তে বাংলা অডিও চালু করা যাচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।", en: "Sorry, audio is unavailable right now. Please try again in a little while." },
  ttsLoading: { bn: "অডিও তৈরি হচ্ছে…", en: "Preparing audio…" },
  noHistory: { bn: "এখনো কোনো ফলাফল নেই।", en: "No results yet." },
  needLogin: { bn: "চালিয়ে যেতে লগইন করুন।", en: "Please log in to continue." },
  chemUnavailable: { bn: "রাসায়নিক পরামর্শ", en: "Chemical guidance" },
  cat_fertilizer: { bn: "সার ব্যবস্থাপনা", en: "Fertilizer management" }, cat_cultural: { bn: "সংস্কৃতিগত ও জৈব নিয়ন্ত্রণ", en: "Cultural & biological control" },
  cat_biological: { bn: "জৈবিক নিয়ন্ত্রণ", en: "Biological control" }, cat_chemical: { bn: "রাসায়নিক নিয়ন্ত্রণ", en: "Chemical control" },
  home1: { bn: "ধানের পাতার ছবি তুলুন, রোগ শনাক্ত করুন ও কথায় শুনুন।", en: "Photograph a rice leaf, identify the disease and listen to the advice." },
};
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string }>({ lang: "bn", setLang: () => {}, t: (k) => k });
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setL] = useState<Lang>("bn");
  useEffect(() => { const s = localStorage.getItem("lang"); if (s === "en" || s === "bn") setL(s); }, []);
  const setLang = (l: Lang) => { setL(l); localStorage.setItem("lang", l); };
  return <Ctx.Provider value={{ lang, setLang, t: (k) => D[k]?.[lang] ?? k }}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
export const useL = () => { const { lang } = useI18n(); return (o: { bn: string; en: string }) => o[lang]; };

"use client";
import { useParams } from "next/navigation";
import { useI18n } from "@/lib/i18n";
type B = { bn: string; en: string };
const DOCS: Record<string, { t: B; p: { bn: string[]; en: string[] } }> = {
  privacy: { t: { bn: "গোপনীয়তা নীতি", en: "Privacy Policy" }, p: {
    bn: ["আমরা আপনার নাম, ইমেইল, ভাষার পছন্দ, সম্মতির সময়, আপলোড করা পাতার ছবি এবং AI ফলাফল সংরক্ষণ করি।", "এগুলো শুধু রোগ শনাক্তকরণ সেবা দেওয়া ও আপনার আগের ফলাফল দেখানোর জন্য ব্যবহৃত হয়।", "আপনার ছবি ও ফলাফল শুধু আপনি এবং পর্যালোচনার প্রয়োজনে বিশেষজ্ঞ বা প্রশাসক দেখতে পারেন। পাসওয়ার্ড এনক্রিপ্ট করে (হ্যাশ) রাখা হয়।", "আপনার অ্যাকাউন্ট ও তথ্য মুছে ফেলার সুবিধা প্ল্যাটফর্মে আছে; সরাসরি মোছার বাটন শিগগিরই যোগ হবে। এর মধ্যে যোগাযোগ করুন: [যোগাযোগের ইমেইল যোগ করা হবে]।", "এটি একটি খসড়া। চূড়ান্ত প্রকাশের আগে আইনি পর্যালোচনা প্রয়োজন।"],
    en: ["We store your name, email, language preference, consent time, uploaded leaf images and AI results.", "These are used only to provide the disease detection service and show your history.", "Your images and results are visible to you and, where needed for review, to experts or administrators. Passwords are stored hashed.", "The platform supports deleting your account and data; a self-service delete button will be added soon. Meanwhile contact: [contact email to be added].", "This is a draft. It needs legal review before public launch."] } },
  terms: { t: { bn: "শর্তাবলি", en: "Terms & Conditions" }, p: {
    bn: ["RiceCare AI একটি গবেষণা ও তথ্যমূলক সেবা। এটি পেশাদার কৃষি পরামর্শের বিকল্প নয়।", "শুধু ধানের পাতার প্রাসঙ্গিক ছবি আপলোড করুন। অন্যের ব্যক্তিগত বা আপত্তিকর ছবি দেবেন না।", "আমরা সঠিক রোগনির্ণয়, ফসল রক্ষা বা ফলনের নিশ্চয়তা দিই না। সেবার ব্যবহার আপনার নিজের দায়িত্বে।", "সেবা ও এই শর্তাবলি পরিবর্তিত হতে পারে।", "এটি একটি খসড়া। চূড়ান্ত প্রকাশের আগে আইনি পর্যালোচনা প্রয়োজন।"],
    en: ["RiceCare AI is a research and information service. It is not a substitute for professional agricultural advice.", "Upload only relevant rice leaf images. Do not upload other people's private or inappropriate images.", "We do not guarantee correct diagnosis, crop protection or yield. You use the service at your own responsibility.", "The service and these terms may change.", "This is a draft. It needs legal review before public launch."] } },
  disclaimer: { t: { bn: "AI ডিসক্লেইমার", en: "AI Disclaimer" }, p: {
    bn: ["AI-এর ফলাফল ভুল হতে পারে। দেখানো শতাংশ মডেলের নিজস্ব আত্মবিশ্বাস, রোগ নিশ্চিত হওয়ার প্রমাণ নয়।", "হিটম্যাপ শুধু দেখায় মডেল ছবির কোথায় মনোযোগ দিয়েছে; এটি রোগের কারণ প্রমাণ করে না।", "রাসায়নিক পরামর্শ কেবল যাচাই ও অনুমোদিত হলে দেখানো হয়। সবসময় নিবন্ধিত পণ্যের লেবেল মানুন এবং বাংলাদেশের বর্তমান কৃষি নির্দেশিকা যাচাই করুন।", "সন্দেহ হলে স্থানীয় কৃষি কর্মকর্তা বা বিশেষজ্ঞের পরামর্শ নিন।", "RiceCare AI রোগনির্ণয় বা ফসলের সুস্থ হওয়ার নিশ্চয়তা দেয় না।"],
    en: ["AI results can be wrong. The percentage shown is the model's own confidence, not proof that the disease is confirmed.", "A heatmap only shows where the model focused; it does not prove the cause of a disease.", "Chemical guidance appears only when verified and approved. Always follow the registered product label and verify current Bangladesh agricultural guidance.", "When in doubt, consult your local agricultural officer or an expert.", "RiceCare AI does not guarantee diagnosis or crop recovery."] } },
};
export default function Legal() {
  const { doc } = useParams<{ doc: string }>(); const { lang } = useI18n(); const d = DOCS[doc];
  if (!d) return <p>Not found</p>;
  return <article className="mx-auto max-w-2xl space-y-3"><h1 className="text-3xl font-bold text-forest">{d.t[lang]}</h1>
    {d.p[lang].map((x, i) => <p key={i} className="leading-relaxed">{x}</p>)}</article>;
}

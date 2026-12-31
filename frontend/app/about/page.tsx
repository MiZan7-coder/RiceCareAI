"use client";
import { useL } from "@/lib/i18n";
export default function About() {
  const L = useL();
  const S = (t: { bn: string; en: string }, d: { bn: string; en: string }) => (
    <section className="card"><h2 className="text-xl font-bold text-forest">{L(t)}</h2><p className="mt-2 leading-relaxed">{L(d)}</p></section>);
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-forest">{L({ bn: "আমাদের সম্পর্কে", en: "About Us" })}</h1>
      {S({ bn: "RiceCare AI কী?", en: "What is RiceCare AI?" }, { bn: "RiceCare AI একটি গবেষণাভিত্তিক প্ল্যাটফর্ম। এটি ধানের পাতার ছবি থেকে রোগ শনাক্ত করতে সাহায্য করে এবং ফলাফল সহজ ভাষায় বুঝিয়ে দেয়।", en: "RiceCare AI is a research-based platform that helps identify rice leaf diseases from a photo and explains the result in simple language." })}
      {S({ bn: "আমাদের লক্ষ্য", en: "Our Mission" }, { bn: "বাংলাদেশের কৃষকদের কাছে নির্ভরযোগ্য ও সহজবোধ্য কৃষি তথ্য পৌঁছে দেওয়া। (খসড়া — প্রকল্প দল সম্পাদনা করবে)", en: "To bring reliable, easy-to-understand agricultural information to farmers in Bangladesh. (Draft — to be edited by the project team)" })}
      {S({ bn: "আমাদের স্বপ্ন", en: "Our Vision" }, { bn: "প্রযুক্তির সাহায্যে আরও স্মার্ট ও টেকসই ধান চাষ। (খসড়া — প্রকল্প দল সম্পাদনা করবে)", en: "Smarter, more sustainable rice farming through technology. (Draft — to be edited by the project team)" })}
      <section className="card"><h2 className="text-xl font-bold text-forest">{L({ bn: "প্রযুক্তি ও AI মডেল", en: "Technology & AI Model" })}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>{L({ bn: "CNN (EfficientNet-B0): ছবির স্থানীয় বৈশিষ্ট্য, যেমন দাগ ও গঠন।", en: "CNN (EfficientNet-B0): local image features such as spots and texture." })}</li>
          <li>{L({ bn: "Vision Transformer (Swin-T): ছবির সামগ্রিক প্রেক্ষাপট।", en: "Vision Transformer (Swin-T): the global context of the image." })}</li>
          <li>{L({ bn: "দুই মডেলের বৈশিষ্ট্য যুক্ত করে ১১টি ক্লাসের মধ্যে একটি নির্ণয় করা হয়।", en: "Features from both are combined to choose among 11 classes." })}</li>
          <li>{L({ bn: "Grad-CAM হিটম্যাপ: ছবির কোন অংশে মডেল বেশি মনোযোগ দিয়েছে তা দেখায়। এটি রোগের কারণের প্রমাণ নয়।", en: "Grad-CAM heatmap: shows where the model focused. It is not proof of cause." })}</li>
          <li>{L({ bn: "নির্ভরযোগ্যতা সূচক: মডেলের সম্ভাবনার বণ্টন থেকে হিসাব করা হয়। এটি সঠিকতার নিশ্চয়তা নয়।", en: "Reliability indicator: computed from the model's probability distribution. It is not a guarantee of correctness." })}</li>
        </ul></section>
      <section className="card"><h2 className="text-xl font-bold text-forest">{L({ bn: "প্রকল্প দল ও গবেষণা পটভূমি", en: "Project Team & Research Background" })}</h2>
        <p className="mt-2 text-gray-600">{L({ bn: "[দলের সদস্য, প্রতিষ্ঠান ও তত্ত্বাবধায়কের তথ্য এখানে যোগ করা হবে]", en: "[Team members, institution and supervisor details to be added]" })}</p></section>
    </div>);
}

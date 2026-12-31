import torch
from .config import load_config
from .model_loader import get_model
from .preprocessing import build_transform, load_and_validate
from .class_mapping import load_names, describe
from . import uncertainty, explainability

# ১১টি রোগের কারণ এবং সমাধানের ডেটাবেস
disease_info = {
    "Bacterial_Leaf_Blight": {
        "cause": "Xanthomonas oryzae ব্যাকটেরিয়ার কারণে হয়। অতিরিক্ত নাইট্রোজেন সার এবং স্যাঁতসেঁতে আবহাওয়ায় এটি বেশি ছড়ায়।",
        "solution": "রোগ প্রতিরোধ ক্ষমতাসম্পন্ন জাত ব্যবহার করুন। জমিতে অতিরিক্ত পানি জমতে দেবেন না এবং পরিমিত মাত্রায় পটাশ সার ব্যবহার করুন।"
    },
    "Brown_Spot": {
        "cause": "Bipolaris oryzae নামক ছত্রাকের আক্রমণ এবং মাটিতে পুষ্টির (বিশেষ করে নাইট্রোজেন) অভাবে এই রোগ হয়।",
        "solution": "সুষম মাত্রায় সার প্রয়োগ করুন। বীজ বপনের আগে বীজ শোধন করে নিন এবং আক্রান্ত জমিতে ছত্রাকনাশক স্প্রে করুন।"
    },
    "Healthy": {
        "cause": "কোনো রোগ নেই।",
        "solution": "বর্তমান পরিচর্যা চালিয়ে যান এবং নিয়মিত জমি পর্যবেক্ষণ করুন।"
    },
    "Leaf_Blast": {
        "cause": "Magnaporthe oryzae ছত্রাকের কারণে হয়। দিনে গরম ও রাতে ঠান্ডা আবহাওয়া থাকলে এটি দ্রুত ছড়ায়।",
        "solution": "ট্রাইসাইক্লাজল (Tricyclazole) গ্রুপের ছত্রাকনাশক স্প্রে করুন। জমিতে পানি ধরে রাখুন এবং ইউরিয়া সার কিস্তিতে দিন।"
    },
    "Leaf_Scald": {
        "cause": "Microdochium oryzae ছত্রাক দ্বারা ছড়ায়। বেশি ঘন করে চারা রোপণ করলে এই রোগ বেশি হয়।",
        "solution": "লাইন থেকে লাইনের দূরত্ব বজায় রাখুন। জমিতে আগাছা পরিষ্কার রাখুন এবং অনুমোদিত মাত্রায় ছত্রাকনাশক প্রয়োগ করুন।"
    },
    "Leaf_Smut": {
        "cause": "Entyloma oryzae নামক ছত্রাকের আক্রমণের ফলে পাতায় কালো দাগের সৃষ্টি হয়।",
        "solution": "ফসল কাটার পর জমির খড়কুটা পুড়িয়ে ফেলুন। রোগমুক্ত পরিষ্কার বীজ ব্যবহার করুন।"
    },
    "Narrow_Brown_Spot": {
        "cause": "Cercospora janseana নামক ছত্রাকের কারণে হয়। মাটিতে পটাশিয়ামের অভাব থাকলে এই রোগ হতে পারে।",
        "solution": "জমিতে পরিমিত মাত্রায় পটাশ সার (MOP) প্রয়োগ করুন এবং প্রতিরোধী ধানের জাত নির্বাচন করুন।"
    },
    "Neck_Blast": {
        "cause": "Magnaporthe oryzae ছত্রাক ধানের শীষের গোড়ায় আক্রমণ করে, যার ফলে শীষ ভেঙে পড়ে বা শুকিয়ে যায়।",
        "solution": "ধানের ফুল আসার আগে ও পরে প্রতিরোধমূলক হিসেবে কপার বা ট্রাইসাইক্লাজল জাতীয় ছত্রাকনাশক স্প্রে করুন।"
    },
    "Rice_Hispa": {
        "cause": "রাইস হিসপা (পামরি পোকা) ধানের পাতার সবুজ অংশ খেয়ে ফেলে, ফলে পাতা সাদাটে হয়ে যায়।",
        "solution": "হাতজাল ব্যবহার করে পোকা মেরে ফেলুন। আক্রমণ বেশি হলে ক্লোরপাইরিফস বা সাইপারমেথ্রিন জাতীয় কীটনাশক স্প্রে করুন।"
    },
    "Sheath_Blight": {
        "cause": "Rhizoctonia solani ছত্রাকের আক্রমণে ধানের গোড়ার দিকের খোল পচে যায়।",
        "solution": "অতিরিক্ত ইউরিয়া সার ব্যবহার পরিহার করুন। আক্রান্ত গাছে প্রোপিকোনাজল (Propiconazole) গ্রুপের ছত্রাকনাশক স্প্রে করুন।"
    },
    "Tungro": {
        "cause": "টুংরো ভাইরাস দ্বারা এই রোগ হয়, যা মূলত সবুজ পাতাফড়িং (Green Leafhopper) এর মাধ্যমে এক গাছ থেকে অন্য গাছে ছড়ায়।",
        "solution": "সবুজ পাতাফড়িং দমনের জন্য কীটনাশক প্রয়োগ করুন। আক্রান্ত গাছ দ্রুত তুলে পুড়িয়ে ফেলুন।"
    }
}


class Engine:
    def __init__(self):
        self.cfg = load_config()
        self.model = get_model(self.cfg)           # loaded once at startup
        self.tf = build_transform(self.cfg)
        self.names = load_names()
        self.device = torch.device(self.cfg["device"])

    def predict(self, data: bytes, explain: bool = True) -> dict:
        img = load_and_validate(data, self.cfg)
        x = self.tf(img).unsqueeze(0).to(self.device)

        with torch.no_grad():
            probs = torch.softmax(self.model(x), dim=1)[0]

        top = torch.topk(probs, min(3, len(probs)))
        classes = self.cfg["class_names"]

        # কারণ এবং সমাধান যুক্ত করে ranked লিস্ট তৈরি করা হচ্ছে
        ranked = []
        for p, i in zip(top.values, top.indices):
            class_key = classes[i]
            disease_data = disease_info.get(
                class_key, {"cause": "তথ্য পাওয়া যায়নি", "solution": "তথ্য পাওয়া যায়নি"})

            ranked.append({
                "class_key": class_key,
                "confidence": round(float(p), 4),
                "name": describe(class_key, self.names),
                "cause": disease_data["cause"],
                "solution": disease_data["solution"]
            })

        unc = uncertainty.compute(probs, self.cfg)
        mc = uncertainty.mc_dropout(
            self.model, x, self.cfg["mc_dropout_passes"])
        if mc:
            unc["mc_dropout_std_top"] = round(mc["std_top"], 4)

        result = {
            "model_version": self.cfg["model_version"],
            "prediction": ranked[0],
            "alternatives": ranked[1:],
            "uncertainty": unc,
            "status": unc["status"],
            "explainability": {}
        }

        if explain:
            cam = explainability.grad_cam(self.model, x, int(top.indices[0]))
            result["explainability"] = {
                "grad_cam": {
                    "available": True,
                    "target": "cnn_branch_last_block",
                    "heatmap_png_base64": explainability.heatmap_png_b64(cam, self.cfg["input_size"]),
                    "disclaimer": "Shows regions that influenced the CNN branch; not proof of cause."
                },
                "attention_rollout": explainability.attention_rollout_unavailable()
            }

        return result

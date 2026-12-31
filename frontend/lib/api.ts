export const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001/api/v1";
export const getToken = () => (typeof window !== "undefined" ? localStorage.getItem("token") : null);
export type ApiError = { status: number; detail: any };

export async function api<T = any>(path: string, opts: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { ...(opts.headers as Record<string, string>) };
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  const r = await fetch(API + path, { ...opts, headers });
  if (!r.ok) {
    let detail: any = null;
    try { detail = (await r.json()).detail; } catch {}
    throw { status: r.status, detail } as ApiError;
  }
  return (r.status === 204 ? null : await r.json()) as T;
}
export function errText(e: any, lang: "bn" | "en"): string {
  const d = e?.detail;
  if (d && typeof d === "object" && !Array.isArray(d)) return (lang === "bn" ? d.message_bn : d.message_en) || JSON.stringify(d);
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x.msg).join(", ");
  return lang === "bn" ? "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।" : "Something went wrong. Please try again.";
}

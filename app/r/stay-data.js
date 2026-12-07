import "server-only";

export const codePattern = /^[a-z0-9][a-z0-9-]{2,62}$/i;
export const tokenPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export async function stayRpc(name, payload) {
  const base = process.env.VIP_STAY_SUPABASE_URL;
  const key = process.env.VIP_STAY_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) throw new Error("VIP Stay is not configured.");
  const response = await fetch(base.replace(/\/$/, "") + "/rest/v1/rpc/" + name, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("VIP Stay data is unavailable.");
  return response.json();
}

export function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export const baliToday = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Makassar" }).format(new Date());

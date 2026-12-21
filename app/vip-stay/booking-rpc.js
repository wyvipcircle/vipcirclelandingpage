export async function bookingRpc(rpc, details, timeout = 8000) {
  const base = process.env.VIP_BOOKINGS_SUPABASE_URL;
  const key = process.env.VIP_BOOKINGS_SUPABASE_SECRET_KEY;
  if (!base || !key) throw new Error("VIPCIRCLE booking database is unavailable.");

  const headers = { apikey: key, "Content-Type": "application/json" };
  if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
  const response = await fetch(new URL(`/rest/v1/rpc/${rpc}`, base), {
    method: "POST", headers, signal: AbortSignal.timeout(timeout), cache: "no-store",
    body: JSON.stringify(details),
  });
  if (!response.ok) throw new Error(`VIPCIRCLE booking database rejected the request (${response.status}).`);
  return response.json();
}

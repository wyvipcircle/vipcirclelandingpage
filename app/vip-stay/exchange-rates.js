import "server-only";

import { linePrice } from "./pricing";

const quotes = ["USD", "EUR", "AUD", "GBP", "SGD", "MYR", "CAD", "NZD", "CHF"];
const endpoint = "https://api.frankfurter.dev/v2/rates?base=IDR&quotes=" + quotes.join(",") + "&providers=ECB";

export async function stayExchangeRates(rates) {
  if (!rates.some((rate) => quotes.includes(linePrice(rate, 1)?.currency))) return {};
  try {
    const response = await fetch(endpoint, { next: { revalidate: 900 }, signal: AbortSignal.timeout(3500) });
    if (!response.ok) return {};
    const values = await response.json();
    return Object.fromEntries(values.flatMap(({ base, quote, rate }) =>
      base === "IDR" && quotes.includes(quote) && Number.isFinite(rate) && rate > 0 ? [[quote, 1 / rate]] : []));
  } catch {
    return {};
  }
}

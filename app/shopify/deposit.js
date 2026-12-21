import { money } from "../vip-stay/pricing";

export function depositPrice(cents, percent) {
  if (!Number.isSafeInteger(cents) || cents < 200 || cents % 100 ||
      !Number.isInteger(percent) || percent < 1 || percent > 99) return null;
  const total = cents / 100;
  const deposit = Math.min(total - 1, Math.max(1, Math.round(total * percent / 100)));
  return { total, deposit, balance: total - deposit };
}

export function depositSummary(cents, percent) {
  const split = depositPrice(cents, percent);
  return split && {
    dueNow: money({ currency: "IDR", cents: split.deposit * 100 }),
    dueToPartner: money({ currency: "IDR", cents: split.balance * 100 }),
  };
}

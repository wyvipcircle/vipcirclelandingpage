import { money } from "../vip-stay/pricing";

export function depositPrice(cents, percent) {
  if (!Number.isSafeInteger(cents) || cents < 200 || cents % 100 ||
      !Number.isInteger(percent) || percent < 1 || percent > 99) return null;
  const total = cents / 100;
  const deposit = Math.min(total - 1, Math.max(1, Math.round(total * percent / 100)));
  return { total, deposit, balance: total - deposit };
}

export const LIFESTYLE_DEPOSIT_PERCENT = 15;

export function lifestyleDepositPrice(experienceCents, driverCents, vendorPercent) {
  const experience = depositPrice(experienceCents, vendorPercent ?? LIFESTYLE_DEPOSIT_PERCENT);
  const driver = driverCents === 0 ? { total: 0, deposit: 0 } : depositPrice(driverCents, LIFESTYLE_DEPOSIT_PERCENT);
  if (!experience || !driver) return null;
  const total = experience.total + driver.total;
  const deposit = experience.deposit + driver.deposit;
  return { total, deposit, balance: total - deposit, experience, driver };
}

export function stayDepositPrice(prices, addOns, stayPercent, extraPercent = stayPercent) {
  if (prices.some((price) => price?.currency !== "IDR")) return null;
  const accommodation = depositPrice(prices[0]?.cents, stayPercent);
  if (!accommodation) return null;
  const addOnDeposits = addOns.map((item, index) => {
    const cents = prices[index + 1]?.cents;
    if (cents === 0) return { total: 0, deposit: 0 };
    return depositPrice(cents, item.depositPercent ?? (item.category ? LIFESTYLE_DEPOSIT_PERCENT : extraPercent));
  });
  if (addOnDeposits.some((split) => !split)) return null;
  const total = accommodation.total + addOnDeposits.reduce((sum, item) => sum + item.total, 0);
  const deposit = accommodation.deposit + addOnDeposits.reduce((sum, item) => sum + item.deposit, 0);
  return { total, deposit, balance: total - deposit, accommodation, addOnDeposits };
}

export function depositSummary(split) {
  return split && {
    dueNow: money({ currency: "IDR", cents: split.deposit * 100 }),
    dueToPartner: money({ currency: "IDR", cents: split.balance * 100 }),
  };
}

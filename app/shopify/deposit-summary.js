import { depositSummary } from "./deposit";

export function DepositSummary({ cents, percent, partnerLabel, balanceNote }) {
  const summary = depositSummary(cents, percent);
  if (!summary) return null;
  return <>
    <dl className="booking-summary-facts booking-deposit" aria-label="Payment breakdown">
    <div><dt>Deposit to VIPCIRCLE today</dt><dd>{summary.dueNow}</dd></div>
    <div><dt>Balance payable to {partnerLabel}</dt><dd>{summary.dueToPartner}</dd></div>
    </dl>
    {balanceNote && <p className="review-payment-note">{balanceNote}</p>}
  </>;
}

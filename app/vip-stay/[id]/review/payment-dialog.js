"use client";

import { useRef, useState } from "react";
import { StayIcon } from "../../../stay-icon";

export function PaymentDialog({ property, amount, available, beforeOpen }) {
  const dialog = useRef(null);
  const [method, setMethod] = useState("Card");
  const [finished, setFinished] = useState(false);

  function open() {
    if (beforeOpen && !beforeOpen()) return;
    setFinished(false);
    setMethod("Card");
    dialog.current.showModal();
  }

  return <>
    <button type="button" className="button review-send" onClick={open} disabled={!available}>
      Pay {amount} <StayIcon name="arrow" />
    </button>
    <dialog className="review-payment" ref={dialog} aria-labelledby="review-payment-title">
      <header>
        <h2 id="review-payment-title">Complete payment</h2>
        <button type="button" aria-label="Close payment" onClick={() => dialog.current.close()}><StayIcon name="close" /></button>
      </header>
      <div className="review-payment-body">
        <div className="review-payment-amount"><span>{property}</span><strong>{amount}</strong></div>
        <p className="review-payment-disclosure">Payment demonstration. No charge or reservation is made.</p>
        {finished ? <div className="review-payment-finished" role="status" tabIndex={-1} ref={(node) => node?.focus()}>
          <StayIcon name="check" />
          <h3>Payment simulation complete</h3>
          <p>{method} · {amount}</p>
          <button type="button" className="button review-send" onClick={() => dialog.current.close()}>Back to booking</button>
        </div> : <>
          <fieldset className="review-payment-methods">
            <legend>Payment method</legend>
            <div>
              {["Apple Pay", "Link", "Card"].map((option) => <label key={option}>
                <input name="demo-payment-method" type="radio" checked={method === option}
                  onChange={() => setMethod(option)} />
                <span>{option}</span>
              </label>)}
            </div>
          </fieldset>
          {method === "Card" ? <dl className="review-payment-card" aria-label="Demo card information">
            <div><dt>Card number</dt><dd>•••• •••• •••• 4242</dd></div>
            <div><dt>Expiry date</dt><dd>MM / YY</dd></div>
            <div><dt>Security code</dt><dd>•••</dd></div>
            <div><dt>Cardholder name</dt><dd>Demo cardholder</dd></div>
          </dl> : <p className="review-wallet-note">{method} selected for this demonstration.</p>}
          <button type="button" className="button review-send" onClick={() => setFinished(true)}>
            Simulate payment <StayIcon name="arrow" />
          </button>
        </>}
      </div>
    </dialog>
  </>;
}

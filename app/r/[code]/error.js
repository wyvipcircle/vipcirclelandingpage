"use client";

export default function StayError({ reset }) {
  return <main className="stay-error-page stay-main stay-wrap">
    <h1>VIP Stay is temporarily unavailable</h1>
    <p>Try opening this stay again in a moment.</p>
    <button className="stay-hero-action" type="button" onClick={reset}>Try again</button>
  </main>;
}

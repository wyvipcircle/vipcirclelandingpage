"use client";

import { useEffect } from "react";

export function ReferralVisit({ code, type }) {
  useEffect(() => {
    void fetch(`/r/${encodeURIComponent(code)}/booking`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "visit", type }),
    }).catch(() => {});
  }, [code, type]);
  return null;
}

"use client";

import { useState } from "react";

export function HeroImageRemoval({ name }) {
  const [remove, setRemove] = useState(false);

  return (
    <div className="cms-image-removal" data-pending-removal={remove || undefined}>
      <input type="hidden" name={`${name}-remove`} value={remove ? "on" : ""} />
      <button type="button" className="cms-button cms-button-small" onClick={() => setRemove(!remove)}>
        {remove ? "Undo remove hero image" : "Remove hero image"}
      </button>
      {remove && <small role="status">The current image will be removed when you publish.</small>}
    </div>
  );
}

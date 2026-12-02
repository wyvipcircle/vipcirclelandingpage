"use client";

import { useActionState, startTransition } from "react";

export function AdminForm({ action, children, label, busyLabel = "Saving…", editor = false }) {
  const [state, submit, busy] = useActionState(action, {});

  return (
    <form
      action={submit}
      className="cms-form"
      noValidate={editor}
      onSubmit={editor ? (event) => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        startTransition(() => submit(values));
      } : undefined}
    >
      {children}
      {state?.error && <p role="alert" className="cms-error">{state.error}</p>}
      {state?.success && <p role="status" className="cms-success">{state.success}</p>}
      <button type="submit" className="cms-primary" disabled={busy}>{busy ? busyLabel : label}</button>
    </form>
  );
}

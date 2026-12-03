"use client";

import { useActionState, startTransition } from "react";
import { Icon } from "./dashboard-icons";

export function AdminForm({
  action, children, label, busyLabel = "Saving…", editor = false, icon, danger = false,
}) {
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
      <button type="submit" className={danger ? "cms-button cms-danger" : "cms-button cms-primary"} disabled={busy}>
        {icon && <Icon name={icon} />}{busy ? busyLabel : label}
      </button>
    </form>
  );
}

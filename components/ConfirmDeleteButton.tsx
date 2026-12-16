"use client";
import { useTransition } from "react";

/** One click plus a browser confirmation; shows the server's error, if any. */
export default function ConfirmDeleteButton({ action, confirmText, label, variant = "danger", busyLabel = "Deleting…" }: { action: () => Promise<{ error?: string; ok?: string } | void>; confirmText: string; label: string; variant?: "danger" | "navy"; busyLabel?: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className={`btn btn-sm btn-${variant}`}
      disabled={pending}
      onClick={() => {
        if (!window.confirm(confirmText)) return;
        start(async () => {
          const r = await action();
          if (r && r.error) window.alert(r.error);
          else if (r && r.ok) window.alert(r.ok);
        });
      }}
    >
      {pending ? busyLabel : label}
    </button>
  );
}

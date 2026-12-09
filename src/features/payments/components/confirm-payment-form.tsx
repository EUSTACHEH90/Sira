"use client";

import { useActionState } from "react";
import { confirmPaymentAction, type PayState } from "@/features/booking/actions";

const initialState: PayState = {};

export function ConfirmPaymentForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(confirmPaymentAction, initialState);

  return (
    <form action={action} className="mt-4">
      <input type="hidden" name="token" value={token} />
      {state.error && (
        <p role="alert" className="mb-3 rounded-xl bg-danger/10 p-3 text-sm font-medium text-danger">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent px-6 font-bold text-deep shadow-md transition hover:-translate-y-0.5 disabled:opacity-60"
      >
        {pending ? "Validation…" : "Simuler la validation sur mon téléphone"}
      </button>
    </form>
  );
}
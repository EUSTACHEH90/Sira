"use client";

import { useActionState, useState } from "react";
import { startPaymentAction, type PayState } from "@/features/booking/actions";
import { OPERATORS } from "@/features/payments/operators";

type Props = { token: string; defaultPhone: string; totalLabel: string };

const initialState: PayState = {};

export function PaymentForm({ token, defaultPhone, totalLabel }: Props) {
  const [state, action, pending] = useActionState(startPaymentAction, initialState);
  const [operator, setOperator] = useState("");
  const [phone, setPhone] = useState(defaultPhone);

  return (
    <form action={action} noValidate>
      <input type="hidden" name="token" value={token} />

      <fieldset>
        <legend className="text-sm font-bold">Votre opérateur Mobile Money</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {OPERATORS.map((o) => (
            <label
              key={o.id}
              className="flex min-h-14 cursor-pointer items-center justify-center rounded-xl border-2 border-line bg-surface p-3 text-center font-bold transition hover:border-brand has-[:checked]:border-brand has-[:checked]:bg-brand/10 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-accent/60"
            >
              <input
                type="radio"
                name="operator"
                value={o.id}
                checked={operator === o.id}
                onChange={() => setOperator(o.id)}
                className="sr-only"
              />
              {o.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <label htmlFor="pay-phone" className="mb-1.5 block text-sm font-bold">
          Numéro Mobile Money
        </label>
        <input
          id="pay-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="70 12 34 56"
          className="h-12 w-full rounded-xl border-2 border-line bg-surface px-3 text-base font-medium transition focus:border-brand focus:outline-none"
        />
        <p className="mt-1.5 text-sm text-muted">Le numéro du compte qui va payer.</p>
      </div>

      {state.error && (
        <p role="alert" className="mt-4 rounded-xl bg-danger/10 p-3 text-sm font-medium text-danger">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-6 font-bold text-brand-ink shadow-md transition hover:bg-brand/90 disabled:opacity-60"
      >
        {pending ? "Envoi de la demande…" : `Payer ${totalLabel}`}
      </button>
    </form>
  );
}
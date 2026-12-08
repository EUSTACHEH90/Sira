import Link from "next/link";
import type { ComponentProps } from "react";

const variants = {
  primary: "bg-brand text-brand-ink hover:bg-brand/90",
  secondary: "border border-line bg-surface text-ink hover:border-brand",
} as const;

type Props = ComponentProps<typeof Link> & { variant?: keyof typeof variants };

// min-h-11 = 44 px : zone tactile confortable sur mobile
export function ButtonLink({ variant = "primary", className = "", ...props }: Props) {
  return (
    <Link
      className={`inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2.5 text-base font-semibold transition ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
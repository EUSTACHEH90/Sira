import { companyColor, initials } from "@/lib/company";

export function CompanyMark({ name, slug, className = "size-14" }: { name: string; slug: string; className?: string }) {
  const mark = initials(name);
  const text = mark.length >= 4 ? "text-xs" : mark.length === 3 ? "text-sm" : "text-xl";
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-2xl font-extrabold text-white shadow-sm ${text} ${className}`}
      style={{ backgroundColor: companyColor(slug) }}
    >
      {mark}
    </span>
  );
}
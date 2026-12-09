import { CompanyMark } from "@/components/ui/company-mark";
import { formatDate, formatTime } from "@/lib/format";

type Props = {
  companyName: string;
  companySlug: string;
  fromName: string;
  toName: string;
  departureAt: Date;
  className?: string;
};

export function TripSummary({ companyName, companySlug, fromName, toName, departureAt, className = "" }: Props) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <CompanyMark name={companyName} slug={companySlug} className="size-14" />
      <div className="min-w-0">
        <p className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
          {fromName} <span aria-hidden="true">→</span>
          <span className="sr-only"> vers </span> {toName}
        </p>
        <p className="mt-1 opacity-80 first-letter:uppercase">
          {formatDate(departureAt)} à {formatTime(departureAt)} · {companyName}
        </p>
      </div>
    </div>
  );
}
import { CompanyMark } from "@/components/ui/company-mark";
import { QrCode } from "@/components/ui/qr-code";
import { SaveQrButton } from "@/features/booking/components/save-qr-button";
import { formatDate, formatTime, formatXof } from "@/lib/format";
import { qrModel } from "@/lib/qr";
import { qrPayload } from "@/lib/tokens";

type Props = {
  companyName: string;
  companySlug: string;
  fromName: string;
  toName: string;
  departureAt: Date;
  seatNumber: number;
  passengerName: string;
  ticketCode: string;
  priceXof: number;
  demo: boolean;
};

export function TicketCard(p: Props) {
  const { size, d } = qrModel(qrPayload(p.ticketCode));
  const when = `${formatDate(p.departureAt)} à ${formatTime(p.departureAt)}`;

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-surface shadow-lg print:break-inside-avoid print:shadow-none">
      {p.demo && (
        <p className="bg-accent/30 px-4 py-1.5 text-center text-xs font-bold text-deep">
          Billet de démonstration, non valable pour voyager
        </p>
      )}
      <div className="flex items-center justify-between gap-3 bg-brand px-6 py-4 text-brand-ink">
        <span className="flex items-center gap-3">
          <CompanyMark name={p.companyName} slug={p.companySlug} className="size-10 !bg-white/20" />
          <span className="font-bold">{p.companyName}</span>
        </span>
        <span className="font-display text-lg font-extrabold">Billet de car</span>
      </div>

      <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <p className="font-display text-3xl font-extrabold leading-tight">
            {p.fromName} <span aria-hidden="true" className="text-brand">→</span>
            <span className="sr-only"> vers </span> {p.toName}
          </p>
          <p className="mt-1 text-muted first-letter:uppercase">{when}</p>

          <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <div className="col-span-2">
              <dt className="text-muted">Passager</dt>
              <dd className="text-lg font-bold">{p.passengerName}</dd>
            </div>
            <div>
              <dt className="text-muted">Place</dt>
              <dd className="text-2xl font-extrabold text-brand">{p.seatNumber}</dd>
            </div>
            <div>
              <dt className="text-muted">Prix</dt>
              <dd className="text-lg font-bold">{formatXof(p.priceXof)}</dd>
            </div>
          </dl>
        </div>

        <div className="border-t-2 border-dashed border-line pt-6 text-center sm:border-l-2 sm:border-t-0 sm:pl-6 sm:pt-0">
          <QrCode
            size={size}
            d={d}
            label={`QR code du billet ${p.ticketCode}`}
            className="mx-auto size-44 rounded-xl border border-line"
          />
          <p className="mt-3 font-mono text-sm font-bold tracking-wider">{p.ticketCode}</p>
          <div className="mt-3">
            <SaveQrButton
              size={size}
              d={d}
              filename={`billet-sira-place-${p.seatNumber}.png`}
              lines={[
                p.ticketCode,
                `${p.fromName} → ${p.toName}`,
                when,
                `Place ${p.seatNumber} · ${p.passengerName}`,
              ]}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
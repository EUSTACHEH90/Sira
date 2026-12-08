const QR = [
  "11111110101",
  "10000010011",
  "10111010110",
  "10111010001",
  "10111010111",
  "10000010100",
  "11111110101",
  "00000000010",
  "11010110111",
  "01101001010",
  "10110111001",
];

export function TicketPreview({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <div className="rotate-3 overflow-hidden rounded-3xl bg-white text-deep shadow-2xl ring-1 ring-black/5">
        <div className="flex items-center justify-between bg-brand px-6 py-4 text-brand-ink">
          <span className="font-display text-lg font-extrabold">Sira</span>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">Billet d’exemple</span>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted">Départ</p>
              <p className="font-display text-2xl font-extrabold">Ouaga</p>
              <p className="text-sm font-bold text-brand">06:00</p>
            </div>
            <div className="flex flex-1 items-center">
              <span className="size-2.5 rounded-full border-2 border-brand" />
              <span className="h-0 flex-1 border-t-2 border-dashed border-line" />
              <span className="size-2.5 rounded-full bg-brand" />
            </div>
            <div className="text-right">
              <p className="text-xs text-muted">Arrivée</p>
              <p className="font-display text-2xl font-extrabold">Bobo</p>
              <p className="text-sm font-bold text-brand">13:00</p>
            </div>
          </div>

          <div className="my-5 border-t-2 border-dashed border-line" />

          <div className="flex items-end justify-between gap-4">
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-xs text-muted">Passager</dt>
                <dd className="font-bold">Prénom Nom</dd>
              </div>
              <div className="flex gap-6">
                <div>
                  <dt className="text-xs text-muted">Place</dt>
                  <dd className="font-bold">14</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Prix</dt>
                  <dd className="font-bold">7 000 F CFA</dd>
                </div>
              </div>
            </dl>
            <svg viewBox="0 0 11 11" className="size-20 shrink-0" shapeRendering="crispEdges">
              {QR.flatMap((row, y) =>
                [...row].map((cell, x) =>
                  cell === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#06331f" /> : null,
                ),
              )}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
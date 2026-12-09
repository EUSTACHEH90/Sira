"use client";

import { buildSeatRows, seatPosition } from "@/features/booking/seat-layout";

type Props = {
  totalSeats: number;
  taken: ReadonlySet<number>;
  selected: readonly number[];
  maxReached: boolean;
  onToggle: (seat: number) => void;
};

function SeatButton({
  seat,
  taken,
  selected,
  locked,
  onToggle,
}: {
  seat: number;
  taken: boolean;
  selected: boolean;
  locked: boolean;
  onToggle: (seat: number) => void;
}) {
  const label = taken
    ? "occupée"
    : selected
      ? "sélectionnée"
      : locked
        ? "libre, maximum de places atteint"
        : "libre";

  const style = taken
    ? "cursor-not-allowed border-transparent bg-line text-muted/70 line-through"
    : selected
      ? "border-brand bg-brand text-brand-ink shadow-md"
      : locked
        ? "cursor-not-allowed border-line bg-surface text-muted/50"
        : "border-line bg-surface hover:border-brand hover:bg-brand/5";

  return (
    <button
      type="button"
      onClick={() => onToggle(seat)}
      disabled={taken || locked}
      aria-pressed={selected}
      aria-label={`Place ${seat}, ${seatPosition(seat)}, ${label}`}
      className={`grid h-11 w-full min-w-0 place-items-center rounded-xl border-2 text-sm font-bold transition ${style}`}
    >
      {seat}
    </button>
  );
}

export function SeatMap({ totalSeats, taken, selected, maxReached, onToggle }: Props) {
  const rows = buildSeatRows(totalSeats);

  const cell = (seat: number | undefined, key: string) =>
    seat === undefined ? (
      <span key={key} />
    ) : (
      <SeatButton
        key={key}
        seat={seat}
        taken={taken.has(seat)}
        selected={selected.includes(seat)}
        locked={maxReached && !selected.includes(seat)}
        onToggle={onToggle}
      />
    );

  return (
    <div
      role="group"
      aria-label="Plan du car"
      className="mx-auto w-full max-w-xs rounded-[2rem] border-2 border-line bg-surface p-4 pt-3 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between border-b-2 border-dashed border-line pb-3">
        <span className="text-xs font-bold text-muted">Avant du car</span>
        <span
          aria-hidden="true"
          title="Chauffeur"
          className="grid size-9 place-items-center rounded-full border-2 border-line text-muted"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="2" />
            <path d="M12 14v7M10 11.5 3.5 10M14 11.5 20.5 10" />
          </svg>
        </span>
      </div>

      <div className="space-y-2">
        {rows.map((row) => (
          <div key={row.left[0]} className="grid grid-cols-[1fr_1fr_1.25rem_1fr_1fr] items-center gap-2">
            {cell(row.left[0], `${row.left[0]}-a`)}
            {cell(row.left[1], `${row.left[0]}-b`)}
            <span aria-hidden="true" />
            {cell(row.right[0], `${row.left[0]}-c`)}
            {cell(row.right[1], `${row.left[0]}-d`)}
          </div>
        ))}
      </div>
    </div>
  );
}
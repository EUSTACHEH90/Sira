import { formatTime, hourInBf } from "@/lib/format";
import type { TripItem } from "./types";

type Row = {
  id: number;
  departureAt: Date;
  priceXof: number;
  seatsLeft: number;
  companyName: string;
  companySlug: string;
};

export function toTripItem(row: Row): TripItem {
  return {
    id: row.id,
    iso: row.departureAt.toISOString(),
    time: formatTime(row.departureAt),
    hour: hourInBf(row.departureAt),
    priceXof: row.priceXof,
    seatsLeft: Math.max(0, row.seatsLeft),
    companyName: row.companyName,
    companySlug: row.companySlug,
  };
}
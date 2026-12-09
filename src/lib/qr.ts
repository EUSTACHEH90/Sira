import { create } from "qrcode";

/** Matrice du QR code sous forme d'un tracé SVG : un carré 1x1 par module sombre. */
export function qrModel(text: string): { size: number; d: string } {
  const qr = create(text, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let d = "";
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (data[row * size + col]) d += `M${col} ${row}h1v1h-1z`;
    }
  }
  return { size, d };
}
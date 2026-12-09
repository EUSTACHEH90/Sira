"use client";

type Props = { size: number; d: string; filename: string; lines: string[] };

function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, start: number, weight: string) {
  let px = start;
  do {
    ctx.font = `${weight} ${px}px system-ui, sans-serif`;
    px -= 2;
  } while (ctx.measureText(text).width > maxWidth && px > 16);
}

export function SaveQrButton({ size, d, filename, lines }: Props) {
  function save() {
    const pad = 4;
    const scale = Math.ceil(900 / (size + pad * 2));
    const side = (size + pad * 2) * scale;
    const height = side + 30 + lines.length * 60;

    const canvas = document.createElement("canvas");
    canvas.width = side;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, side, height);

    ctx.save();
    ctx.translate(pad * scale, pad * scale);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#06331f";
    ctx.fill(new Path2D(d));
    ctx.restore();

    ctx.fillStyle = "#06331f";
    ctx.textAlign = "center";
    lines.forEach((line, i) => {
      fit(ctx, line, side - 60, i === 0 ? 48 : 36, i === 0 ? "bold" : "normal");
      ctx.fillText(line, side / 2, side + 20 + (i + 1) * 56);
    });

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, "image/png");
  }

  return (
    <button
      type="button"
      onClick={save}
      className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-brand px-4 text-sm font-bold text-brand transition hover:bg-brand hover:text-brand-ink print:hidden"
    >
      Enregistrer le QR code
    </button>
  );
}
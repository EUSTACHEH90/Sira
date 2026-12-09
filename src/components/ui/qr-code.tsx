type Props = { size: number; d: string; label: string; className?: string };

export function QrCode({ size, d, label, className = "" }: Props) {
  const pad = 4; // marge blanche : nécessaire pour la lecture
  const view = size + pad * 2;
  return (
    <svg viewBox={`0 0 ${view} ${view}`} role="img" aria-label={label} shapeRendering="crispEdges" className={className}>
      <rect width={view} height={view} fill="#ffffff" />
      <path d={d} transform={`translate(${pad} ${pad})`} fill="#06331f" />
    </svg>
  );
}
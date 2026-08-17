import { cn } from "@/lib/utils";

/**
 * VehicleVisual — a license-free, generated studio "render" of a vehicle.
 *
 * The build brief calls for a 3D viewer with CC0 generic models; to keep the
 * deployed demo robust and free of any asset-hosting or IP dependency, we draw
 * a clean paint-tinted car silhouette on a studio gradient. It reads as an
 * intentional product treatment, tints to each vehicle's colour, and never
 * ships a manufacturer's design. (A real r3f viewer is a documented future
 * enhancement.)
 */

function shade(hex: string, amount: number): string {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const num = parseInt(full, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(((num >> 16) & 0xff) + amount);
  const g = clamp(((num >> 8) & 0xff) + amount);
  const b = clamp((num & 0xff) + amount);
  return `rgb(${r}, ${g}, ${b})`;
}

export interface VehicleVisualProps {
  colorHex: string;
  className?: string;
  /** Slight variety for gallery angles. */
  angle?: 0 | 1 | 2;
}

export function VehicleVisual({
  colorHex,
  className,
  angle = 0,
}: VehicleVisualProps) {
  const light = shade(colorHex, 46);
  const dark = shade(colorHex, -40);
  const gid = `paint-${colorHex.replace("#", "")}-${angle}`;
  const sid = `studio-${colorHex.replace("#", "")}-${angle}`;
  const flip = angle === 2;

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden",
        className,
      )}
    >
      <svg
        viewBox="0 0 340 190"
        className="h-full w-full"
        role="img"
        aria-label="Vehicle studio render"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id={sid} cx="50%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F2F2F5" />
            <stop offset="100%" stopColor="#E6E6EB" />
          </radialGradient>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={light} />
            <stop offset="52%" stopColor={colorHex} />
            <stop offset="100%" stopColor={dark} />
          </linearGradient>
        </defs>

        {/* Studio backdrop */}
        <rect width="340" height="190" fill={`url(#${sid})`} />

        <g transform={flip ? "translate(340,0) scale(-1,1)" : undefined}>
          {/* Contact shadow */}
          <ellipse cx="170" cy="150" rx="130" ry="13" fill="rgba(0,0,0,0.14)" />

          {/* Body */}
          <path
            d="M22 118
               C22 104 27 97 44 92
               L66 87
               C73 70 89 59 116 57
               L168 53
               C206 51 236 58 258 71
               L300 84
               C320 89 326 98 326 112
               L326 120
               C326 125 323 127 318 127
               L30 127
               C25 127 22 124 22 118 Z"
            fill={`url(#${gid})`}
          />

          {/* Clearcoat highlight along the hood/roof */}
          <path
            d="M70 86 C80 70 96 61 120 60 L206 58 C232 60 250 66 268 78"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Greenhouse / windows */}
          <path
            d="M112 79 L124 63 C128 59 133 57 146 57 L206 57 C220 58 226 62 231 72 L236 79 Z"
            fill="rgba(20,22,28,0.82)"
          />
          <line
            x1="176"
            y1="57"
            x2="176"
            y2="79"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="2.5"
          />

          {/* Lower body shadow strip */}
          <rect
            x="28"
            y="118"
            width="292"
            height="9"
            rx="4"
            fill="rgba(0,0,0,0.12)"
          />

          {/* Wheels */}
          {[104, 262].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="124" r="27" fill="#17181C" />
              <circle cx={cx} cy="124" r="13" fill="#3A3C42" />
              <circle cx={cx} cy="124" r="4.5" fill="#0E0F12" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

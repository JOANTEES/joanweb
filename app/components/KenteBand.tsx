import { useId } from "react";

/**
 * Woven kente band drawn as SVG (no image download).
 *
 * Built like real kente: narrow woven strips sewn edge to edge. Each strip
 * alternates a long warp-faced section (fine stripes running along the strip)
 * with a weft-faced block carrying a motif. Neighbouring strips are offset so
 * the blocks stagger. A thread texture, noise and per-strip shading sit on
 * top so it reads as cloth rather than flat vector shapes.
 */
type KenteBandProps = {
  className?: string;
  /** Rendered height of one strip in px (band is two strips tall). */
  strip?: number;
};

// Slightly muted, dyed-thread palette
const GOLD = "#E3A91C";
const GOLD_LIGHT = "#F6C844";
const GREEN = "#0F6B3B";
const RED = "#C8142F";
const BLACK = "#121010";

const TILE_W = 300; // one repeat along a strip
const STRIP_H = 60; // design units

/** Long warp-faced section: stripes run along the strip (horizontal). */
function WarpSection({ x, y, w }: { x: number; y: number; w: number }) {
  const stripes: Array<[number, number, string]> = [
    [0, 4, BLACK],
    [4, 6, GREEN],
    [10, 8, GOLD],
    [18, 3, RED],
    [21, 5, GOLD_LIGHT],
    [26, 8, BLACK],
    [34, 5, GOLD_LIGHT],
    [39, 3, RED],
    [42, 8, GOLD],
    [50, 6, GREEN],
    [56, 4, BLACK],
  ];
  return (
    <g>
      {stripes.map(([sy, h, c], i) => (
        <rect key={i} x={x} y={y + sy} width={w} height={h} fill={c} />
      ))}
      {/* hairline accents inside the black centre stripe */}
      <rect x={x} y={y + 29.5} width={w} height={1} fill={GOLD} opacity={0.8} />
    </g>
  );
}

/** Weft-faced block: bars across the strip plus a woven diamond motif. */
function WeftBlock({ x, y }: { x: number; y: number }) {
  const W = 120;
  const cx = x + W / 2;
  const cy = y + STRIP_H / 2;
  return (
    <g>
      <rect x={x} y={y} width={W} height={STRIP_H} fill={GREEN} />
      {/* framing bars */}
      {[
        [0, 5, BLACK],
        [5, 4, GOLD_LIGHT],
        [9, 6, RED],
        [15, 3, GOLD],
        [W - 18, 3, GOLD],
        [W - 15, 6, RED],
        [W - 9, 4, GOLD_LIGHT],
        [W - 5, 5, BLACK],
      ].map(([bx, bw, c], i) => (
        <rect
          key={i}
          x={x + (bx as number)}
          y={y}
          width={bw as number}
          height={STRIP_H}
          fill={c as string}
        />
      ))}
      {/* centre field */}
      <rect x={x + 22} y={y + 6} width={W - 44} height={STRIP_H - 12} fill={BLACK} />
      {/* stepped diamond motif (woven look: built from small squares) */}
      {[-3, -2, -1, 0, 1, 2, 3].map((dx) =>
        [-3, -2, -1, 0, 1, 2, 3].map((dy) => {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d > 3) return null;
          const fill = d === 3 ? GOLD_LIGHT : d === 2 ? RED : d === 1 ? GOLD : GREEN;
          return (
            <rect
              key={`${dx}${dy}`}
              x={cx + dx * 6 - 3}
              y={cy + dy * 6 - 3}
              width={6}
              height={6}
              fill={fill}
            />
          );
        })
      )}
      {/* small side diamonds */}
      {[-1, 1].map((side) => (
        <g key={side}>
          <rect x={cx + side * 30 - 3} y={cy - 9} width={6} height={6} fill={GOLD} />
          <rect x={cx + side * 30 - 9} y={cy - 3} width={6} height={6} fill={GOLD} />
          <rect x={cx + side * 30 + 3} y={cy - 3} width={6} height={6} fill={GOLD} />
          <rect x={cx + side * 30 - 3} y={cy + 3} width={6} height={6} fill={GOLD} />
          <rect x={cx + side * 30 - 3} y={cy - 3} width={6} height={6} fill={RED} />
        </g>
      ))}
    </g>
  );
}

/** One full repeat of a strip starting at x. */
function Strip({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <WarpSection x={x} y={y} w={TILE_W - 120} />
      <WeftBlock x={x + TILE_W - 120} y={y} />
    </g>
  );
}

export default function KenteBand({ className = "", strip = 34 }: KenteBandProps) {
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `${name}-${uid}`;
  const scale = strip / STRIP_H;
  const total = strip * 2;
  const edge = 4;
  return (
    <div
      aria-hidden
      className={`relative w-full overflow-hidden shadow-[0_-12px_30px_-10px_rgba(0,0,0,0.8)] ${className}`}
      style={{ height: total + edge * 2 }}
    >
      {/* Extra repeat of width lets the cloth drift one tile, then loop seamlessly */}
      <div
        className="absolute inset-y-0 left-0 animate-kente-drift motion-reduce:animate-none"
        style={
          {
            width: `calc(100% + ${TILE_W * scale}px)`,
            "--kente-shift": `-${TILE_W * scale}px`,
          } as React.CSSProperties
        }
      >
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* two strips; second is offset half a repeat so blocks stagger */}
          <pattern
            id={id("kente-cloth")}
            width={TILE_W}
            height={STRIP_H * 2}
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(0 ${edge}) scale(${scale})`}
          >
            <Strip x={0} y={0} />
            <Strip x={-TILE_W / 2} y={STRIP_H} />
            <Strip x={TILE_W / 2} y={STRIP_H} />
          </pattern>

          {/* fine thread lines (warp direction) */}
          <pattern id={id("kente-threads")} width="3" height="3" patternUnits="userSpaceOnUse">
            <rect width="3" height="1" fill="#000" opacity="0.14" />
            <rect y="1" width="3" height="1" fill="#fff" opacity="0.06" />
          </pattern>
          <pattern id={id("kente-cross")} width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="1" height="4" fill="#000" opacity="0.07" />
          </pattern>

          {/* cloth grain */}
          <filter id={id("kente-grain")} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.22 0"
            />
          </filter>

          {/* each strip bulges slightly like woven cloth */}
          <linearGradient id={id("kente-shade")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.32" />
          </linearGradient>
        </defs>

        {/* gold selvedge edges */}
        <rect width="100%" height={edge} fill={GOLD} />
        <rect y={edge - 1} width="100%" height="1" fill="#000" opacity="0.4" />

        <rect y={edge} width="100%" height={total} fill={`url(#${id("kente-cloth")})`} />
        <rect y={edge} width="100%" height={total} fill={`url(#${id("kente-threads")})`} />
        <rect y={edge} width="100%" height={total} fill={`url(#${id("kente-cross")})`} />
        <rect y={edge} width="100%" height={total} filter={`url(#${id("kente-grain")})`} />

        {/* strip shading + sewn seam */}
        <rect y={edge} width="100%" height={strip} fill={`url(#${id("kente-shade")})`} />
        <rect y={edge + strip} width="100%" height={strip} fill={`url(#${id("kente-shade")})`} />
        <rect y={edge + strip - 1} width="100%" height="2" fill="#000" opacity="0.45" />

        <rect y={edge + total} width="100%" height="1" fill="#000" opacity="0.4" />
        <rect y={edge + total + 1} width="100%" height={edge - 1} fill={GOLD} />
      </svg>
      </div>
    </div>
  );
}

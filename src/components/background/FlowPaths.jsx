import { useMemo } from "react";

/* ────────────────────────────────────────────────────────────
   BACKGROUND — flowing paths.

   Path geometry ported from "Background Paths" by @dorianbaffier
   (kokonutui.com, MIT). Adapted for this codebase:
     · no Tailwind and no motion library, so the whole thing is
       plain SVG plus three CSS keyframes;
     · the original animated 37 paths individually, but each group
       shares one identical loop. Animating an SVG <g> re-rasterises
       the whole drawing every frame, so each group rides its own
       HTML layer instead: the browser rasterises once and moves a
       composited layer. Those layers also carry a scroll-driven
       parallax, so the background is not dead on scroll;
     · the purple/pink/blue gradient is replaced by the Kora accent
       tokens, so it follows the palette and both themes;
     · honours prefers-reduced-motion, which the original does not.
   ──────────────────────────────────────────────────────────── */

const START = { x: 2400, y: 800 };
const END_X = -2400;

// Opacities and widths as published in the original component; the group
// opacity multiplier is what gives the stack its depth.
const GROUPS = [
  { name: "primary", count: 9, amplitude: 150, segments: 10, baseOpacity: 0.45, opacityStep: 0.05, baseWidth: 4, widthStep: 0.3, groupOpacity: 1 },
  { name: "secondary", count: 11, amplitude: 100, segments: 8, baseOpacity: 0.38, opacityStep: 0.04, baseWidth: 3, widthStep: 0.25, groupOpacity: 0.8 },
  { name: "accent", count: 7, amplitude: 60, segments: 6, baseOpacity: 0.3, opacityStep: 0.07, baseWidth: 2, widthStep: 0.2, groupOpacity: 0.6 },
];

function buildPath(index, position, amplitude, segments) {
  const phase = index * 0.2;
  const endY = -800 + index * 25;
  const points = [];

  for (let i = 0; i <= segments; i += 1) {
    const progress = i / segments;
    const eased = 1 - (1 - progress) ** 2;

    const baseX = START.x + (END_X - START.x) * eased;
    const baseY = START.y + (endY - START.y) * eased;

    const amplitudeFactor = 1 - eased * 0.3;
    const wave1 = Math.sin(progress * Math.PI * 3 + phase) * (amplitude * 0.7 * amplitudeFactor);
    const wave2 = Math.cos(progress * Math.PI * 4 + phase) * (amplitude * 0.3 * amplitudeFactor);
    const wave3 = Math.sin(progress * Math.PI * 2 + phase) * (amplitude * 0.2 * amplitudeFactor);

    points.push({ x: baseX * position, y: baseY + wave1 + wave2 + wave3 });
  }

  return points
    .map((point, i) => {
      if (i === 0) return `M ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
      const prev = points[i - 1];
      const tension = 0.4;
      const cp1x = prev.x + (point.x - prev.x) * tension;
      const cp2x = prev.x + (point.x - prev.x) * (1 - tension);
      return `C ${cp1x.toFixed(1)} ${prev.y.toFixed(1)}, ${cp2x.toFixed(1)} ${point.y.toFixed(1)}, ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    })
    .join(" ");
}

export default function FlowPaths({ position = 1 }) {
  const groups = useMemo(
    () =>
      GROUPS.map((group) => ({
        name: group.name,
        groupOpacity: group.groupOpacity,
        paths: Array.from({ length: group.count }, (_, i) => ({
          key: `${group.name}-${i}`,
          d: buildPath(i, position, group.amplitude, group.segments),
          opacity: Math.min(1, group.baseOpacity + i * group.opacityStep),
          width: group.baseWidth + i * group.widthStep,
        })),
      })),
    [position],
  );

  return (
    <div className="flowpaths" aria-hidden="true">
      {groups.map((group) => (
        <div className={`flowpaths__layer flowpaths__layer--${group.name}`} key={group.name}>
          <div className="flowpaths__drift">
            <svg
              className="flowpaths__svg"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              viewBox="-2400 -800 4800 1600"
              focusable="false"
            >
              <defs>
                <linearGradient id={`kora-flow-${group.name}`} x1="0%" x2="100%" y1="0%" y2="0%">
                  {/* stop-color must be a CSS declaration: var() is not resolved
                      in an XML presentation attribute. */}
                  <stop offset="0%" style={{ stopColor: "var(--flow-a)" }} />
                  <stop offset="50%" style={{ stopColor: "var(--flow-b)" }} />
                  <stop offset="100%" style={{ stopColor: "var(--flow-a)" }} />
                </linearGradient>
              </defs>
              <g opacity={group.groupOpacity}>
                {group.paths.map((path) => (
                  <path
                    key={path.key}
                    d={path.d}
                    stroke={`url(#kora-flow-${group.name})`}
                    strokeWidth={path.width}
                    strokeLinecap="round"
                    opacity={path.opacity}
                  />
                ))}
              </g>
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}

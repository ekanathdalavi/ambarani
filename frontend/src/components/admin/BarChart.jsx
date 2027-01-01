import { useState } from "react";

const W = 640;
const H = 240;
const M = { top: 12, right: 8, bottom: 30, left: 54 };

function niceMax(v) {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

// data: [{ key, label, value, tooltip }]
export default function BarChart({ data, formatValue, ariaLabel, emptyText = "No data in this period yet" }) {
  const [active, setActive] = useState(null);
  const n = data.length;
  const empty = n === 0 || data.every((d) => d.value === 0);
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const innerW = W - M.left - M.right;
  const innerH = H - M.top - M.bottom;
  const slot = innerW / Math.max(n, 1);
  const barW = Math.max(2, Math.min(40, slot * 0.7));
  const every = Math.max(1, Math.ceil(n / 8));
  const current = active !== null ? data[active] : null;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="h-auto w-full">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = M.top + innerH - t * innerH;
          return (
            <g key={t}>
              <line x1={M.left} x2={W - M.right} y1={y} y2={y} stroke="#c9a24d" strokeOpacity={t === 0 ? 0.6 : 0.2} />
              <text x={M.left - 6} y={y + 4} textAnchor="end" fontSize="11" fill="#2b2220" fillOpacity="0.6">
                {formatValue(t * max)}
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const h = (d.value / max) * innerH;
          const x = M.left + i * slot + (slot - barW) / 2;
          const isActive = active === i;
          return (
            <g key={d.key}>
              {h > 0 && (
                <rect x={x} y={M.top + innerH - h} width={barW} height={h} rx="2" fill={isActive ? "#a9852f" : "#5c1004"} />
              )}
              {/* A taller invisible area makes small bars easy to tap */}
              <rect
                x={M.left + i * slot}
                y={M.top}
                width={slot}
                height={innerH}
                fill="transparent"
                tabIndex={0}
                aria-label={d.tooltip}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
                className="cursor-pointer outline-none"
              />
              {i % every === 0 && (
                <text x={M.left + i * slot + slot / 2} y={H - 10} textAnchor="middle" fontSize="11" fill="#2b2220" fillOpacity="0.7">
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="mt-1 min-h-5 text-center text-sm text-charcoal/80" aria-live="polite">
        {current ? current.tooltip : empty ? emptyText : "Tap or hover over a bar for details"}
      </p>
    </div>
  );
}
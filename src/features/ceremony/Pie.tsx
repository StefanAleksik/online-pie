import { arc as d3arc, pie as d3pie, type PieArcDatum } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import { type KeyboardEvent, useId, useMemo } from "react";
import crustUrl from "../../assets/crust.webp";
import { Coin } from "./Coin";

export type PieMode = "preview" | "picking" | "searching" | "revealed";

export type PieSlice = {
  /** Who received this slice, if anyone yet. */
  takenBy: string | null;
  /** Accessible name of the slice button. */
  label: string;
};

type Props = {
  mode: PieMode;
  slices: PieSlice[];
  coinSlice?: number;
  onPick?: (slice: number) => void;
  /** Accessible name of the whole pie. */
  label: string;
};

const RADIUS = 170;
const VIEW = 210;
const TAG_LIMIT = 12;

const pieLayout = d3pie<unknown>()
  .sort(null)
  .value(() => 1);
const arcPath = d3arc<PieArcDatum<unknown>>().innerRadius(0).outerRadius(RADIUS).cornerRadius(2);

const towards = (angle: number, distance: number) => ({
  x: Math.sin(angle) * distance,
  y: -Math.cos(angle) * distance,
});

/** A round pie in its baking tray (тава); slices slide out as they are handed out. */
export function Pie({ mode, slices, coinSlice, onPick, label }: Props) {
  const id = useId();
  const reduceMotion = useReducedMotion();
  const arcs = useMemo(() => pieLayout(slices.map(() => null)), [slices]);
  const interactive = mode === "picking" && onPick !== undefined;
  const showTags = mode !== "preview" && slices.length <= TAG_LIMIT;
  const tagSize = slices.length <= 6 ? 15 : 12;

  const pick = (index: number) => {
    if (interactive && slices[index]?.takenBy === null) onPick(index);
  };
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(index);
    }
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: an SVG cannot be a <fieldset>; it groups the slice buttons
    <svg
      viewBox={`${-VIEW} ${-VIEW} ${VIEW * 2} ${VIEW * 2}`}
      className="h-auto w-full overflow-visible drop-shadow-[0_14px_18px_rgb(0_0_0/0.45)]"
      role="group"
      aria-label={label}
      aria-hidden={mode === "preview" ? true : undefined}
    >
      <title>{label}</title>
      <defs>
        <pattern
          id={`${id}-crust`}
          patternUnits="userSpaceOnUse"
          x={-RADIUS}
          y={-RADIUS}
          width={RADIUS * 2}
          height={RADIUS * 2}
        >
          <image
            href={crustUrl}
            width={RADIUS * 2}
            height={RADIUS * 2}
            preserveAspectRatio="xMidYMid slice"
          />
        </pattern>
        <radialGradient id={`${id}-bake`}>
          <stop offset="70%" stopColor="#5a2c06" stopOpacity={0} />
          <stop offset="100%" stopColor="#5a2c06" stopOpacity={0.45} />
        </radialGradient>
        <radialGradient id={`${id}-tray`} cx="40%" cy="35%">
          <stop offset="0%" stopColor="#8a817b" />
          <stop offset="60%" stopColor="#4d4642" />
          <stop offset="100%" stopColor="#2b2523" />
        </radialGradient>
      </defs>

      <circle r={RADIUS + 16} fill={`url(#${id}-tray)`} />
      <circle r={RADIUS + 6} fill="#1f1a18" opacity={0.55} />

      {arcs.map((arc, index) => {
        const slice = slices[index];
        if (!slice) return null;
        const taken = slice.takenBy !== null;
        const mid = (arc.startAngle + arc.endAngle) / 2;
        const isCoin = index === coinSlice;
        // A single slice is the whole pie: it stays in the tray.
        const whole = slices.length === 1;
        const lift = whole ? 0 : mode === "revealed" && isCoin ? 34 : taken ? 16 : 0;
        const dimmed = mode === "revealed" && !isCoin;
        const free = interactive && !taken;
        const wiggle = mode === "searching" && !reduceMotion;
        const coinAt = whole ? { x: 0, y: 0 } : towards(mid, RADIUS * (showTags ? 0.38 : 0.62));

        return (
          <motion.g
            // biome-ignore lint/suspicious/noArrayIndexKey: slices are positions in the pie
            key={index}
            initial={false}
            animate={{
              ...towards(mid, lift),
              opacity: dimmed ? 0.55 : 1,
              rotate: wiggle ? [0, -2.5, 2.5, 0] : 0,
            }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : wiggle
                  ? { rotate: { duration: 0.6, delay: (index % 8) * 0.07, repeat: Infinity } }
                  : { type: "spring", stiffness: 240, damping: 22 }
            }
            className={free ? "pie-slice pie-slice-free cursor-pointer" : "pie-slice"}
            {...(interactive || mode !== "preview"
              ? {
                  role: "button",
                  "aria-label": slice.label,
                  "aria-disabled": !free,
                  tabIndex: free ? 0 : -1,
                  onClick: () => pick(index),
                  onKeyDown: (event: KeyboardEvent) => onKeyDown(event, index),
                }
              : {})}
          >
            <path d={arcPath(arc) ?? ""} fill={`url(#${id}-crust)`} />
            <path
              d={arcPath(arc) ?? ""}
              fill={`url(#${id}-bake)`}
              stroke="#6d3b12"
              strokeOpacity={0.7}
              strokeWidth={slices.length > 1 ? 1.5 : 0}
              className="pie-cut"
            />
            {showTags && taken && (
              <text
                {...towards(mid, RADIUS * (whole ? 0.45 : 0.76))}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={tagSize}
                className="pie-tag"
              >
                {truncate(slice.takenBy ?? "", slices.length <= 6 ? 14 : 10)}
              </text>
            )}
            {mode === "revealed" && isCoin && (
              <Coin x={coinAt.x} y={coinAt.y} r={Math.min(22, 8 + 120 / slices.length)} />
            )}
          </motion.g>
        );
      })}
    </svg>
  );
}

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text;

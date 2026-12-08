import { arc as d3arc, pie as d3pie, type PieArcDatum } from "d3-shape";
import { motion, type Transition, useReducedMotion } from "motion/react";
import { type KeyboardEvent, useId } from "react";
import { CRUST_EDGE, TRAY_STOPS } from "../../app/theme";
import crustUrl from "../../assets/crust.webp";
import type { CutState } from "../../domain/ceremony";
import { Coin } from "./Coin";
import { towards } from "./geometry";

type PieMode = "preview" | CutState["phase"];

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
/** Name tags only fit on slices of a pie cut this small or smaller. */
const TAG_LIMIT = 12;
/** How far a slice slides out of the tray once handed out, and the coin slice at the reveal. */
const LIFT = { taken: 16, coin: 34 };
/** Half the view box: a handed-out slice just reaches the tray's rim; the coin slice's
 * extra lift spills past it (the svg is overflow-visible). */
const VIEW = RADIUS + LIFT.taken + 8;

const SPRING: Transition = { type: "spring", stiffness: 240, damping: 22 };
const wiggle = (index: number): Transition => ({
  rotate: { duration: 0.6, delay: (index % 8) * 0.07, repeat: Infinity },
});

const pieLayout = d3pie<PieSlice>()
  .sort(null)
  .value(() => 1);
const arcPath = d3arc<PieArcDatum<PieSlice>>().innerRadius(0).outerRadius(RADIUS).cornerRadius(2);

/** A round pie in its baking tray (тава); slices slide out as they are handed out. */
export function Pie({ mode, slices, coinSlice, onPick, label }: Props) {
  const id = useId();
  const reduceMotion = useReducedMotion();
  const interactive = mode === "picking" && onPick !== undefined;
  // A single slice is the whole pie: it stays in the tray, with no cut lines.
  const whole = slices.length === 1;
  const showTags = mode !== "preview" && slices.length <= TAG_LIMIT;
  const roomy = slices.length <= 6;
  const searching = mode === "searching" && !reduceMotion;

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
          <stop offset={CRUST_EDGE.from} stopColor={CRUST_EDGE.color} stopOpacity={0} />
          <stop offset={1} stopColor={CRUST_EDGE.color} stopOpacity={CRUST_EDGE.opacity} />
        </radialGradient>
        <radialGradient id={`${id}-tray`} cx="40%" cy="35%">
          {TRAY_STOPS.map(([offset, color]) => (
            <stop key={offset} offset={offset} stopColor={color} />
          ))}
        </radialGradient>
      </defs>

      <circle r={RADIUS + 16} fill={`url(#${id}-tray)`} />
      <circle r={RADIUS + 6} fill="#1f1a18" opacity={0.55} />

      {pieLayout(slices).map((arc) => {
        const { data: slice, index } = arc;
        const d = arcPath(arc) ?? "";
        const taken = slice.takenBy !== null;
        const mid = (arc.startAngle + arc.endAngle) / 2;
        const revealedCoin = mode === "revealed" && index === coinSlice;
        const lift = whole || !taken ? 0 : revealedCoin ? LIFT.coin : LIFT.taken;
        const free = interactive && !taken;
        const coinAt = whole ? { x: 0, y: 0 } : towards(mid, RADIUS * (showTags ? 0.38 : 0.62));

        return (
          <motion.g
            key={index}
            initial={false}
            animate={{
              ...towards(mid, lift),
              opacity: mode === "revealed" && !revealedCoin ? 0.55 : 1,
              rotate: searching ? [0, -2.5, 2.5, 0] : 0,
            }}
            transition={reduceMotion ? { duration: 0 } : searching ? wiggle(index) : SPRING}
            className={free ? "pie-slice pie-slice-free cursor-pointer" : "pie-slice"}
            {...(mode !== "preview"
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
            <path d={d} fill={`url(#${id}-crust)`} />
            <path
              d={d}
              fill={`url(#${id}-bake)`}
              stroke="#6d3b12"
              strokeOpacity={0.7}
              strokeWidth={whole ? 0 : 1.5}
              className="pie-cut"
            />
            {showTags && slice.takenBy !== null && (
              <text
                {...towards(mid, RADIUS * (whole ? 0.45 : 0.76))}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={roomy ? 15 : 12}
                className="pie-tag"
              >
                {truncate(slice.takenBy, roomy ? 14 : 10)}
              </text>
            )}
            {revealedCoin && (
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

import { useId } from "react";

/**
 * One repeat of a cross-stitch border (вез): a rhombus with a black heart on a running line.
 * `x` = red stitch, `o` = black stitch, `.` = bare linen.
 */
export const MOTIF = [
  "x.x.x.x.x.x.",
  "............",
  "......x.....",
  ".....xxx....",
  "....xx.xx...",
  "...xx.o.xx..",
  "xxxx.ooo.xxx",
  "...xx.o.xx..",
  "....xx.xx...",
  ".....xxx....",
  "......x.....",
  "............",
  "x.x.x.x.x.x.",
];

/** Width of one stitch cell on screen. */
const CELL = 5;

/** One repeat of the motif's stitches of one colour, as an SVG path of little crosses. */
export function stitches(mark: "x" | "o", cell: number): string {
  const inset = cell / 5;
  return MOTIF.flatMap((row, y) =>
    [...row].flatMap((symbol, x) => {
      if (symbol !== mark) return [];
      const [l, t] = [x * cell + inset, y * cell + inset];
      const [r, b] = [(x + 1) * cell - inset, (y + 1) * cell - inset];
      return [`M${l} ${t}L${r} ${b}M${r} ${t}L${l} ${b}`];
    }),
  ).join("");
}

const RED_PATH = stitches("x", CELL);
const BLACK_PATH = stitches("o", CELL);

/** Decorative embroidered band for the ends of the linen runner. */
export function StitchBand({ className = "" }: { className?: string }) {
  const id = useId();
  const width = (MOTIF[0]?.length ?? 0) * CELL;
  const height = MOTIF.length * CELL;
  return (
    <svg aria-hidden="true" className={`block w-full ${className}`} height={height}>
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse">
          <path d={RED_PATH} stroke="var(--color-vez)" strokeWidth={1.3} strokeLinecap="round" />
          <path
            d={BLACK_PATH}
            stroke="var(--color-thread)"
            strokeWidth={1.3}
            strokeLinecap="round"
          />
        </pattern>
      </defs>
      <rect width="100%" height={height} fill={`url(#${id})`} />
    </svg>
  );
}

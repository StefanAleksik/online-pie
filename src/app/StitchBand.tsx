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

const CELL = 5;

function stitches(mark: "x" | "o"): string {
  return MOTIF.flatMap((row, y) =>
    [...row].flatMap((cell, x) => {
      if (cell !== mark) return [];
      const [l, t, r, b] = [x * CELL + 1, y * CELL + 1, (x + 1) * CELL - 1, (y + 1) * CELL - 1];
      return [`M${l} ${t}L${r} ${b}M${r} ${t}L${l} ${b}`];
    }),
  ).join("");
}

const RED_PATH = stitches("x");
const BLACK_PATH = stitches("o");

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

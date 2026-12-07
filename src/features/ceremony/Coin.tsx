import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { COIN_SHADES } from "../../app/theme";
import { coinRays } from "./geometry";

/** The coin (паричето): gold disc with a raised rim and an eight-ray sun. */
export function Coin({ x, y, r }: { x: number; y: number; r: number }) {
  const id = useId();
  const reduceMotion = useReducedMotion();

  return (
    <motion.g
      data-testid="coin"
      initial={reduceMotion ? false : { scale: 0, rotate: -90, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 180, damping: 12, delay: 0.25 }}
      style={{ x, y }}
    >
      <defs>
        <radialGradient id={`${id}-gold`} cx="35%" cy="30%">
          <stop offset="0%" stopColor={COIN_SHADES.shine} />
          <stop offset="45%" stopColor="var(--color-coin-light)" />
          <stop offset="100%" stopColor="var(--color-coin)" />
        </radialGradient>
      </defs>
      <circle r={r + 3} fill="rgb(0 0 0 / 0.25)" cy={2} />
      <circle r={r} fill={`url(#${id}-gold)`} stroke={COIN_SHADES.rim} strokeWidth={1.5} />
      <circle
        r={r * 0.82}
        fill="none"
        stroke={COIN_SHADES.engraving}
        strokeWidth={1}
        strokeDasharray="2 2.2"
      />
      <g fill={COIN_SHADES.engraving}>
        <circle r={r * 0.2} />
        <path d={coinRays(r)} />
      </g>
      {!reduceMotion && (
        <motion.circle
          r={r}
          fill="none"
          stroke="#fffbe6"
          strokeWidth={2}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 0.3, 0], opacity: [0, 1, 0], rotate: [0, 120, 240] }}
          transition={{ duration: 1.6, delay: 0.9, repeat: 2, repeatDelay: 1.8 }}
        />
      )}
    </motion.g>
  );
}

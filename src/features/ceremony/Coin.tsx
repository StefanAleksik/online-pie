import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";

const RAYS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

/** The coin (паричето): gold disc with a raised rim and an eight-ray sun. */
export function Coin({ x, y, r }: { x: number; y: number; r: number }) {
  const id = useId();
  const reduceMotion = useReducedMotion();
  const ray = (angle: number) => {
    const point = (radius: number, offset: number) =>
      `${Math.sin(angle + offset) * radius} ${-Math.cos(angle + offset) * radius}`;
    return `M${point(r * 0.28, -0.22)}L${point(r * 0.62, 0)}L${point(r * 0.28, 0.22)}Z`;
  };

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
          <stop offset="0%" stopColor="#fff3c4" />
          <stop offset="45%" stopColor="var(--color-coin-light)" />
          <stop offset="100%" stopColor="var(--color-coin)" />
        </radialGradient>
      </defs>
      <circle r={r + 3} fill="rgb(0 0 0 / 0.25)" cy={2} />
      <circle r={r} fill={`url(#${id}-gold)`} stroke="#8a6414" strokeWidth={1.5} />
      <circle r={r * 0.82} fill="none" stroke="#a87b1d" strokeWidth={1} strokeDasharray="2 2.2" />
      <g fill="#a87b1d">
        <circle r={r * 0.2} />
        {RAYS.map((angle) => (
          <path key={angle} d={ray(angle)} />
        ))}
      </g>
      {!reduceMotion && (
        <motion.circle
          r={r}
          fill="none"
          stroke="#fffbe6"
          strokeWidth={2}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 0.3, 0], opacity: [0, 1, 0], rotate: [0, 120, 240] }}
          transition={{ duration: 1.6, delay: 0.9, repeat: Infinity, repeatDelay: 1.8 }}
        />
      )}
    </motion.g>
  );
}

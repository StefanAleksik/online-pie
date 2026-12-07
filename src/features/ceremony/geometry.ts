/** A point `distance` from the centre at `angle` (radians, 0 = twelve o'clock, like d3-shape). */
export const towards = (angle: number, distance: number) => ({
  x: Math.sin(angle) * distance,
  y: -Math.cos(angle) * distance,
});

/** The coin's eight-ray sun as an SVG path around (0, 0); canvas draws it with Path2D. */
export function coinRays(r: number): string {
  const point = (angle: number, radius: number) => {
    const { x, y } = towards(angle, radius);
    return `${x} ${y}`;
  };
  return Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI) / 4;
    return `M${point(angle - 0.22, r * 0.28)}L${point(angle, r * 0.62)}L${point(angle + 0.22, r * 0.28)}Z`;
  }).join("");
}

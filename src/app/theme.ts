/**
 * Colours and fonts for code that cannot read CSS (canvas drawing, confetti).
 * The `@theme` block in styles.css holds the same values for Tailwind; keep them in step.
 */
export const THEME = {
  linen: "#f1ece2",
  thread: "#231614",
  threadSoft: "#5b4a40",
  vez: "#9b1c23",
  coin: "#c99a2e",
  coinLight: "#f0cf6a",
  walnut: "#4a2a14",
} as const;

export const FONTS = {
  display: '"Alegreya Variable", Georgia, serif',
  sans: '"Alegreya Sans", system-ui, sans-serif',
} as const;

/** Shades only the coin uses: its highlight, rim and engraved sun. */
export const COIN_SHADES = { shine: "#fff3c4", rim: "#8a6414", engraving: "#a87b1d" } as const;

/** The baking tray's metal, lit from the top left: [offset 0–1, colour]. */
export const TRAY_STOPS = [
  [0, "#8a817b"],
  [0.6, "#4d4642"],
  [1, "#2b2523"],
] as const;

/** The browned rim of the crust, darkest at the edge. */
export const CRUST_EDGE = { color: "#5a2c06", from: 0.7, opacity: 0.45 } as const;

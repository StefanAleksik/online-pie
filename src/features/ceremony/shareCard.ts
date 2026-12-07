import { MOTIF } from "../../app/StitchBand";
import crustUrl from "../../assets/crust.webp";
import woodUrl from "../../assets/wood.webp";

export type ShareCardText = { headline: string; luck: string };

const SIZE = 1080;
const PIE = { x: SIZE / 2, y: 400, r: 270 };
const LINEN_TOP = 760;
const COLORS = {
  walnut: "#4a2a14",
  linen: "#f1ece2",
  thread: "#231614",
  threadSoft: "#5b4a40",
  vez: "#9b1c23",
  coin: "#c99a2e",
  coinLight: "#f0cf6a",
};

/** Greedy word wrap; a word wider than the line gets a line of its own. */
export function wrapLines(
  text: string,
  maxWidth: number,
  measure: (s: string) => number,
): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && measure(candidate) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the 1080×1080 result card: the pie with its coin on the wooden table, text on linen. */
export async function renderShareCard({ headline, luck }: ShareCardText): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");

  const [wood, crust] = await Promise.all([loadImage(woodUrl), loadImage(crustUrl), fontsReady()]);

  drawTable(ctx, wood);
  drawPie(ctx, crust);
  drawCoin(ctx, PIE.x, PIE.y, 74);
  drawLinen(ctx, headline, luck);

  ctx.font = '800 44px "Alegreya Variable", Georgia, serif';
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.linen;
  ctx.fillText("Paricheto.mk", 56, 84);

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))),
      "image/png",
    ),
  );
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

async function fontsReady() {
  await Promise.allSettled([
    document.fonts?.load('800 64px "Alegreya Variable"'),
    document.fonts?.load('500 36px "Alegreya Sans"'),
  ]);
}

function drawTable(ctx: CanvasRenderingContext2D, wood: HTMLImageElement | null) {
  ctx.fillStyle = COLORS.walnut;
  ctx.fillRect(0, 0, SIZE, SIZE);
  const pattern = wood && ctx.createPattern(wood, "repeat");
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, SIZE, SIZE);
  }
  const shade = ctx.createRadialGradient(PIE.x, PIE.y, 120, PIE.x, PIE.y, 760);
  shade.addColorStop(0, "rgb(255 190 120 / 0.08)");
  shade.addColorStop(1, "rgb(20 8 2 / 0.75)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, SIZE, SIZE);
}

function drawPie(ctx: CanvasRenderingContext2D, crust: HTMLImageElement | null) {
  const { x, y, r } = PIE;
  ctx.save();
  ctx.shadowColor = "rgb(0 0 0 / 0.55)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  const tray = ctx.createRadialGradient(x - 80, y - 90, 40, x, y, r + 26);
  tray.addColorStop(0, "#8a817b");
  tray.addColorStop(0.6, "#4d4642");
  tray.addColorStop(1, "#2b2523");
  ctx.fillStyle = tray;
  circle(ctx, x, y, r + 26);
  ctx.fill();
  ctx.restore();

  ctx.save();
  circle(ctx, x, y, r);
  ctx.clip();
  ctx.fillStyle = "#d9a35a";
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  if (crust) ctx.drawImage(crust, x - r, y - r, r * 2, r * 2);
  const bake = ctx.createRadialGradient(x, y, r * 0.7, x, y, r);
  bake.addColorStop(0, "rgb(90 44 6 / 0)");
  bake.addColorStop(1, "rgb(90 44 6 / 0.45)");
  ctx.fillStyle = bake;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const glow = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 2.2);
  glow.addColorStop(0, "rgb(255 236 170 / 0.75)");
  glow.addColorStop(1, "rgb(255 236 170 / 0)");
  ctx.fillStyle = glow;
  circle(ctx, x, y, r * 2.2);
  ctx.fill();

  const gold = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  gold.addColorStop(0, "#fff3c4");
  gold.addColorStop(0.45, COLORS.coinLight);
  gold.addColorStop(1, COLORS.coin);
  ctx.fillStyle = gold;
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#8a6414";
  ctx.stroke();

  ctx.fillStyle = "#a87b1d";
  circle(ctx, x, y, r * 0.2);
  ctx.fill();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const at = (radius: number, offset: number) =>
      [x + Math.sin(angle + offset) * radius, y - Math.cos(angle + offset) * radius] as const;
    ctx.beginPath();
    ctx.moveTo(...at(r * 0.28, -0.22));
    ctx.lineTo(...at(r * 0.62, 0));
    ctx.lineTo(...at(r * 0.28, 0.22));
    ctx.closePath();
    ctx.fill();
  }
}

function drawLinen(ctx: CanvasRenderingContext2D, headline: string, luck: string) {
  ctx.fillStyle = COLORS.linen;
  ctx.fillRect(0, LINEN_TOP, SIZE, SIZE - LINEN_TOP);
  drawStitches(ctx, LINEN_TOP + 18);

  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.thread;
  ctx.font = '800 64px "Alegreya Variable", Georgia, serif';
  const lines = wrapLines(headline, SIZE - 140, (s) => ctx.measureText(s).width).slice(0, 2);
  const headlineTop = lines.length > 1 ? 890 : 920;
  lines.forEach((line, i) => {
    ctx.fillText(line, SIZE / 2, headlineTop + i * 72);
  });

  ctx.fillStyle = COLORS.threadSoft;
  ctx.font = '500 36px "Alegreya Sans", system-ui, sans-serif';
  ctx.fillText(luck, SIZE / 2, headlineTop + lines.length * 72 + 8, SIZE - 120);
}

/** The runner's cross-stitch band, stitched across the top of the linen. */
function drawStitches(ctx: CanvasRenderingContext2D, top: number) {
  const cell = 7;
  const repeat = (MOTIF[0]?.length ?? 1) * cell;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  for (let left = 0; left < SIZE; left += repeat) {
    MOTIF.forEach((row, y) => {
      [...row].forEach((mark, x) => {
        if (mark === ".") return;
        const [l, t] = [left + x * cell + 1.5, top + y * cell + 1.5];
        const [r, b] = [l + cell - 3, t + cell - 3];
        ctx.strokeStyle = mark === "x" ? COLORS.vez : COLORS.thread;
        ctx.beginPath();
        ctx.moveTo(l, t);
        ctx.lineTo(r, b);
        ctx.moveTo(r, t);
        ctx.lineTo(l, b);
        ctx.stroke();
      });
    });
  }
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

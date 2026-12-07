import confetti from "canvas-confetti";
import { useEffect, useRef, useState } from "react";
import { THEME } from "../../app/theme";
import { Button } from "../../app/ui";
import { ceremonyYear } from "../../domain/ceremonyYear";
import { useLocale } from "../../i18n";
import { renderShareCard, type ShareCardText } from "./shareCard";

type Props = {
  headline: string;
  household: boolean;
  onPlayAgain: () => void;
};

/** Shown on the runner once the coin is found: a wish for the year, sharing, and another pie. */
export function RevealBlock({ headline, household, onPlayAgain }: Props) {
  const { t } = useLocale();
  const year = ceremonyYear(new Date());
  const luck = household ? t.luckHousehold(year) : t.luckPerson(year);

  const confettiCanvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!confettiCanvas.current) return;
    const fire = confetti.create(confettiCanvas.current, {
      resize: true,
      disableForReducedMotion: true,
    });
    void fire({
      particleCount: 160,
      spread: 80,
      origin: { y: 0.45 },
      colors: [THEME.vez, THEME.coin, THEME.coinLight, THEME.linen],
    });
    return () => fire.reset();
  }, []);

  return (
    <section className="space-y-5 text-center">
      <canvas
        ref={confettiCanvas}
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none fixed inset-0 z-50 size-full"
      />
      <p className="font-display text-xl font-bold text-balance">{luck}</p>
      <ShareControls card={{ headline, luck }} year={year} />
      <Button variant="primary" className="w-full" onClick={onPlayAgain}>
        {t.playAgain}
      </Button>
    </section>
  );
}

const canShareImages = () => {
  if (typeof navigator.canShare !== "function") return false;
  const probe = new File([""], "probe.png", { type: "image/png" });
  return navigator.canShare({ files: [probe] });
};

function ShareControls({ card, year }: { card: ShareCardText; year: number }) {
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  const [shareable] = useState(canShareImages);
  const rendered = useRef<{ text: string; blob: Promise<Blob> }>(null);
  const fileName = `paricheto-${year}.png`;

  /** The card is drawn once per text, so sharing again (or after a cancel) is instant. */
  function cardBlob() {
    const text = `${card.headline}\n${card.luck}`;
    if (rendered.current?.text !== text) {
      rendered.current = { text, blob: renderShareCard(card) };
    }
    return rendered.current.blob;
  }

  async function run(action: (blob: Blob) => Promise<void> | void) {
    setBusy(true);
    try {
      await action(await cardBlob());
    } finally {
      setBusy(false);
    }
  }

  const share = (blob: Blob) =>
    navigator
      .share({
        files: [new File([blob], fileName, { type: "image/png" })],
        title: "Paricheto.mk",
        text: `${card.headline} ${card.luck}`,
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) throw error;
      });

  const save = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement("a"), { href: url, download: fileName });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex justify-center">
      <Button disabled={busy} onClick={() => run(shareable ? share : save)}>
        {shareable ? t.share : t.saveImage}
      </Button>
    </div>
  );
}

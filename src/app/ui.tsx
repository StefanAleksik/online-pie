import { type ComponentProps, type ReactNode, useState } from "react";
import { StitchBand } from "./StitchBand";

/** The embroidered linen runner (пешкир) that holds the controls. */
export function Runner({ children }: { children: ReactNode }) {
  return (
    <div className="linen overflow-hidden rounded-sm shadow-[0_18px_40px_-12px_rgb(0_0_0/0.65)]">
      <StitchBand className="mt-3" />
      <div className="space-y-8 px-5 py-6 sm:px-7">{children}</div>
      <StitchBand className="mb-3" />
    </div>
  );
}

const BUTTON = {
  /** Crimson pill with a dashed "stitched" inner seam. */
  primary:
    "rounded-full bg-vez px-6 py-3 font-bold text-linen text-lg outline-dashed outline-[1.5px] -outline-offset-[6px] outline-linen/45 hover:bg-vez-deep disabled:bg-thread-soft/50 disabled:outline-transparent",
  secondary:
    "rounded-full border-2 border-vez/70 px-4 py-1.5 font-medium text-vez hover:bg-vez/8 disabled:opacity-50",
  quiet:
    "rounded-full px-3 py-1.5 font-medium text-thread-soft hover:bg-thread/8 hover:text-thread",
} as const;

export function Button({
  variant = "secondary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof BUTTON }) {
  return <button type="button" className={`${BUTTON[variant]} ${className}`} {...props} />;
}

/** Square icon button; `label` is the accessible name. */
export function IconButton({
  label,
  children,
  className = "",
  ...props
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-9 place-items-center rounded-full text-thread-soft hover:bg-thread/10 hover:text-thread disabled:opacity-25 disabled:hover:bg-transparent ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** A button that asks inline before doing something destructive. */
export function ConfirmButton({
  label,
  question,
  confirmLabel,
  cancelLabel,
  onConfirm,
}: {
  label: string;
  question: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <Button variant="quiet" onClick={() => setAsking(true)}>
        {label}
      </Button>
    );
  }
  return (
    <div role="alertdialog" aria-label={question} className="space-y-2">
      <p className="text-thread">{question}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            setAsking(false);
            onConfirm();
          }}
        >
          {confirmLabel}
        </Button>
        <Button variant="quiet" autoFocus onClick={() => setAsking(false)}>
          {cancelLabel}
        </Button>
      </div>
    </div>
  );
}

function Glyph({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

export const Icon = {
  up: () => <Glyph d="m6 15 6-6 6 6" />,
  down: () => <Glyph d="m6 9 6 6 6-6" />,
  remove: () => <Glyph d="M6 6l12 12M18 6 6 18" />,
  shuffle: () => (
    <Glyph d="M3 7h3.5c2 0 3.2 1 4.3 2.6l2.4 4.8C14.3 16 15.5 17 17.5 17H21M18 14l3 3-3 3M3 17h3.5c1.4 0 2.4-.5 3.2-1.4M21 7h-3.5c-1.4 0-2.4.5-3.2 1.4M18 4l3 3-3 3" />
  ),
};

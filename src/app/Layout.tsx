import type { ReactNode } from "react";
import { sponsor } from "../config";
import { type Locale, useLocale } from "../i18n";

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useLocale();
  return (
    <div className="table-wood flex min-h-dvh flex-col text-base">
      <header className="mx-auto flex w-full max-w-6xl items-baseline justify-between gap-4 px-4 pt-4 sm:px-6">
        <h1 className="font-display text-xl font-extrabold tracking-tight text-linen [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]">
          Paricheto.mk
          <span className="ml-3 hidden font-sans text-base font-normal text-linen/80 sm:inline">
            {t.tagline}
          </span>
        </h1>
        <LanguageToggle />
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">{children}</main>
      {sponsor.enabled && (
        <footer className="flex items-center justify-center gap-3 px-4 pb-5 text-linen/85">
          <span className="text-sm">{t.sponsoredBy}</span>
          <a href={sponsor.href} target="_blank" rel="noopener" className="rounded-md">
            <img
              src={sponsor.image}
              alt={sponsor.name}
              width={400}
              height={145}
              loading="lazy"
              decoding="async"
              className="h-12 w-auto rounded-md ring-1 ring-linen/25"
            />
          </a>
        </footer>
      )}
    </div>
  );
}

const LOCALES: { locale: Locale; label: string }[] = [
  { locale: "mk", label: "МК" },
  { locale: "en", label: "EN" },
];

function LanguageToggle() {
  const { locale, setLocale, t } = useLocale();
  return (
    <fieldset className="flex shrink-0 rounded-full bg-thread/40 p-1 text-sm font-bold">
      <legend className="sr-only">{t.language}</legend>
      {LOCALES.map((option) => (
        <button
          key={option.locale}
          type="button"
          lang={option.locale}
          aria-pressed={locale === option.locale}
          onClick={() => setLocale(option.locale)}
          className="rounded-full px-3 py-1 text-linen/80 aria-pressed:bg-linen aria-pressed:text-thread"
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}

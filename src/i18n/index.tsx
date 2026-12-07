import { createContext, type ReactNode, use, useEffect, useMemo, useState } from "react";
import { storage } from "../app/storage";
import { en } from "./en";
import { mk } from "./mk";
import type { Locale, Messages } from "./types";

export type { Locale, Messages } from "./types";

export const LOCALE_KEY = "paricheto:lang";
export const messages: Record<Locale, Messages> = { mk, en };

type LocaleContextValue = { locale: Locale; t: Messages; setLocale: (locale: Locale) => void };

const LocaleContext = createContext<LocaleContextValue | null>(null);

const savedLocale = (): Locale => (storage.get(LOCALE_KEY) === "en" ? "en" : "mk");

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(savedLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    storage.set(LOCALE_KEY, locale);
  }, [locale]);

  const value = useMemo(() => ({ locale, t: messages[locale], setLocale }), [locale]);
  return <LocaleContext value={value}>{children}</LocaleContext>;
}

export function useLocale(): LocaleContextValue {
  const value = use(LocaleContext);
  if (!value) throw new Error("useLocale must be used inside <LocaleProvider>");
  return value;
}

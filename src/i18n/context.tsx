import { createContext, type ComponentChildren } from 'preact';
import { useContext, useEffect, useMemo, useState } from 'preact/hooks';
import { detectLang, textFor, type Lang, type Text } from './text';

const STORAGE_KEY = 'bookcase-drill-plan-lang';

interface I18n extends Text {
  setLang: (lang: Lang) => void;
}

const I18nContext = createContext<I18n | null>(null);

function initialLang(): Lang {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    /* storage blocked */
  }
  return detectLang(
    saved,
    typeof navigator === 'undefined'
      ? []
      : (navigator.languages ?? [navigator.language]),
  );
}

export function I18nProvider({ children }: { children: ComponentChildren }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const value = useMemo<I18n>(
    () => ({
      ...textFor(lang),
      setLang: (l: Lang) => {
        setLangState(l);
        try {
          localStorage.setItem(STORAGE_KEY, l);
        } catch {
          /* not saved */
        }
      },
    }),
    [lang],
  );

  // Keep the document language and tab title in step (screen readers, hyphenation, print header).
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = value.m.header.title;
  }, [lang, value]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

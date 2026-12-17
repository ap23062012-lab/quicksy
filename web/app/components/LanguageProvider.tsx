"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Lang, translations } from "../i18n/translations";
import { extraTranslations } from "../i18n/extraTranslations";

interface LanguageContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  setLang: () => {},
  t: (k) => k,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("quicksy_lang");
    if (saved === "en" || saved === "hi") {
      setLangState(saved);
    }
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("quicksy_lang", l);
  };

  const t = (key: string) => {
    return (
      translations[lang]?.[key] ||
      extraTranslations[lang]?.[key] ||
      translations.en?.[key] ||
      extraTranslations.en?.[key] ||
      key
    );
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
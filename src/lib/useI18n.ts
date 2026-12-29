"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useLanguageStore, Language } from "./languageStore";
import { localizePath, pathLanguage } from "./localePath";
import {
  translations,
  TranslationKey,
  translateCategory,
  translateSubcategory,
  translateGoal,
} from "./translations";

const subscribe = () => () => {};

export function useI18n() {
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  // A /ru address is always Russian, on the server too, so search engines see Russian text.
  const routeLang = pathLanguage(usePathname());
  const currentLang: Language =
    routeLang === "ru" ? "ru" : mounted ? language : "uz";

  const t = (key: TranslationKey): string => {
    return translations[currentLang][key] || translations["uz"][key] || key;
  };

  const href = (path: string) => localizePath(path, routeLang);
  const tCategory = (cat: string) => translateCategory(cat, currentLang);
  const tSubcategory = (sub: string) => translateSubcategory(sub, currentLang);
  const tGoal = (goal: string) => translateGoal(goal, currentLang);

  return {
    lang: currentLang,
    setLanguage,
    t,
    href,
    tCategory,
    tSubcategory,
    tGoal,
    mounted,
  };
}

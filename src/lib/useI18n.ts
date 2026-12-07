"use client";

import { useSyncExternalStore } from "react";
import { useLanguageStore, Language } from "./languageStore";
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

  const currentLang: Language = mounted ? language : "uz";

  const t = (key: TranslationKey): string => {
    return translations[currentLang][key] || translations["uz"][key] || key;
  };

  const tCategory = (cat: string) => translateCategory(cat, currentLang);
  const tSubcategory = (sub: string) => translateSubcategory(sub, currentLang);
  const tGoal = (goal: string) => translateGoal(goal, currentLang);

  return {
    lang: currentLang,
    setLanguage,
    t,
    tCategory,
    tSubcategory,
    tGoal,
    mounted,
  };
}

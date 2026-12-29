"use client";

import { useEffect } from "react";
import { useLanguageStore } from "@/lib/languageStore";

/** Keeps Russian selected when a visitor moves on from a /ru page. */
export default function RussianLocaleSync() {
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  useEffect(() => setLanguage("ru"), [setLanguage]);
  return null;
}

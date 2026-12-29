import type { Language } from "@/lib/languageStore";

/** Russian pages live under /ru so search engines can index them separately. */
export function pathLanguage(pathname?: string | null): Language {
  return pathname === "/ru" || pathname?.startsWith("/ru/") ? "ru" : "uz";
}

/** Adds the /ru prefix to an internal, unprefixed storefront path ("/", "/katalog", "/#goals"). */
export function localizePath(path: string, lang: Language): string {
  if (lang !== "ru") return path;
  return path === "/" ? "/ru" : `/ru${path.startsWith("/#") ? path.slice(1) : path}`;
}

export function stripLanguage(pathname: string): string {
  return pathLanguage(pathname) === "ru" ? pathname.slice(3) || "/" : pathname;
}

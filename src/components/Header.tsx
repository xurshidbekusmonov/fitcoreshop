"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, X, Menu, ArrowRight } from "lucide-react";
import CartButton from "./CartButton";
import LanguageSwitcher from "./LanguageSwitcher";
import { CATEGORIES } from "./Categories";
import { categoryPath } from "@/lib/catalogRoutes";
import { stripLanguage } from "@/lib/localePath";
import { useI18n } from "@/lib/useI18n";

export default function Header({
  searchQuery,
  setSearchQuery,
  setSelectedCategory,
  onOpenCart,
}: {
  searchQuery: string;
  setSearchQuery: (s: string) => void;
  setSelectedCategory?: (s: string) => void;
  onOpenCart: () => void;
}) {
  const pathname = usePathname();
  const isHome = stripLanguage(pathname) === "/";
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const { t, href, tCategory } = useI18n();

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!(e.target instanceof Element)) return;
      if (!panel.current?.contains(e.target) && !e.target.closest('[aria-controls="shop-catalog-menu"]')) {
        setOpen(false);
      }
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const scrollToResults = (forceCatalog = false) => {
    if (!forceCatalog && searchInput.current?.value.trim()) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    requestAnimationFrame(() =>
      document.getElementById("catalog-section")?.scrollIntoView({ behavior: "auto" }),
    );
  };

  const handleSearch = (query: string) => {
    setOpen(false);
    setSearchQuery(query);
    if (query.trim() && window.scrollY > 24) {
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "auto" }));
    }
  };

  const toggleMenu = (button: HTMLButtonElement) => {
    trigger.current = button;
    setOpen((current) => !current);
  };

  const choose = (cat: string) => {
    if (searchQuery.trim()) setSearchQuery("");
    setSelectedCategory?.(cat);
    setOpen(false);
    scrollToResults(true);
  };

  return (
    <div className="shop-top">
      <header className="shop-header">
        <div className="container header-row">
          <button
            type="button"
            className="mobile-menu icon-button"
            aria-label={t("catalogMenuAria")}
            aria-expanded={open}
            aria-controls="shop-catalog-menu"
            onClick={(event) => toggleMenu(event.currentTarget)}
          >
            <Menu />
          </button>
          <Link
            className="brand"
            href={href("/")}
            onClick={() => {
              setSelectedCategory?.("Barchasi");
              handleSearch("");
            }}
          >
            FITCORE<span>SHOP</span>
          </Link>
          <form
            className="shop-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              searchInput.current?.blur();
              scrollToResults();
            }}
          >
            <button type="submit" aria-label={t("searchPlaceholder")}>
              <Search size={20} />
            </button>
            <input
              ref={searchInput}
              aria-label={t("searchPlaceholder")}
              placeholder={t("searchPlaceholder")}
              value={searchQuery}
              onFocus={() => setOpen(false)}
              onChange={(e) => handleSearch(e.target.value)}
            />
            {searchQuery && (
              <button
                aria-label={t("clearSearch")}
                type="button"
                onClick={() => {
                  handleSearch("");
                  searchInput.current?.focus({ preventScroll: true });
                  scrollToResults(true);
                }}
              >
                <X size={18} />
              </button>
            )}
          </form>
          <LanguageSwitcher />
          <Link className="admin-link" href="/admin">
            {t("admin")}
          </Link>
          <CartButton onOpen={onOpenCart} />
        </div>
      </header>
      <div className="shop-nav">
        <nav className="container">
          <button
            type="button"
            className="catalog-button"
            aria-expanded={open}
            aria-controls="shop-catalog-menu"
            onClick={(event) => toggleMenu(event.currentTarget)}
          >
            <Menu size={20} /> {t("catalog")}
          </button>
          <Link href={isHome ? "#goals" : href("/#goals")}>{t("byGoal")}</Link>
          <Link href={isHome ? "#brands" : href("/brend")}>{t("brands")}</Link>
          {isHome ? (
            <button
              type="button"
              onClick={() => {
                choose("Barchasi");
                window.dispatchEvent(new Event("show-sales"));
              }}
            >
              {t("sales")}
            </button>
          ) : (
            <Link href={href("/katalog")}>{t("allProducts")}</Link>
          )}
          <Link href={isHome ? "#delivery" : href("/#delivery")}>{t("delivery")}</Link>
          <span className="nav-note">{t("navSlogan")}</span>
        </nav>
        <div ref={panel} id="shop-catalog-menu" className="catalog-menu container" hidden={!open}>
          <div>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={href(categoryPath(cat.name))}
                onClick={() => setOpen(false)}
              >
                {tCategory(cat.name)}
                <ArrowRight size={16} />
              </Link>
            ))}
            <Link className="mobile-admin-link" href="/admin">{t("admin")}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

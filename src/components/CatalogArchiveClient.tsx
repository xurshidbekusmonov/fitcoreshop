"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Header from "@/components/Header";
import BrandLogo from "@/components/BrandLogo";
import ProductCard, { type Product } from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";
import CheckoutModal from "@/components/CheckoutModal";
import ShopFooter from "@/components/ShopFooter";
import { catalogMatches } from "@/lib/catalogSearch";
import {
  catalogSortTier,
  isProductAvailable,
  productGoal,
} from "@/lib/productGoals";
import type { GuideItem } from "@/lib/categorySeo";
import { useI18n } from "@/lib/useI18n";

export type ArchiveLinkPill = {
  href: string;
  label: string;
  active?: boolean;
};

export default function CatalogArchiveClient({
  heading,
  intro,
  breadcrumbs,
  products,
  brandName,
  categoryLinks = [],
  brandLinks = [],
  subcategories = [],
  guide = [],
}: {
  heading: string;
  intro: string;
  breadcrumbs: { label: string; href?: string }[];
  products: Product[];
  brandName?: string;
  categoryLinks?: ArchiveLinkPill[];
  brandLinks?: ArchiveLinkPill[];
  subcategories?: string[];
  guide?: GuideItem[];
}) {
  const { t, href, tSubcategory } = useI18n();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState<"default" | "asc" | "desc">("default");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const filtered = useMemo(() => {
    const list = products.filter(
      (p) =>
        (!selectedSubcategory || p.subcategory === selectedSubcategory) &&
        (!availableOnly || isProductAvailable(p)) &&
        catalogMatches(
          [
            p.title,
            p.brand,
            p.category,
            p.subcategory,
            p.flavor,
            productGoal(p),
          ]
            .filter(Boolean)
            .join(" "),
          searchQuery,
        ),
    );
    return sort === "asc"
      ? [...list].sort((a, b) => a.price - b.price)
      : sort === "desc"
        ? [...list].sort((a, b) => b.price - a.price)
        : [...list].sort((a, b) => catalogSortTier(a) - catalogSortTier(b));
  }, [products, selectedSubcategory, availableOnly, searchQuery, sort]);

  return (
    <div className="storefront">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="container archive-main">
        <nav aria-label="Breadcrumb" className="archive-breadcrumbs">
          {breadcrumbs.map((crumb, idx) => (
            <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-2">
              {idx > 0 && <span aria-hidden="true">/</span>}
              {crumb.href ? (
                <Link href={href(crumb.href)}>{crumb.label}</Link>
              ) : (
                <span className="text-gray-900 font-semibold">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>

        <header className="archive-header">
          <div className={brandName ? "archive-brand-row" : undefined}>
            {brandName && (
              <div className="archive-brand-logo">
                <BrandLogo brand={brandName} />
              </div>
            )}
            <div>
              <h1>{heading}</h1>
              <p className="archive-intro">{intro}</p>
              <p className="archive-count">
                {filtered.length} {t("productsCount")}
              </p>
            </div>
          </div>
        </header>

        {categoryLinks.length > 0 && (
          <nav className="archive-pills" aria-label={t("filterCategory")}>
            {categoryLinks.map((pill) => (
              <Link
                key={pill.href}
                href={href(pill.href)}
                className={`archive-pill${pill.active ? " is-active" : ""}`}
              >
                {pill.label}
              </Link>
            ))}
          </nav>
        )}

        {subcategories.length > 1 && (
          <div className="archive-pills" role="group" aria-label={t("filterSubcategory")}>
            <button
              type="button"
              className={`archive-pill${selectedSubcategory === "" ? " is-active" : ""}`}
              onClick={() => setSelectedSubcategory("")}
            >
              {t("filterAllSubcategories")}
            </button>
            {subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                className={`archive-pill${selectedSubcategory === sub ? " is-active" : ""}`}
                onClick={() =>
                  setSelectedSubcategory((prev) => (prev === sub ? "" : sub))
                }
              >
                {tSubcategory(sub)}
              </button>
            ))}
          </div>
        )}

        {brandLinks.length > 0 && (
          <nav className="archive-pills" aria-label={t("brands")}>
            {brandLinks.map((pill) => (
              <Link key={pill.href} href={href(pill.href)} className="archive-pill">
                {pill.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="archive-toolbar">
          <label className="check-label">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
            />
            {t("filterAvailable")}
          </label>
          <label className="sort-control">
            <span className="sr-only">{t("sortLabel")}</span>
            <select
              value={sort}
              onChange={(e) =>
                setSort(e.target.value as "default" | "asc" | "desc")
              }
            >
              <option value="default">{t("sortDefault")}</option>
              <option value="asc">{t("sortAsc")}</option>
              <option value="desc">{t("sortDesc")}</option>
            </select>
          </label>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <h3>{t("notFoundTitle")}</h3>
            <p>{t("notFoundDesc")}</p>
            <button
              type="button"
              className="primary-action"
              onClick={() => {
                setSearchQuery("");
                setSelectedSubcategory("");
                setAvailableOnly(false);
              }}
            >
              {t("resetFilters")}
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((product) => (
              <ProductCard key={product.id} item={product} />
            ))}
          </div>
        )}

        {guide.length > 0 && (
          <section className="archive-guide">
            {guide.map((item) => (
              <div key={item.question}>
                <h2>{item.question}</h2>
                <p>{item.answer}</p>
              </div>
            ))}
          </section>
        )}
      </main>

      <ShopFooter onOpenCart={() => setIsCartOpen(true)} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        catalogProducts={products}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </div>
  );
}

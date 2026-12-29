"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import BrandLogo from "@/components/BrandLogo";
import CartDrawer from "@/components/CartDrawer";
import CheckoutModal from "@/components/CheckoutModal";
import ShopFooter from "@/components/ShopFooter";
import { useI18n } from "@/lib/useI18n";

export type BrandSummaryCard = {
  slug: string;
  name: string;
  count: number;
};

export default function BrandsArchiveClient({
  brands,
}: {
  brands: BrandSummaryCard[];
}) {
  const { t, href, lang } = useI18n();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const visibleBrands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter((b) => b.name.toLowerCase().includes(q));
  }, [brands, searchQuery]);

  return (
    <div className="storefront">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="container archive-main">
        <nav aria-label="Breadcrumb" className="archive-breadcrumbs">
          <Link href={href("/")}>{t("home")}</Link>
          <span aria-hidden="true">/</span>
          <span className="text-gray-900 font-semibold">{t("brands")}</span>
        </nav>

        <header className="archive-header">
          <h1>{t("brands")}</h1>
          <p className="archive-intro">
            {lang === "ru"
              ? "Мировые бренды спортивного питания и витаминов в FitCoreShop. Выберите бренд, чтобы увидеть все оригинальные товары и цены."
              : "FitCoreShop’da taqdim etilgan jahon sport ozuqalari va vitamin brendlari. Kerakli brendni tanlab, barcha original mahsulotlarni ko‘ring."}
          </p>
          <p className="archive-count">
            {lang === "ru"
              ? `Брендов: ${visibleBrands.length}`
              : `${visibleBrands.length} ta brend`}
          </p>
        </header>

        <div className="brands-grid">
          {visibleBrands.map((b) => (
            <Link key={b.slug} href={href(`/brend/${b.slug}`)} className="brand-card">
              <div className="brand-logo-box">
                <BrandLogo brand={b.name} />
              </div>
              <div className="brand-card-foot">
                <span className="brand-card-name">
                  {b.name}{" "}
                  <span className="brand-card-count">({b.count})</span>
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </main>

      <ShopFooter onOpenCart={() => setIsCartOpen(true)} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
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

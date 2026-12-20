"use client";

import Link from "next/link";
import { CATEGORY_ROUTES } from "@/lib/catalogRoutes";
import { useI18n } from "@/lib/useI18n";

export default function ShopFooter({
  onOpenCart,
}: {
  onOpenCart: () => void;
}) {
  const { t, tCategory } = useI18n();

  return (
    <footer className="shop-footer">
      <div className="container">
        <div>
          <Link href="/" className="brand">
            FITCORE<span>SHOP</span>
          </Link>
          <p>{t("footerSlogan")}</p>
        </div>
        <div>
          <h3>{t("footerCatalog")}</h3>
          <Link href="/katalog">{t("allProducts")}</Link>
          {CATEGORY_ROUTES.map((cat) => (
            <Link key={cat.slug} href={`/katalog/${cat.slug}`}>
              {tCategory(cat.name)}
            </Link>
          ))}
        </div>
        <div>
          <h3>{t("footerCustomers")}</h3>
          <Link href="/#goals">{t("byGoal")}</Link>
          <Link href="/brend">{t("brands")}</Link>
          <Link href="/#delivery">{t("delivery")}</Link>
          <button type="button" onClick={onOpenCart}>
            {t("cart")}
          </button>
        </div>
      </div>
      <div className="container footer-bottom">{t("footerCopyright")}</div>
    </footer>
  );
}

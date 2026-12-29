"use client";

import Link from "next/link";
import { CATEGORY_ROUTES } from "@/lib/catalogRoutes";
import { usePathname } from "next/navigation";
import { localizePath, pathLanguage, stripLanguage } from "@/lib/localePath";
import { useI18n } from "@/lib/useI18n";

export default function ShopFooter({
  onOpenCart,
}: {
  onOpenCart: () => void;
}) {
  const { t, href, tCategory, setLanguage } = useI18n();
  const pathname = usePathname();
  const otherLang = pathLanguage(pathname) === "ru" ? "uz" : "ru";

  return (
    <footer className="shop-footer">
      <div className="container">
        <div>
          <Link href={href("/")} className="brand">
            FITCORE<span>SHOP</span>
          </Link>
          <p>{t("footerSlogan")}</p>
        </div>
        <div>
          <h3>{t("footerCatalog")}</h3>
          <Link href={href("/katalog")}>{t("allProducts")}</Link>
          {CATEGORY_ROUTES.map((cat) => (
            <Link key={cat.slug} href={href(`/katalog/${cat.slug}`)}>
              {tCategory(cat.name)}
            </Link>
          ))}
        </div>
        <div>
          <h3>{t("footerCustomers")}</h3>
          <Link href={href("/#goals")}>{t("byGoal")}</Link>
          <Link href={href("/brend")}>{t("brands")}</Link>
          <Link href={href("/#delivery")}>{t("delivery")}</Link>
          <Link
            href={localizePath(stripLanguage(pathname), otherLang)}
            hrefLang={otherLang}
            lang={otherLang}
            onClick={() => setLanguage(otherLang)}
          >
            {otherLang === "ru" ? "Русский" : "O‘zbekcha"}
          </Link>
          <button type="button" onClick={onOpenCart}>
            {t("cart")}
          </button>
        </div>
      </div>
      <div className="container footer-bottom">{t("footerCopyright")}</div>
    </footer>
  );
}

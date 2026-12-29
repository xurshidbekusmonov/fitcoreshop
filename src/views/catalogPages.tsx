import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BrandsArchiveClient from "@/components/BrandsArchiveClient";
import CatalogArchiveClient from "@/components/CatalogArchiveClient";
import type { Product } from "@/components/ProductCard";
import {
  CATEGORY_ROUTES,
  brandPath,
  categoryBySlug,
  groupProductsByBrand,
  matchesCategoryRoute,
} from "@/lib/catalogRoutes";
import { categorySeo } from "@/lib/categorySeo";
import type { Language } from "@/lib/languageStore";
import { catalogSortTier, isProductAvailable, subcategoriesForCategory } from "@/lib/productGoals";
import {
  breadcrumbStructuredData,
  buildSocialMetadata,
  collectionStructuredData,
  languageAlternates,
  serializeJsonLd,
  storefrontName,
} from "@/lib/productSeo";
import { loadStoreProducts } from "@/lib/storeCatalogServer";
import { translateCategory } from "@/lib/translations";

const labels = {
  uz: { home: "Bosh sahifa", catalog: "Katalog", brands: "Brendlar", all: "Barchasi", allBrands: "Barcha brendlar" },
  ru: { home: "Главная", catalog: "Каталог", brands: "Бренды", all: "Все", allBrands: "Все бренды" },
} as const;

const pageUrl = (path: string, lang: Language) => languageAlternates(path, lang).canonical;

function pageMetadata(path: string, lang: Language, title: string, description: string): Metadata {
  const alternates = languageAlternates(path, lang);
  return {
    title,
    description,
    alternates,
    ...buildSocialMetadata({ title, description, url: alternates.canonical, lang }),
  };
}

const loadProducts = async () => (await loadStoreProducts()) ?? [];
const sortForCatalog = (products: Product[]) =>
  [...products].sort((a, b) => catalogSortTier(a) - catalogSortTier(b));

function JsonLd({ data }: { data: unknown }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
  );
}

// --- /katalog

export async function catalogMetadata(lang: Language) {
  const products = await loadProducts();
  const available = products.filter(isProductAvailable).length;
  return lang === "ru"
    ? pageMetadata(
        "/katalog",
        lang,
        `Каталог спортивного питания в Ташкенте — цены | ${storefrontName}`,
        `Каталог FitCoreShop: ${products.length} товаров, в наличии ${available}. Протеин, креатин, гейнеры, BCAA и витамины с доставкой по Узбекистану.`,
      )
    : pageMetadata(
        "/katalog",
        lang,
        `Sport ozuqalari katalogi — narxlar, Toshkent | ${storefrontName}`,
        `FitCoreShop to‘liq katalogi: ${products.length} ta mahsulot (${available} tasi omborda mavjud). Protein, kreatin, geyner, BCAA va vitaminlar — O‘zbekiston bo‘ylab yetkazib berish.`,
      );
}

export async function CatalogView({ lang }: { lang: Language }) {
  const sorted = sortForCatalog(await loadProducts());
  const brands = groupProductsByBrand(sorted);
  const text = labels[lang];
  const heading = lang === "ru" ? "Каталог спортивного питания" : "Sport ozuqalari katalogi";
  const intro =
    lang === "ru"
      ? "Протеин, креатин, гейнеры, аминокислоты и витамины. Оригинальные товары с доставкой по Ташкенту и всему Узбекистану."
      : "Proteinlar, kreatin, geynerlar, aminokislotalar va vitaminlarning to‘liq ro‘yxati. 100% original mahsulotlar va O‘zbekiston bo‘ylab yetkazib berish.";

  return (
    <>
      <JsonLd
        data={collectionStructuredData({
          name: heading,
          description: intro,
          url: pageUrl("/katalog", lang),
          products: sorted,
          lang,
          breadcrumbs: [
            { name: text.home, url: pageUrl("/", lang) },
            { name: text.catalog, url: pageUrl("/katalog", lang) },
          ],
        })}
      />
      <CatalogArchiveClient
        heading={heading}
        intro={intro}
        breadcrumbs={[{ label: text.home, href: "/" }, { label: text.catalog }]}
        products={sorted}
        categoryLinks={CATEGORY_ROUTES.map((cat) => ({
          href: `/katalog/${cat.slug}`,
          label: translateCategory(cat.name, lang),
        }))}
        brandLinks={[
          ...brands.slice(0, 10).map((b) => ({ href: brandPath(b.name), label: `${b.name} (${b.count})` })),
          ...(brands.length > 10
            ? [{ href: "/brend", label: `${text.allBrands} (${brands.length})` }]
            : []),
        ]}
      />
    </>
  );
}

// --- /katalog/[slug]

async function loadCategory(slug: string, lang: Language) {
  const route = categoryBySlug(slug);
  if (!route) notFound();
  const products = sortForCatalog(
    (await loadProducts()).filter((p) => matchesCategoryRoute(p.category, route)),
  );
  return { route, products, seo: categorySeo(route, products, lang), path: `/katalog/${route.slug}` };
}

export async function categoryMetadata(slug: string, lang: Language) {
  const { seo, path } = await loadCategory(slug, lang);
  return pageMetadata(path, lang, `${seo.title} | ${storefrontName}`, seo.description);
}

export async function CategoryView({ slug, lang }: { slug: string; lang: Language }) {
  const { route, products, seo, path } = await loadCategory(slug, lang);
  const text = labels[lang];
  const allowed = subcategoriesForCategory(route.name);
  const present = new Set(products.map((p) => p.subcategory).filter(Boolean) as string[]);

  return (
    <>
      <JsonLd
        data={collectionStructuredData({
          name: seo.heading,
          description: seo.intro,
          url: pageUrl(path, lang),
          products,
          lang,
          breadcrumbs: [
            { name: text.home, url: pageUrl("/", lang) },
            { name: text.catalog, url: pageUrl("/katalog", lang) },
            { name: seo.name, url: pageUrl(path, lang) },
          ],
        })}
      />
      <CatalogArchiveClient
        heading={seo.heading}
        intro={seo.intro}
        breadcrumbs={[
          { label: text.home, href: "/" },
          { label: text.catalog, href: "/katalog" },
          { label: seo.name },
        ]}
        products={products}
        categoryLinks={[
          { href: "/katalog", label: text.all },
          ...CATEGORY_ROUTES.map((cat) => ({
            href: `/katalog/${cat.slug}`,
            label: translateCategory(cat.name, lang),
            active: cat.slug === route.slug,
          })),
        ]}
        subcategories={[
          ...allowed.filter((s) => present.has(s)),
          ...[...present].filter((s) => !allowed.includes(s)),
        ]}
        brandLinks={groupProductsByBrand(products)
          .slice(0, 12)
          .map((b) => ({ href: brandPath(b.name), label: `${b.name} (${b.count})` }))}
        guide={seo.guide}
      />
    </>
  );
}

// --- /brend

export async function brandsMetadata(lang: Language) {
  const count = groupProductsByBrand(await loadProducts()).length;
  return lang === "ru"
    ? pageMetadata(
        "/brend",
        lang,
        `Бренды спортивного питания в Ташкенте | ${storefrontName}`,
        `Мировые бренды в FitCoreShop (всего ${count}): Optimum Nutrition, NOW Foods, Rule 1, Kevin Levrone и другие. Оригинальные товары с доставкой по Узбекистану.`,
      )
    : pageMetadata(
        "/brend",
        lang,
        `Barcha sport ozuqasi brendlari | ${storefrontName}`,
        `FitCoreShop’da taqdim etilgan ${count} ta jahon brendi: Optimum Nutrition, NOW Foods, Rule 1, Kevin Levrone va boshqalar. 100% original kafolat.`,
      );
}

export async function BrandsView({ lang }: { lang: Language }) {
  const brands = groupProductsByBrand(await loadProducts());
  const text = labels[lang];
  const url = pageUrl("/brend", lang);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbStructuredData([
              { name: text.home, url: pageUrl("/", lang) },
              { name: text.brands, url },
            ]),
            {
              "@type": "CollectionPage",
              "@id": `${url}#collection`,
              url,
              name: lang === "ru" ? "Бренды спортивного питания" : "Sport ozuqasi brendlari",
              inLanguage: lang,
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: brands.length,
                itemListElement: brands.map((b, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: b.name,
                  url: pageUrl(brandPath(b.name), lang),
                })),
              },
            },
          ],
        }}
      />
      <BrandsArchiveClient
        brands={brands.map(({ slug, name, count }) => ({ slug, name, count }))}
      />
    </>
  );
}

// --- /brend/[slug]

async function loadBrand(slug: string) {
  const clean = slug.trim().toLowerCase();
  const group = groupProductsByBrand(await loadProducts()).find((b) => b.slug === clean);
  if (!group) notFound();
  return { group, path: brandPath(group.name) };
}

export async function brandMetadata(slug: string, lang: Language) {
  const { group, path } = await loadBrand(slug);
  return lang === "ru"
    ? pageMetadata(
        path,
        lang,
        `${group.name} — купить в Ташкенте, цены | ${storefrontName}`,
        `Оригинальные товары ${group.name} в FitCoreShop: ${group.count}, в наличии ${group.inStockCount}. Цены и доставка по Ташкенту и Узбекистану.`,
      )
    : pageMetadata(
        path,
        lang,
        `${group.name} — original mahsulotlar va narxlari | ${storefrontName}`,
        `${group.name} brendining ${group.count} xil original sport ozuqalari (${group.inStockCount} tasi omborda mavjud) FitCoreShop’da. Toshkent va O‘zbekiston bo‘ylab yetkazib berish.`,
      );
}

export async function BrandView({ slug, lang }: { slug: string; lang: Language }) {
  const { group, path } = await loadBrand(slug);
  const text = labels[lang];
  const products = sortForCatalog(group.products);
  const heading = lang === "ru" ? `${group.name} в Ташкенте` : `${group.name} mahsulotlari`;
  const intro =
    lang === "ru"
      ? `Оригинальное спортивное питание, витамины и добавки ${group.name}. Доставка по Ташкенту и всему Узбекистану.`
      : `${group.name} brendining 100% original sport ozuqalari, vitaminlari va qo‘shimchalari. Toshkent va O‘zbekiston bo‘ylab tez yetkazib berish.`;

  return (
    <>
      <JsonLd
        data={collectionStructuredData({
          name: heading,
          description: intro,
          url: pageUrl(path, lang),
          products,
          lang,
          breadcrumbs: [
            { name: text.home, url: pageUrl("/", lang) },
            { name: text.brands, url: pageUrl("/brend", lang) },
            { name: group.name, url: pageUrl(path, lang) },
          ],
        })}
      />
      <CatalogArchiveClient
        heading={heading}
        intro={intro}
        breadcrumbs={[
          { label: text.home, href: "/" },
          { label: text.brands, href: "/brend" },
          { label: group.name },
        ]}
        products={products}
        brandName={group.name}
        categoryLinks={[
          ...CATEGORY_ROUTES.filter((cat) =>
            products.some((p) => matchesCategoryRoute(p.category, cat)),
          ).map((cat) => ({
            href: `/katalog/${cat.slug}`,
            label: translateCategory(cat.name, lang),
          })),
          { href: "/brend", label: text.allBrands },
        ]}
      />
    </>
  );
}

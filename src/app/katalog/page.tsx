import type { Metadata } from "next";
import CatalogArchiveClient from "@/components/CatalogArchiveClient";
import {
  CATEGORY_ROUTES,
  brandPath,
  groupProductsByBrand,
} from "@/lib/catalogRoutes";
import { catalogSortTier, isProductAvailable } from "@/lib/productGoals";
import {
  buildSocialMetadata,
  collectionStructuredData,
  defaultOgImage,
  serializeJsonLd,
  storefrontName,
  storefrontOrigin,
} from "@/lib/productSeo";
import { loadStoreProducts } from "@/lib/storeCatalogServer";

export const dynamic = "force-dynamic";

const CANONICAL = `${storefrontOrigin}/katalog`;

export async function generateMetadata(): Promise<Metadata> {
  const products = (await loadStoreProducts()) ?? [];
  const inStockCount = products.filter(isProductAvailable).length;
  const title = `Barcha sport ozuqalari katalogi | ${storefrontName}`;
  const description = `FitCoreShop to‘liq katalogi: ${products.length} ta mahsulot (${inStockCount} tasi omborda mavjud). Protein, kreatin, geyner, BCAA va vitaminlar — O‘zbekiston bo‘ylab yetkazib berish.`;

  return {
    title,
    description,
    alternates: { canonical: CANONICAL },
    ...buildSocialMetadata({
      title,
      description,
      url: CANONICAL,
      images: [{ ...defaultOgImage }],
    }),
  };
}

export default async function KatalogIndexPage() {
  const allProducts = (await loadStoreProducts()) ?? [];
  const sorted = [...allProducts].sort(
    (a, b) => catalogSortTier(a) - catalogSortTier(b),
  );
  const brandGroups = groupProductsByBrand(sorted);

  const description = `FitCoreShop sport ozuqalari katalogidagi barcha ${sorted.length} ta original mahsulot. Toshkent va O‘zbekiston bo‘ylab tez yetkazib berish.`;

  const schema = serializeJsonLd(
    collectionStructuredData({
      name: "Sport ozuqalari katalogi",
      description,
      url: CANONICAL,
      products: sorted,
      breadcrumbs: [
        { name: "Bosh sahifa", url: `${storefrontOrigin}/` },
        { name: "Katalog", url: CANONICAL },
      ],
    }),
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schema }}
      />
      <CatalogArchiveClient
        heading="Sport ozuqalari katalogi"
        intro="Proteinlar, kreatin, geynerlar, aminokislotalar va vitaminlarning to‘liq ro‘yxati. 100% original mahsulotlar va O‘zbekiston bo‘ylab yetkazib berish."
        canonicalPath="/katalog"
        breadcrumbs={[
          { label: "Bosh sahifa", href: "/" },
          { label: "Katalog" },
        ]}
        products={sorted}
        categoryLinks={CATEGORY_ROUTES.map((cat) => ({
          href: `/katalog/${cat.slug}`,
          label: cat.name,
        }))}
        brandLinks={[
          ...brandGroups.slice(0, 10).map((b) => ({
            href: brandPath(b.name),
            label: `${b.name} (${b.count})`,
          })),
          ...(brandGroups.length > 10
            ? [{ href: "/brend", label: `Barcha brendlar (${brandGroups.length})` }]
            : []),
        ]}
      />
    </>
  );
}

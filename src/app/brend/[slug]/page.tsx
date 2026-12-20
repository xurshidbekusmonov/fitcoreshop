import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogArchiveClient from "@/components/CatalogArchiveClient";
import {
  CATEGORY_ROUTES,
  groupProductsByBrand,
  matchesCategoryRoute,
} from "@/lib/catalogRoutes";
import { catalogSortTier } from "@/lib/productGoals";
import {
  brandUrl,
  buildSocialMetadata,
  collectionStructuredData,
  defaultOgImage,
  serializeJsonLd,
  storefrontName,
  storefrontOrigin,
} from "@/lib/productSeo";
import { loadStoreProducts } from "@/lib/storeCatalogServer";

export const dynamic = "force-dynamic";

type BrandPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const cleanSlug = slug.trim().toLowerCase();
  const products = (await loadStoreProducts()) ?? [];
  const group = groupProductsByBrand(products).find((b) => b.slug === cleanSlug);
  if (!group) notFound();

  const title = `${group.name} — original mahsulotlar va narxlari | ${storefrontName}`;
  const description = `${group.name} brendining ${group.count} xil original sport ozuqalari (${group.inStockCount} tasi omborda mavjud) FitCoreShop’da. Toshkent va O‘zbekiston bo‘ylab yetkazib berish.`;
  const canonical = brandUrl(group.name);

  return {
    title,
    description,
    alternates: { canonical },
    ...buildSocialMetadata({
      title,
      description,
      url: canonical,
      images: [{ ...defaultOgImage }],
    }),
  };
}

export default async function BrendDetailPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const cleanSlug = slug.trim().toLowerCase();
  const products = (await loadStoreProducts()) ?? [];
  const group = groupProductsByBrand(products).find((b) => b.slug === cleanSlug);
  if (!group) notFound();

  const sorted = [...group.products].sort(
    (a, b) => catalogSortTier(a) - catalogSortTier(b),
  );
  const canonical = brandUrl(group.name);
  const intro = `${group.name} brendining 100% original sport ozuqalari, vitaminlari va qo‘shimchalari. Toshkent va O‘zbekiston bo‘ylab tez yetkazib berish.`;

  const brandCategoryRoutes = CATEGORY_ROUTES.filter((cat) =>
    sorted.some((p) => matchesCategoryRoute(p.category, cat)),
  );

  const schema = serializeJsonLd(
    collectionStructuredData({
      name: `${group.name} mahsulotlari`,
      description: intro,
      url: canonical,
      products: sorted,
      breadcrumbs: [
        { name: "Bosh sahifa", url: `${storefrontOrigin}/` },
        { name: "Brendlar", url: `${storefrontOrigin}/brend` },
        { name: group.name, url: canonical },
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
        heading={`${group.name} mahsulotlari`}
        intro={intro}
        canonicalPath={`/brend/${group.slug}`}
        breadcrumbs={[
          { label: "Bosh sahifa", href: "/" },
          { label: "Brendlar", href: "/brend" },
          { label: group.name },
        ]}
        products={sorted}
        brandName={group.name}
        categoryLinks={[
          ...brandCategoryRoutes.map((cat) => ({
            href: `/katalog/${cat.slug}`,
            label: cat.name,
          })),
          { href: "/brend", label: "Barcha brendlar" },
        ]}
      />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogArchiveClient from "@/components/CatalogArchiveClient";
import {
  CATEGORY_ROUTES,
  brandPath,
  categoryBySlug,
  groupProductsByBrand,
  matchesCategoryRoute,
} from "@/lib/catalogRoutes";
import {
  catalogSortTier,
  isProductAvailable,
  subcategoriesForCategory,
} from "@/lib/productGoals";
import {
  buildSocialMetadata,
  categoryUrl,
  collectionStructuredData,
  defaultOgImage,
  serializeJsonLd,
  storefrontName,
  storefrontOrigin,
} from "@/lib/productSeo";
import { loadStoreProducts } from "@/lib/storeCatalogServer";

export const dynamic = "force-dynamic";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const route = categoryBySlug(slug);
  if (!route) notFound();

  const allProducts = (await loadStoreProducts()) ?? [];
  const matching = allProducts.filter((p) =>
    matchesCategoryRoute(p.category, route),
  );
  const inStockCount = matching.filter(isProductAvailable).length;

  const title = `${route.seoTitle} | ${storefrontName}`;
  const description = `${route.seoDescription} Katalogda ${matching.length} ta mahsulot (${inStockCount} tasi omborda mavjud).`;
  const canonical = categoryUrl(route.name);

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

export default async function KatalogCategoryPage({
  params,
}: CategoryPageProps) {
  const { slug } = await params;
  const route = categoryBySlug(slug);
  if (!route) notFound();

  const allProducts = (await loadStoreProducts()) ?? [];
  const matching = allProducts
    .filter((p) => matchesCategoryRoute(p.category, route))
    .sort((a, b) => catalogSortTier(a) - catalogSortTier(b));

  const canonical = categoryUrl(route.name);
  const brandGroups = groupProductsByBrand(matching);
  const allowedSubcategories = subcategoriesForCategory(route.name);
  const presentSubcategories = new Set(
    matching.map((p) => p.subcategory).filter(Boolean) as string[],
  );
  const subcategories = allowedSubcategories
    .filter((s) => presentSubcategories.has(s))
    .concat(
      [...presentSubcategories].filter((s) => !allowedSubcategories.includes(s)),
    );

  const schema = serializeJsonLd(
    collectionStructuredData({
      name: route.name,
      description: route.seoDescription,
      url: canonical,
      products: matching,
      breadcrumbs: [
        { name: "Bosh sahifa", url: `${storefrontOrigin}/` },
        { name: "Katalog", url: `${storefrontOrigin}/katalog` },
        { name: route.name, url: canonical },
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
        heading={route.name}
        intro={route.intro}
        canonicalPath={`/katalog/${route.slug}`}
        breadcrumbs={[
          { label: "Bosh sahifa", href: "/" },
          { label: "Katalog", href: "/katalog" },
          { label: route.name },
        ]}
        products={matching}
        categoryLinks={[
          { href: "/katalog", label: "Barchasi" },
          ...CATEGORY_ROUTES.map((cat) => ({
            href: `/katalog/${cat.slug}`,
            label: cat.name,
            active: cat.slug === route.slug,
          })),
        ]}
        subcategories={subcategories}
        brandLinks={brandGroups.slice(0, 12).map((b) => ({
          href: brandPath(b.name),
          label: `${b.name} (${b.count})`,
        }))}
      />
    </>
  );
}

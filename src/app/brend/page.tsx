import type { Metadata } from "next";
import BrandsArchiveClient from "@/components/BrandsArchiveClient";
import { brandPath, groupProductsByBrand } from "@/lib/catalogRoutes";
import {
  buildSocialMetadata,
  defaultOgImage,
  serializeJsonLd,
  storefrontName,
  storefrontOrigin,
} from "@/lib/productSeo";
import { loadStoreProducts } from "@/lib/storeCatalogServer";

export const dynamic = "force-dynamic";

const CANONICAL = `${storefrontOrigin}/brend`;

export async function generateMetadata(): Promise<Metadata> {
  const products = (await loadStoreProducts()) ?? [];
  const brands = groupProductsByBrand(products);
  const title = `Barcha sport ozuqasi brendlari | ${storefrontName}`;
  const description = `FitCoreShop’da taqdim etilgan ${brands.length} ta jahon brendi: Optimum Nutrition, NOW Foods, Rule 1, Kevin Levrone va boshqalar. 100% original kafolat.`;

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

export default async function BrendIndexPage() {
  const products = (await loadStoreProducts()) ?? [];
  const brands = groupProductsByBrand(products);

  const schema = serializeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Bosh sahifa",
            item: `${storefrontOrigin}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Brendlar",
            item: CANONICAL,
          },
        ],
      },
      {
        "@type": "CollectionPage",
        "@id": `${CANONICAL}#collection`,
        url: CANONICAL,
        name: "Sport ozuqasi brendlari",
        description:
          "FitCoreShop do‘konidagi barcha original sport ozuqasi va vitamin brendlari.",
        inLanguage: "uz",
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: brands.length,
          itemListElement: brands.map((b, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: b.name,
            url: `${storefrontOrigin}${brandPath(b.name)}`,
          })),
        },
      },
    ],
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schema }}
      />
      <BrandsArchiveClient
        brands={brands.map((b) => ({
          slug: b.slug,
          name: b.name,
          count: b.count,
        }))}
      />
    </>
  );
}

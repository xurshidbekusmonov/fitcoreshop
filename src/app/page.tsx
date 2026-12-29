import type { Metadata } from "next";
import {
  buildSocialMetadata,
  defaultOgImage,
  serializeJsonLd,
  storefrontDescription,
  storefrontOrigin,
  storefrontStructuredData,
  storefrontTitle,
} from "@/lib/productSeo";
import { loadStoreProducts } from "@/lib/storeCatalogServer";
import StorefrontClient from "./StorefrontClient";

// Served from the CDN; product changes expire it through the catalog cache tag.
export const revalidate = 60;

export const metadata: Metadata = {
  title: storefrontTitle,
  description: storefrontDescription,
  alternates: { canonical: `${storefrontOrigin}/` },
  ...buildSocialMetadata({
    title: storefrontTitle,
    description: storefrontDescription,
    url: `${storefrontOrigin}/`,
    images: [{ ...defaultOgImage }],
  }),
};

export default async function Home() {
  const initialProducts = await loadStoreProducts();
  const schema = serializeJsonLd(storefrontStructuredData());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schema }}
      />
      <StorefrontClient initialProducts={initialProducts} />
    </>
  );
}

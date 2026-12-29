import type { Metadata } from "next";
import StorefrontClient from "@/app/StorefrontClient";
import type { Language } from "@/lib/languageStore";
import {
  buildSocialMetadata,
  languageAlternates,
  serializeJsonLd,
  storefrontDescription,
  storefrontDescriptionRu,
  storefrontStructuredData,
  storefrontTitle,
  storefrontTitleRu,
} from "@/lib/productSeo";
import { loadStoreProducts } from "@/lib/storeCatalogServer";

export function homeMetadata(lang: Language): Metadata {
  const title = lang === "ru" ? storefrontTitleRu : storefrontTitle;
  const description = lang === "ru" ? storefrontDescriptionRu : storefrontDescription;
  const alternates = languageAlternates("/", lang);
  return {
    title,
    description,
    alternates,
    ...buildSocialMetadata({ title, description, url: alternates.canonical, lang }),
  };
}

export async function HomeView({ lang }: { lang: Language }) {
  const initialProducts = await loadStoreProducts();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(storefrontStructuredData(lang)) }}
      />
      <StorefrontClient initialProducts={initialProducts} />
    </>
  );
}

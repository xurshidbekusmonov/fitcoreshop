import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import ProductDetail from "@/app/product/[id]/ProductDetail";
import type { Product } from "@/components/ProductCard";
import { categoryPath, categoryToSlug } from "@/lib/catalogRoutes";
import type { Language } from "@/lib/languageStore";
import {
  breadcrumbStructuredData,
  buildSocialMetadata,
  defaultOgImage,
  languageAlternates,
  productDescription,
  productDisplayName,
  productPageTitle,
  productSeoImageUrl,
  productStructuredData,
  serializeJsonLd,
} from "@/lib/productSeo";
import { readStoreId } from "@/lib/storeInput";
import { supabase } from "@/lib/supabase";
import { translateCategory } from "@/lib/translations";

const loadProduct = cache(async (id: string): Promise<Product> => {
  const productId = readStoreId(id);
  if (!productId) notFound();

  const { data, error } = await supabase.from("products").select("*").eq("id", productId).maybeSingle();
  if (error) throw new Error("Product lookup failed", { cause: error });
  if (!data) notFound();

  return { ...data, id: String(data.id) };
});

const productPath = (id: string) => `/product/${encodeURIComponent(id)}`;

export async function productMetadata(id: string, lang: Language): Promise<Metadata> {
  const product = await loadProduct(id);
  const title = productPageTitle(product, lang);
  const description = productDescription(product, lang);
  const alternates = languageAlternates(productPath(product.id), lang);
  const image = productSeoImageUrl(product);

  return {
    title,
    description,
    alternates,
    ...buildSocialMetadata({
      title,
      description,
      url: alternates.canonical,
      images: image ? [{ url: image, alt: productDisplayName(product) }] : [{ ...defaultOgImage }],
      lang,
    }),
  };
}

export async function ProductView({ id, lang }: { id: string; lang: Language }) {
  const product = await loadProduct(id);
  const url = (path: string) => languageAlternates(path, lang).canonical;
  const breadcrumbs = {
    "@context": "https://schema.org",
    ...breadcrumbStructuredData([
      { name: lang === "ru" ? "Главная" : "Bosh sahifa", url: url("/") },
      { name: lang === "ru" ? "Каталог" : "Katalog", url: url("/katalog") },
      ...(product.category && categoryToSlug(product.category)
        ? [{ name: translateCategory(product.category, lang), url: url(categoryPath(product.category)) }]
        : []),
      { name: productDisplayName(product), url: url(productPath(product.id)) },
    ]),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productStructuredData(product, lang)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }}
      />
      <ProductDetail key={product.id} initialProduct={product} />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Product } from "@/components/ProductCard";
import {
  buildSocialMetadata,
  defaultOgImage,
  productDescription,
  productDisplayName,
  productMetadataName,
  productStructuredData,
  productUrl,
  serializeJsonLd,
  storefrontName,
  validProductImageUrl,
} from "@/lib/productSeo";
import { readStoreId } from "@/lib/storeInput";
import { supabase } from "@/lib/supabase";
import ProductDetail from "./ProductDetail";

type ProductPageProps = { params: Promise<{ id: string }> };

const loadProduct = cache(async (id: string): Promise<Product> => {
  const productId = readStoreId(id);
  if (!productId) notFound();

  const { data, error } = await supabase.from("products").select("*").eq("id", productId).maybeSingle();
  if (error) throw new Error("Product lookup failed", { cause: error });
  if (!data) notFound();

  return { ...data, id: String(data.id) };
});

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await loadProduct((await params).id);
  const title = `${productMetadataName(product)} | ${storefrontName}`;
  const description = productDescription(product);
  const canonical = productUrl(product.id);
  const image = validProductImageUrl(product.image_url);
  const ogImages = image
    ? [{ url: image, alt: productDisplayName(product) }]
    : [{ ...defaultOgImage }];

  return {
    title,
    description,
    alternates: { canonical },
    ...buildSocialMetadata({
      title,
      description,
      url: canonical,
      images: ogImages,
    }),
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await loadProduct((await params).id);
  const schema = serializeJsonLd(productStructuredData(product));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
      <ProductDetail key={product.id} initialProduct={product} />
    </>
  );
}

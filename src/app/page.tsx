import type { Metadata } from "next";
import type { Product } from "@/components/ProductCard";
import {
  buildSocialMetadata,
  defaultOgImage,
  serializeJsonLd,
  storefrontDescription,
  storefrontOrigin,
  storefrontStructuredData,
  storefrontTitle,
} from "@/lib/productSeo";
import { supabase } from "@/lib/supabase";
import StorefrontClient from "./StorefrontClient";

export const dynamic = "force-dynamic";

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

async function loadInitialProducts(): Promise<Product[] | null> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }
  try {
    const { data, error } = await supabase.from("products").select("*");
    if (error || !data) return null;
    return data.map((item) => ({ ...item, id: String(item.id) }));
  } catch {
    return null;
  }
}

export default async function Home() {
  const initialProducts = await loadInitialProducts();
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

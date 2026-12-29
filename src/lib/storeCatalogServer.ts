import { createHash } from "node:crypto";
import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";
import type { Product } from "@/components/ProductCard";
import { CATALOG_COLUMNS } from "@/lib/catalogColumns";
import { supabase } from "@/lib/supabase";

const PAGE_SIZE = 500;
const CATALOG_TAG = "store-products";

/**
 * Base64 images would be inlined into every page's HTML, so point cards at the
 * image endpoint instead. The hash lets the CDN keep each version for a long time.
 */
function lightImageUrl(id: string, imageUrl?: string | null) {
  if (!imageUrl || !/^\s*data:image\//i.test(imageUrl)) {
    return imageUrl ?? undefined;
  }
  const version = createHash("sha1").update(imageUrl).digest("hex").slice(0, 10);
  return `/product/${encodeURIComponent(id)}/image?v=${version}`;
}

const loadCachedProducts = unstable_cache(
  async (): Promise<Product[]> => {
    const items: Product[] = [];
    for (let start = 0; ; start += PAGE_SIZE) {
      const { data, error } = await supabase
        .from("products")
        .select(CATALOG_COLUMNS)
        .order("id")
        .range(start, start + PAGE_SIZE - 1);

      // Throwing keeps a failed or partial read out of the cache.
      if (error || !data) throw new Error(error?.message || "Catalog read failed");
      for (const row of data) {
        const id = String(row.id);
        items.push({ ...row, id, image_url: lightImageUrl(id, row.image_url) });
      }
      if (data.length < PAGE_SIZE) return items;
    }
  },
  ["store-products-v1", process.env.NEXT_PUBLIC_SUPABASE_URL || ""],
  { tags: [CATALOG_TAG], revalidate: 60 },
);

/**
 * Returns all storefront products (card fields only) from the shared cache.
 * Returns null if Supabase env vars are not configured or the lookup fails.
 */
export const loadStoreProducts = cache(async (): Promise<Product[] | null> => {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }

  try {
    return await loadCachedProducts();
  } catch (error) {
    console.error("Catalog load failed", error);
    return null;
  }
});

/** Call from route handlers after changing products so prices and stock show immediately. */
export function expireStoreProducts() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
}

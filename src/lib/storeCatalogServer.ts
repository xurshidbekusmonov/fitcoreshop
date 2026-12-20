import { cache } from "react";
import type { Product } from "@/components/ProductCard";
import { supabase } from "@/lib/supabase";

const PAGE_SIZE = 500;

/**
 * Fetches all storefront products from Supabase once per server request.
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
    const items: Product[] = [];
    for (let start = 0; ; start += PAGE_SIZE) {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("id")
        .range(start, start + PAGE_SIZE - 1);

      if (error || !data) return items.length > 0 ? items : null;
      for (const row of data) {
        items.push({ ...row, id: String(row.id) });
      }
      if (data.length < PAGE_SIZE) return items;
    }
  } catch {
    return null;
  }
});

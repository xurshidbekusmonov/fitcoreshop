import type { MetadataRoute } from "next";
import {
  escapeSitemapXml,
  productUrl,
  storefrontOrigin,
  validProductImageUrl,
} from "@/lib/productSeo";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type SitemapRow = {
  id: string | number;
  image_url?: string | null;
  billz_updated_at?: string | null;
};

function parseValidDate(value?: string | null): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

async function fetchSitemapPage(
  start: number,
  pageSize: number,
  withUpdatedAt: boolean,
): Promise<{ data: SitemapRow[] | null; error: { code?: string; message?: string } | null }> {
  const query = withUpdatedAt
    ? supabase.from("products").select("id, image_url, billz_updated_at")
    : supabase.from("products").select("id, image_url");

  const { data, error } = await query.order("id").range(start, start + pageSize - 1);
  return { data: (data as SitemapRow[] | null) ?? null, error };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    {
      url: storefrontOrigin + "/",
      changeFrequency: "daily",
      priority: 1,
    },
  ];
  const pageSize = 500;
  let includeUpdatedAt = true;

  for (let start = 0; ; start += pageSize) {
    let result = await fetchSitemapPage(start, pageSize, includeUpdatedAt);

    if (
      result.error &&
      includeUpdatedAt &&
      (result.error.code === "42703" ||
        result.error.message?.includes("billz_updated_at"))
    ) {
      includeUpdatedAt = false;
      result = await fetchSitemapPage(start, pageSize, false);
    }

    if (result.error || !result.data) {
      throw new Error("Sitemap catalog lookup failed", { cause: result.error });
    }

    for (const row of result.data) {
      const image = validProductImageUrl(row.image_url);
      const lastModified = parseValidDate(row.billz_updated_at);
      entries.push({
        url: productUrl(String(row.id)),
        ...(lastModified && { lastModified }),
        changeFrequency: "weekly",
        priority: 0.8,
        ...(image && { images: [escapeSitemapXml(image)] }),
      });
    }

    if (result.data.length < pageSize) return entries;
  }
}

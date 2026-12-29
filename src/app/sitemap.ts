import type { MetadataRoute } from "next";
import { CATEGORY_ROUTES, brandToSlug } from "@/lib/catalogRoutes";
import {
  escapeSitemapXml,
  languageAlternates,
  productSeoImageUrl,
  storefrontOrigin,
} from "@/lib/productSeo";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type SitemapRow = {
  id: string | number;
  brand?: string | null;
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
    ? supabase.from("products").select("id, brand, image_url, billz_updated_at")
    : supabase.from("products").select("id, brand, image_url");

  const { data, error } = await query.order("id").range(start, start + pageSize - 1);
  return { data: (data as SitemapRow[] | null) ?? null, error };
}

/** Lists each page once per language, with hreflang links between the two. */
function withLanguages(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  return entries.flatMap((entry) => {
    const path = entry.url.slice(storefrontOrigin.length);
    return (["uz", "ru"] as const).map((lang) => {
      const { canonical, languages } = languageAlternates(path, lang);
      return { ...entry, url: canonical, alternates: { languages } };
    });
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    {
      url: storefrontOrigin + "/",
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${storefrontOrigin}/katalog`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...CATEGORY_ROUTES.map((cat) => ({
      url: `${storefrontOrigin}/katalog/${cat.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    {
      url: `${storefrontOrigin}/brend`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const brandLastModified = new Map<string, Date | undefined>();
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
      const image = productSeoImageUrl(row);
      const lastModified = parseValidDate(row.billz_updated_at);
      if (row.brand?.trim()) {
        const slug = brandToSlug(row.brand.trim());
        if (slug) {
          const prev = brandLastModified.get(slug);
          if (!prev || (lastModified && lastModified > prev)) {
            brandLastModified.set(slug, lastModified);
          }
        }
      }
      entries.push({
        url: `${storefrontOrigin}/product/${encodeURIComponent(String(row.id))}`,
        ...(lastModified && { lastModified }),
        changeFrequency: "weekly",
        priority: 0.8,
        ...(image && { images: [escapeSitemapXml(image)] }),
      });
    }

    if (result.data.length < pageSize) {
      for (const [slug, lastModified] of brandLastModified.entries()) {
        entries.push({
          url: `${storefrontOrigin}/brend/${slug}`,
          ...(lastModified && { lastModified }),
          changeFrequency: "weekly",
          priority: 0.8,
        });
      }
      return withLanguages(entries);
    }
  }
}

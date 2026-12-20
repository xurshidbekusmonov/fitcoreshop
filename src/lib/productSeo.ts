import type { Metadata } from "next";
import type { Product } from "@/components/ProductCard";
import { brandPath, categoryPath } from "@/lib/catalogRoutes";
import { hasProductImage, isProductAvailable } from "@/lib/productGoals";

export const storefrontOrigin = "https://www.fitcoreshop.uz";
export const storefrontName = "FitCoreShop";
export const storefrontTitle = "FITCORESHOP - Original Sport Ozuqalari";
export const storefrontDescription =
  "100% Original Sifat Kafolati. Protein, kreatin, geyner va vitaminlar. O‘zbekiston bo‘ylab yetkazib berish.";

export const defaultOgImage = {
  url: "/fitcore-training-banner.webp",
  width: 2172,
  height: 724,
  alt: "FitCoreShop — Original Sport Ozuqalari",
} as const;

type SocialImage = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};

/**
 * Builds consistent Open Graph and Twitter card metadata across pages.
 */
export function buildSocialMetadata({
  title,
  description,
  url,
  images = [defaultOgImage],
}: {
  title: string;
  description: string;
  url: string;
  images?: readonly SocialImage[];
}): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      locale: "uz_UZ",
      siteName: storefrontName,
      title,
      description,
      url,
      images: [...images],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.map((image) => image.url),
    },
  };
}

/**
 * Serializes JSON-LD safely for inline HTML script embedding.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

const dataImagePattern =
  /^data:(image\/(?:jpeg|jpg|png|webp|gif|avif));base64,([A-Za-z0-9+/=\s]+)$/i;

/**
 * Returns an HTTP(S) product image URL when it is not a placeholder asset.
 */
export function validProductImageUrl(imageUrl?: string | null): string | null {
  const image = imageUrl?.trim();
  if (!image || !/^https?:\/\//i.test(image) || !hasProductImage(image)) {
    return null;
  }
  return image;
}

/**
 * Parses safe raster base64 data URIs stored in the product catalog.
 */
export function parseDataImageUri(imageUrl?: string | null): {
  mimeType: string;
  bytes: Buffer;
} | null {
  const trimmed = imageUrl?.trim();
  if (!trimmed) return null;
  const match = dataImagePattern.exec(trimmed);
  if (!match) return null;
  const rawMime = match[1].toLowerCase();
  const mimeType = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
  const cleanBase64 = match[2].replace(/\s+/g, "");
  const bytes = Buffer.from(cleanBase64, "base64");
  if (!bytes.length) return null;
  return { mimeType, bytes };
}

export function productImageRouteUrl(id: string) {
  return `${storefrontOrigin}/product/${encodeURIComponent(id)}/image`;
}

/**
 * Resolves a crawlable HTTPS image URL for a product (direct URL or local image endpoint for data URIs).
 */
export function productSeoImageUrl(product: {
  id: string | number;
  image_url?: string | null;
}): string | null {
  const directUrl = validProductImageUrl(product.image_url);
  if (directUrl) return directUrl;
  if (parseDataImageUri(product.image_url)) {
    return productImageRouteUrl(String(product.id));
  }
  return null;
}

/**
 * Escapes XML special characters inside sitemap URLs.
 */
export function escapeSitemapXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

// Editorial names for the first in-stock creatine and protein pages selected for SEO.
const featuredProductNames: Readonly<Record<string, readonly [string, string]>> = {
  "aad8f0de-4ead-44f5-85dc-7bdbd91b558f": ["ON creatine 360g", "Optimum Nutrition Creatine 360 g"],
  "7fe0ab9b-daac-4eeb-8aa1-89e375e89ee7": ["Creatine Powder 300gr", "Optimum Nutrition Creatine Powder 300 g"],
  "0b6d780e-3c7a-4957-8dc2-8f539dd36cb9": ["Creatine Monohydrate 250 g", "Applied Nutrition Creatine Monohydrate 250 g"],
  "8fe8a747-c77f-4610-be4e-0350a2e41d0a": ["OstroVit Creatine monohydrate 300g", "OstroVit Creatine Monohydrate 300 g"],
  "135bd4ba-7307-4099-97b7-3f82e7bf44c0": ["muscletech creatine 450 g", "MuscleTech Creatine 450 g"],
  "bcaa5752-fb10-4464-8e40-36c3f693c008": ["my protein imoact whey 2,5kg", "Myprotein Impact Whey 2,5 kg"],
  "30317b12-e561-4727-ac84-cf8b004cd552": ["my protein isolate 1kg", "Myprotein Whey Isolate 1 kg"],
  "63e2ae7c-d848-4a8e-a875-154a36d04fa5": ["ON GOLD STANDART 2.02KG", "Optimum Nutrition Gold Standard Whey 2,02 kg"],
  "7ff4cf1e-153f-4845-b70f-bff59cfdd3fe": ["MuscleTech Nitro Tech Whey Protein 907 gr", "MuscleTech Nitro-Tech Whey Protein 907 g"],
  "fd46a6b7-fbdb-444b-92f9-b53f262efb2b": ["1 RULE WHEY ISOLATE 900G", "Rule 1 Whey Isolate 900 g"],
};

export function productUrl(id: string) {
  return `${storefrontOrigin}/product/${encodeURIComponent(id)}`;
}

export function categoryUrl(category?: string | null) {
  return `${storefrontOrigin}${categoryPath(category)}`;
}

export function brandUrl(brand: string) {
  return `${storefrontOrigin}${brandPath(brand)}`;
}

export function productDisplayName(product: Product) {
  const title = product.title.trim();
  const featured = featuredProductNames[product.id];
  return featured?.[0] === title ? featured[1] : title;
}

export function productMetadataName(product: Product) {
  const name = productDisplayName(product);
  const normalizedName = name.toLowerCase().replace(/[\s.,]/g, "");
  const details = [product.brand, product.weight_volume].filter((detail) => {
    const normalizedDetail = detail?.toLowerCase().replace(/[\s.,]/g, "");
    return normalizedDetail && !normalizedName.includes(normalizedDetail);
  });
  return [name, ...details].join(", ");
}

export function productDescription(product: Product) {
  return `${productMetadataName(product)} narxi va mavjudligini FitCoreShop’da ko‘ring. O‘zbekiston bo‘ylab yetkazib berish.`;
}

/**
 * Returns Schema.org Store and WebSite JSON-LD for the storefront homepage.
 */
export function storefrontStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Store",
        "@id": `${storefrontOrigin}/#store`,
        name: storefrontName,
        url: `${storefrontOrigin}/`,
        image: `${storefrontOrigin}${defaultOgImage.url}`,
        description: storefrontDescription,
        areaServed: {
          "@type": "Country",
          name: "Uzbekistan",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${storefrontOrigin}/#website`,
        url: `${storefrontOrigin}/`,
        name: storefrontName,
        inLanguage: "uz",
        publisher: {
          "@id": `${storefrontOrigin}/#store`,
        },
      },
    ],
  };
}

export function productStructuredData(product: Product) {
  const url = productUrl(product.id);
  const price = Number(product.price);
  const image = productSeoImageUrl(product);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: productDisplayName(product),
    url,
    description: productDescription(product),
    ...(image && { image }),
    ...(product.brand?.trim() && { brand: { "@type": "Brand", name: product.brand.trim() } }),
    ...(Number.isFinite(price) && price > 0 && {
      offers: {
        "@type": "Offer",
        url,
        price,
        priceCurrency: "UZS",
        availability: isProductAvailable(product) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    }),
  };
}

export type BreadcrumbItem = {
  name: string;
  url: string;
};

/**
 * Returns Schema.org BreadcrumbList + CollectionPage + ItemList JSON-LD for catalog and brand pages.
 */
export function collectionStructuredData({
  name,
  description,
  url,
  products,
  breadcrumbs,
}: {
  name: string;
  description: string;
  url: string;
  products: Product[];
  breadcrumbs: readonly BreadcrumbItem[];
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      },
      {
        "@type": "CollectionPage",
        "@id": `${url}#collection`,
        url,
        name,
        description,
        inLanguage: "uz",
        isPartOf: {
          "@id": `${storefrontOrigin}/#website`,
        },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: products.length,
          itemListElement: products.slice(0, 100).map((product, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: productUrl(product.id),
            name: productDisplayName(product),
          })),
        },
      },
    ],
  };
}

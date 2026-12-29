import type { Metadata } from "next";
import type { Product } from "@/components/ProductCard";
import { formatPrice } from "@/lib/formatPrice";
import type { Language } from "@/lib/languageStore";
import { localizePath } from "@/lib/localePath";
import { hasProductImage, isProductAvailable } from "@/lib/productGoals";

export const storefrontOrigin = "https://www.fitcoreshop.uz";
export const storefrontName = "FitCoreShop";
export const storefrontTitle =
  "Sport ozuqalari Toshkentda — protein, kreatin, geyner | FitCoreShop";
export const storefrontDescription =
  "Toshkentda original sport ozuqalari do‘koni: protein, kreatin, geyner, BCAA va vitaminlar narxlari. O‘zbekiston bo‘ylab yetkazib berish.";
export const storefrontTitleRu =
  "Спортивное питание в Ташкенте — протеин, креатин, гейнеры | FitCoreShop";
export const storefrontDescriptionRu =
  "Магазин оригинального спортивного питания в Ташкенте: цены на протеин, креатин, гейнеры, BCAA и витамины. Доставка по всему Узбекистану.";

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

/** Canonical and hreflang links for a page that exists in both languages. */
export function languageAlternates(path: string, lang: Language) {
  const url = (target: Language) => `${storefrontOrigin}${localizePath(path, target)}`;
  return {
    canonical: url(lang),
    languages: { uz: url("uz"), ru: url("ru"), "x-default": url("uz") },
  };
}

/**
 * Builds consistent Open Graph and Twitter card metadata across pages.
 */
export function buildSocialMetadata({
  title,
  description,
  url,
  images = [defaultOgImage],
  lang = "uz",
}: {
  title: string;
  description: string;
  url: string;
  images?: readonly SocialImage[];
  lang?: Language;
}): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      locale: lang === "ru" ? "ru_RU" : "uz_UZ",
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

export function productUrl(id: string, lang: Language = "uz") {
  return `${storefrontOrigin}${localizePath(`/product/${encodeURIComponent(id)}`, lang)}`;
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

function productText(product: Product, lang: Language) {
  const [first, second] =
    lang === "ru"
      ? [product.description_ru, product.description]
      : [product.description, product.description_ru];
  return (first || second || "").trim();
}

/** First sentence of the "Vazifasi" / "Назначение" line that catalog descriptions share. */
function productPurpose(product: Product, lang: Language) {
  const line = productText(product, lang).match(/^(?:Vazifasi|Назначение):\s*(.+)$/m)?.[1];
  const sentence = line?.match(/^.*?[.!?](?=\s+[A-ZА-ЯЁ‘O]|$)/)?.[0] ?? line ?? "";
  return sentence.length > 130 ? `${sentence.slice(0, 127).replace(/\s+\S*$/, "")}…` : sentence;
}

export function productPageTitle(product: Product, lang: Language = "uz") {
  const name = productMetadataName(product);
  return lang === "ru"
    ? `${name} — купить в Ташкенте, цена | ${storefrontName}`
    : `${name} narxi, Toshkentda sotib olish | ${storefrontName}`;
}

export function productDescription(product: Product, lang: Language = "uz") {
  const price = Number(product.price);
  const hasPrice = Number.isFinite(price) && price > 0;
  const name = productMetadataName(product);
  const purpose = productPurpose(product, lang);
  return (
    lang === "ru"
      ? [
          hasPrice ? `${name}: цена ${formatPrice(price)} сум.` : `${name}.`,
          purpose,
          "Доставка по Ташкенту и Узбекистану.",
        ]
      : [
          hasPrice ? `${name} narxi ${formatPrice(price)} so‘m.` : `${name}.`,
          purpose,
          "Toshkent va O‘zbekiston bo‘ylab yetkazib berish.",
        ]
  )
    .filter(Boolean)
    .join(" ");
}

/**
 * Returns Schema.org Store and WebSite JSON-LD for the storefront homepage.
 */
export function storefrontStructuredData(lang: Language = "uz") {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Store",
        "@id": `${storefrontOrigin}/#store`,
        name: storefrontName,
        url: `${storefrontOrigin}/`,
        image: `${storefrontOrigin}${defaultOgImage.url}`,
        description: lang === "ru" ? storefrontDescriptionRu : storefrontDescription,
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
        alternateName: ["Fitcore Shop", "fitcoreshop.uz"],
        inLanguage: ["uz", "ru"],
        publisher: {
          "@id": `${storefrontOrigin}/#store`,
        },
      },
    ],
  };
}

export function productStructuredData(product: Product, lang: Language = "uz") {
  const url = productUrl(product.id, lang);
  const price = Number(product.price);
  const image = productSeoImageUrl(product);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: productDisplayName(product),
    url,
    description: productText(product, lang) || productDescription(product, lang),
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

export function breadcrumbStructuredData(breadcrumbs: readonly BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Returns Schema.org BreadcrumbList + CollectionPage + ItemList JSON-LD for catalog and brand pages.
 */
export function collectionStructuredData({
  name,
  description,
  url,
  products,
  breadcrumbs,
  lang = "uz",
}: {
  name: string;
  description: string;
  url: string;
  products: Product[];
  breadcrumbs: readonly BreadcrumbItem[];
  lang?: Language;
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbStructuredData(breadcrumbs),
      {
        "@type": "CollectionPage",
        "@id": `${url}#collection`,
        url,
        name,
        description,
        inLanguage: lang,
        isPartOf: {
          "@id": `${storefrontOrigin}/#website`,
        },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: products.length,
          itemListElement: products.slice(0, 100).map((product, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: productUrl(product.id, lang),
            name: productDisplayName(product),
          })),
        },
      },
    ],
  };
}

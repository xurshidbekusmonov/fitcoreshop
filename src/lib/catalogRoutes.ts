import type { Product } from "@/components/ProductCard";

export type CategoryRoute = {
  slug: string;
  name: string;
  aliases: readonly string[];
  seoTitle: string;
  seoDescription: string;
  intro: string;
};

export const CATEGORY_ROUTES: readonly CategoryRoute[] = [
  {
    slug: "proteinlar",
    name: "Proteinlar",
    aliases: ["Proteinlar"],
    seoTitle: "Proteinlar — narxi va Toshkentda sotib olish",
    seoDescription:
      "100% original whey, isolate, hydrolyzed, casein va vegan proteinlar FitCoreShop’da. Toshkent va O‘zbekiston bo‘ylab tez yetkazib berish.",
    intro:
      "Mushak massasini oshirish va mashg‘ulotdan keyingi tiklanish uchun jahon brendlarining original zardob (whey), izolyat (isolate) va kazein proteinlari.",
  },
  {
    slug: "geynerlar",
    name: "Geynerlar",
    aliases: ["Geynerlar"],
    seoTitle: "Geynerlar (Mass Gainer) — narxi va Toshkentda sotib olish",
    seoDescription:
      "Vazn va sifatli mushak massasi yig‘ish uchun original geynerlar FitCoreShop’da. O‘zbekiston bo‘ylab tez yetkazib berish.",
    intro:
      "Vazn olish va kunlik kaloriya me’yorini to‘ldirish uchun yuqori sifatli uglevod-oqsil komplekslari hamda mass-geynerlar.",
  },
  {
    slug: "kreatin",
    name: "Kreatin",
    aliases: ["Kreatin"],
    seoTitle: "Kreatin (Creatine Monohydrate) — narxi va Toshkentda sotib olish",
    seoDescription:
      "Kuch, portlovchi energiya va chidamlilik uchun original kreatin monohidrat va komplekslar FitCoreShop’da. O‘zbekiston bo‘ylab yetkazib berish.",
    intro:
      "Mashg‘ulotlarda kuch ko‘rsatkichlarini va mushak hajmini oshirish uchun ilmiy isbotlangan kreatin monohidrat, HCL va kreatin komplekslari.",
  },
  {
    slug: "bcaa-aminolar",
    name: "BCAA & Aminolar",
    aliases: ["BCAA & Aminolar"],
    seoTitle: "BCAA va Aminokislotalar — narxi va Toshkentda sotib olish",
    seoDescription:
      "Mushaklarni himoyalash va tez tiklanish uchun original BCAA, EAA, glutamin va aminokislotalar FitCoreShop’da.",
    intro:
      "Mashg‘ulot paytida va undan keyin mushak to‘qimalarini tiklash uchun BCAA, EAA, L-Glutamine, L-Arginine va amino komplekslar.",
  },
  {
    slug: "energiya-pump",
    name: "Energiya & Pump",
    aliases: ["Energiya & Pump"],
    seoTitle: "Energiya va Pre-Workout (Pump) — narxi va Toshkentda sotib olish",
    seoDescription:
      "Mashg‘ulotdan oldingi quvvat, fokus va pamping uchun original pre-workout, sitrullin va beta-alanin FitCoreShop’da.",
    intro:
      "Kuchli mashg‘ulotlar uchun energiya, diqqat va qon aylanishini kuchaytiruvchi pre-workout, sitrullin va beta-alanin qo‘shimchalari.",
  },
  {
    slug: "yog-erituvchilar",
    name: "Yog‘ erituvchilar",
    aliases: ["Yog‘ erituvchilar", "Yog' erituvchilar"],
    seoTitle: "Yog‘ erituvchilar (L-Carnitine, Termogenik) — narxi va sotib olish",
    seoDescription:
      "Vazn tashlash va relyef uchun original L-karnitin, termogeniklar va ozish qo‘shimchalari FitCoreShop’da. O‘zbekiston bo‘ylab yetkazib berish.",
    intro:
      "Metabolizmni tezlashtirish, yog‘ yoqish va mashg‘ulot chidamliligini oshirish uchun L-Carnitine va termogenik komplekslar.",
  },
  {
    slug: "vitaminlar",
    name: "Vitaminlar",
    aliases: ["Vitaminlar"],
    seoTitle: "Sport vitaminlari, Omega-3 va minerallar — narxi va sotib olish",
    seoDescription:
      "Salomatlik, immunitet va bo‘g‘imlar uchun original multivitaminlar, Omega-3, D3, ZMA va kollagen FitCoreShop’da.",
    intro:
      "Kundalik salomatlik, bo‘g‘imlar mustahkamligi va immunitet uchun AQSh hamda Yevropa brendlarining multivitamin, Omega-3 va mineral majmualari.",
  },
  {
    slug: "tiklanish-kuch",
    name: "Tiklanish & Kuch",
    aliases: ["Tiklanish & Kuch"],
    seoTitle: "Tiklanish va Kuch qo‘shimchalari — narxi va sotib olish",
    seoDescription:
      "Tiklanish, chidamlilik va kuch uchun original testosteron busterlar, ashwagandha, HMB va izotoniklar FitCoreShop’da.",
    intro:
      "Yuqori yuklamali mashqlardan so‘ng organizmni tez tiklash uchun adaptogenlar, testosteron busterlar va elektrolit ichimliklar.",
  },
  {
    slug: "aksessuarlar-sheykerlar",
    name: "Aksessuarlar & Sheykerlar",
    aliases: ["Aksessuarlar & Sheykerlar"],
    seoTitle: "Sport sheykerlari va fitnes aksessuarlari — narxi va sotib olish",
    seoDescription:
      "Original sport sheykerlari, suv idishlari va mashg‘ulot aksessuarlari FitCoreShop’da. Toshkent va O‘zbekiston bo‘ylab yetkazib berish.",
    intro:
      "Protein va boshqa sport ichimliklarini qulay tayyorlash hamda mashg‘ulot jarayoni uchun mustahkam sheykerlar va sport aksessuarlari.",
  },
];

function normalizeCategoryKey(value?: string | null): string {
  return String(value || "")
    .trim()
    .replace(/[‘’`]/g, "'")
    .toLowerCase();
}

export function categoryBySlug(slug: string): CategoryRoute | null {
  const clean = slug.trim().toLowerCase();
  return CATEGORY_ROUTES.find((entry) => entry.slug === clean) ?? null;
}

export function categoryToSlug(category?: string | null): string | null {
  const key = normalizeCategoryKey(category);
  if (!key || key === "barchasi") return null;
  const match = CATEGORY_ROUTES.find((entry) =>
    entry.aliases.some((alias) => normalizeCategoryKey(alias) === key),
  );
  return match?.slug ?? null;
}

export function categoryPath(category?: string | null): string {
  const slug = categoryToSlug(category);
  return slug ? `/katalog/${slug}` : "/katalog";
}

export function matchesCategoryRoute(
  productCategory: string | null | undefined,
  route: CategoryRoute,
): boolean {
  const key = normalizeCategoryKey(productCategory);
  return route.aliases.some((alias) => normalizeCategoryKey(alias) === key);
}

export function brandToSlug(brand: string): string {
  return brand
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['‘’`"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function brandPath(brand: string): string {
  const slug = brandToSlug(brand);
  return slug ? `/brend/${slug}` : "/brend";
}

export type BrandGroup = {
  slug: string;
  name: string;
  count: number;
  inStockCount: number;
  products: Product[];
};

export function groupProductsByBrand(products: Product[]): BrandGroup[] {
  const groups = new Map<
    string,
    { slug: string; nameCounts: Map<string, number>; products: Product[]; inStockCount: number }
  >();

  for (const product of products) {
    const trimmed = product.brand?.trim();
    if (!trimmed) continue;
    const slug = brandToSlug(trimmed);
    if (!slug) continue;

    let entry = groups.get(slug);
    if (!entry) {
      entry = {
        slug,
        nameCounts: new Map(),
        products: [],
        inStockCount: 0,
      };
      groups.set(slug, entry);
    }

    entry.products.push(product);
    entry.nameCounts.set(trimmed, (entry.nameCounts.get(trimmed) || 0) + 1);
    if (product.stock !== 0 && product.in_stock !== false) {
      entry.inStockCount += 1;
    }
  }

  return [...groups.values()]
    .map((entry) => {
      const canonicalName = [...entry.nameCounts.entries()].sort(
        (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
      )[0][0];

      return {
        slug: entry.slug,
        name: canonicalName,
        count: entry.products.length,
        inStockCount: entry.inStockCount,
        products: entry.products,
      };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

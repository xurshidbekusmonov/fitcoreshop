export const PRODUCT_GOALS = [
  "Mushak o‘stirish",
  "Vazn yig‘ish",
  "Vazn tashlash",
  "Mashq va tiklanish",
  "Kundalik salomatlik",
] as const;

export const PRODUCT_CATEGORIES = [
  "Proteinlar",
  "Geynerlar",
  "Kreatin",
  "BCAA & Aminolar",
  "Energiya & Pump",
  "Yog‘ erituvchilar",
  "Vitaminlar",
  "Tiklanish & Kuch",
  "Aksessuarlar & Sheykerlar",
] as const;

export const SUBCATEGORIES_BY_CATEGORY: Record<string, readonly string[]> = {
  Proteinlar: [
    "Whey (Zardob)",
    "Isolate",
    "Hydrolyzed",
    "Casein",
    "Vegan & Multi",
  ],
  Geynerlar: ["Mass Gainer", "Lean & Complex Gainer", "Carbo"],
  Kreatin: ["Monohydrate", "HCL", "Creatine Complex"],
  "BCAA & Aminolar": [
    "BCAA",
    "EAA",
    "L-Glutamine",
    "L-Arginine & AAKG",
    "Amino Complex",
  ],
  "Energiya & Pump": [
    "Pre-Workout",
    "Citrulline",
    "Beta-Alanine",
    "Guarana & Caffeine",
  ],
  "Yog‘ erituvchilar": ["L-Carnitine", "Thermogenic", "Yohimbine & Slim"],
  Vitaminlar: [
    "Multivitamin",
    "Omega-3",
    "Minerallar & ZMA",
    "Collagen & Bo‘g‘imlar",
    "Vitamin D3",
    "Bolalar uchun",
    "Maxsus qo‘shimchalar",
  ],
  "Tiklanish & Kuch": [
    "Testo Booster & Tribulus",
    "Ashwagandha & Adaptogen",
    "HMB",
    "Isotonic & Elektrolitlar",
  ],
  "Aksessuarlar & Sheykerlar": [
    "Sheykerlar & Suv idishlari",
    "Sumka va Ryukzaklar",
    "Tizzabog‘ va Bilak himoyasi",
    "Fitnes anjomlari",
  ],
};

export const ALL_SUBCATEGORIES = Object.values(
  SUBCATEGORIES_BY_CATEGORY,
).flat();

export function subcategoriesForCategory(category?: string | null): string[] {
  if (!category || category === "Barchasi") return ALL_SUBCATEGORIES;
  return [...(SUBCATEGORIES_BY_CATEGORY[category] || [])];
}

export function productGoal(product: {
  goal?: string | null;
  category?: string;
}) {
  if (product.goal) return product.goal;
  return (
    (
      {
        Proteinlar: PRODUCT_GOALS[0],
        Geynerlar: PRODUCT_GOALS[1],
        "Yog‘ erituvchilar": PRODUCT_GOALS[2],
        "Yog' erituvchilar": PRODUCT_GOALS[2],
        Kreatin: PRODUCT_GOALS[3],
        "BCAA & Aminolar": PRODUCT_GOALS[0],
        "Energiya & Pump": PRODUCT_GOALS[3],
        "Tiklanish & Kuch": PRODUCT_GOALS[3],
        Vitaminlar: PRODUCT_GOALS[4],
        "Aksessuarlar & Sheykerlar": PRODUCT_GOALS[3],
      } as Record<string, string>
    )[product.category || ""] || ""
  );
}

export function hasProductImage(imageUrl?: string | null): boolean {
  const url = String(imageUrl || "").trim().toLowerCase();
  if (!url || url.includes("product-placeholder") || url.includes("unsplash")) {
    return false;
  }
  return (
    url.startsWith("https://") ||
    url.startsWith("http://") ||
    url.startsWith("data:image/") ||
    /^\/product\/[^/]+\/image(\?|$)/.test(url)
  );
}

export function isProductAvailable(product: {
  stock?: number | null;
  in_stock?: boolean | null;
}): boolean {
  return product.stock !== 0 && product.in_stock !== false;
}

export function catalogSortTier(product: {
  image_url?: string | null;
  stock?: number | null;
  in_stock?: boolean | null;
}): number {
  const available = isProductAvailable(product);
  const withImage = hasProductImage(product.image_url);
  if (available && withImage) return 0;
  if (available && !withImage) return 1;
  if (!available && withImage) return 2;
  return 3;
}

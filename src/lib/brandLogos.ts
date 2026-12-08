const BRAND_LOGO_FILES: Record<string, string> = {
  "21st century": "/brands/21st-century.png",
  "7nutrition": "/brands/7nutrition.svg",
  "allmax nutrition": "/brands/allmax-nutrition.png",
  allmax: "/brands/allmax-nutrition.png",
  animal: "/brands/animal.png",
  "applied nutrition": "/brands/applied-nutrition.jpg",
  biotechusa: "/brands/biotechusa.svg",
  "biotech usa": "/brands/biotechusa.svg",
  "bpi sports": "/brands/bpi-sports.png",
  bpi: "/brands/bpi-sports.png",
  bsn: "/brands/bsn.png",
  "california gold nutrition": "/brands/california-gold-nutrition.png",
  "carlson labs": "/brands/carlson-labs.svg",
  carlson: "/brands/carlson-labs.svg",
  cellucor: "/brands/cellucor.png",
  childlife: "/brands/childlife.png",
  codeage: "/brands/codeage.png",
  dymatize: "/brands/dymatize.svg",
  dynamic: "/brands/dynamic.png",
  dynamik: "/brands/dynamic.png",
  ecovita: "/brands/ecovita.jpg",
  "fa nutrition": "/brands/fa-nutrition.png",
  fitcore: "/brands/fitcore.svg",
  "fitcore gear": "/brands/fitcore.svg",
  "gat sport": "/brands/gat-sport.png",
  gat: "/brands/gat-sport.png",
  "insane labz": "/brands/insane-labz.png",
  "jnx sports": "/brands/jnx-sports.jpg",
  justfit: "/brands/justfit.svg",
  "kevin levrone": "/brands/kevin-levrone.jpg",
  maxler: "/brands/maxler.svg",
  maxmedix: "/brands/maxmedix.jpg",
  maxpro: "/brands/maxpro.jpg",
  mpn: "/brands/mpn.jpg",
  musclemeds: "/brands/musclemeds.png",
  "muscle rulz": "/brands/muscle-rulz.png",
  muscletech: "/brands/muscletech.png",
  mutant: "/brands/mutant.png",
  myprotein: "/brands/myprotein.png",
  "nature's plus": "/brands/natures-plus.svg",
  "natures plus": "/brands/natures-plus.svg",
  "nature's way": "/brands/natures-way.png",
  "natures way": "/brands/natures-way.png",
  "now foods": "/brands/now-foods.jpg",
  now: "/brands/now-foods.jpg",
  "nutrex research": "/brands/nutrex-research.svg",
  nutrex: "/brands/nutrex-research.svg",
  "olimp sport nutrition": "/brands/olimp-sport-nutrition.svg",
  olimp: "/brands/olimp-sport-nutrition.svg",
  "optimum nutrition": "/brands/optimum-nutrition.png",
  "optimum system": "/brands/optimum-system.png",
  ostrovit: "/brands/ostrovit.svg",
  primekraft: "/brands/primekraft.svg",
  "pro-esthatic": "/brands/pro-esthatic.jpg",
  "pure vita labs": "/brands/pure-vita-labs.png",
  quamtrax: "/brands/quamtrax.svg",
  "ronnie coleman": "/brands/ronnie-coleman.svg",
  "rule 1": "/brands/rule-1.svg",
  "rule one": "/brands/rule-1.svg",
  solaray: "/brands/solaray.png",
  solgar: "/brands/solgar.png",
  "sports research": "/brands/sports-research.jpg",
  "swiss bork": "/brands/swiss-bork.png",
  "ultimate nutrition": "/brands/ultimate-nutrition.png",
  "uncrowned king": "/brands/uncrowned-king.jpg",
  "unkrowned king": "/brands/uncrowned-king.jpg",
  usn: "/brands/usn.png",
  "vital proteins": "/brands/vital-proteins.png",
  xtend: "/brands/xtend.png",
  "yava labs": "/brands/yava-labs.png",
  "zoomad labs": "/brands/zoomad-labs.jpg",
};

/** Returns the static logo asset path for a catalog brand, or null if none exists. */
export function getBrandLogoSrc(brand: string): string | null {
  const key = brand.toLowerCase().trim().replace(/\s+/g, " ");
  return BRAND_LOGO_FILES[key] ?? null;
}

/** Builds a concise 2-3 character monogram fallback for brands without a logo asset. */
export function getBrandMonogram(brand: string): string {
  const clean = brand.trim();
  if (!clean) return "•";
  const words = clean.split(/[\s-]+/).filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  }
  return clean.slice(0, clean.length <= 3 ? 3 : 2).toUpperCase();
}

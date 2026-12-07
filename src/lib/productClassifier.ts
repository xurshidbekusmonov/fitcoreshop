export type ClassifiedProduct = {
  brand: string;
  category: string;
  subcategory: string;
  goal: string;
  weight_volume: string;
  flavor: string;
  description: string;
  description_ru: string;
};

const BRAND_RULES: [RegExp, string][] = [
  [/\b(optimum\s*system|os\s+(mass|pure|l[\s-]?carnitine)|^mass\s*gainer\s*1kg)\b/i, "Optimum System"],
  [
    /\b(optimum\s*nutrition|\bon\b|opti[\s-]?men|opti[\s-]?women|serious\s*mass|gold\s*standard|gold\s*standart|amino\s*energy|100%\s*whey\s*gold\s*standard)\b/i,
    "Optimum Nutrition",
  ],
  [/\b(rule\s*1|1\s*rule|1rule|rule\s*one|\br1\b)\b/i, "Rule 1"],
  [
    /\b(olimp|rocky\s*athletes|gain\s*bolic|iso\s*plus|tribusteron|chela[\s-]?zink|hydrotonik)\b/i,
    "Olimp Sport Nutrition",
  ],
  [
    /\b(kevin\s*levron\w*|levrone|levro|shaaboom|anabolic\s*mass|anabolic\s*gold|gold\s*creatine|gold\s*glutamin|gold\s*tribulus|gold\s*beef|gold\s*bcaa|gold\s*whey\s*2kg|gold\s*iso|gold\s*citruline|gold\s*lean\s*mass|gold\s*l\s*carnitine)\b/i,
    "Kevin Levrone",
  ],
  [
    /\b(applied\s*nutrition|aplleied|app\s*nut\w*|app\s*nur|critical\s*mass|\ban\s+(pump|hydration)\b)\b/i,
    "Applied Nutrition",
  ],
  [/\b(carnivor)\b/i, "MuscleMeds"],
  [
    /\b(muscle\s*tech|muscletech|muscle\s*tex|nitro\s*tech|amino\s*build|platinum\s*100%\s*glutamine|\bmt\b)\b/i,
    "MuscleTech",
  ],
  [/\b(all\s*max|allmax|acuts|\begt\b|zmx2|tribx90)\b/i, "ALLMAX Nutrition"],
  [/\b(mutant|creakong)\b/i, "Mutant"],
  [/\b(quamtrax)\b/i, "Quamtrax"],
  [/\b(dynamik|dynamic|dynamc)\b/i, "Dynamic"],
  [/\b(roni\w*\s*colleman|ronnie\s*coleman|\brc\b)\b/i, "Ronnie Coleman"],
  [/\b(muscle\s*ru[lz]+)\b/i, "Muscle Rulz"],
  [/\b(maxler)\b/i, "Maxler"],
  [/\b(now\s*foods|\bnow\b|magnesium\s*malate|ultra\s*omega)/i, "NOW Foods"],
  [/\b(bsn|syntha|syhnta|aminox|amino\s*x|cellmass|no\s*x-?plode)\b/i, "BSN"],
  [/\b(dymatize)\b/i, "Dymatize"],
  [/\b(bio\s*tech|biotech\s*usa|tribulus\s*maximus)\b/i, "BioTechUSA"],
  [/\b(ostro\s*vit\w*|ostrovit)\b/i, "OstroVit"],
  [/\b(gat\b)\b/i, "GAT Sport"],
  [/\b(nutrex|lipo\s*6)\b/i, "Nutrex Research"],
  [/\b(max\s*pro|maxpro)\b/i, "MaxPro"],
  [/\b(just\s*fit|justfit)\b/i, "JustFit"],
  [/\b(insane\s*labz|psychotic)\b/i, "Insane Labz"],
  [/\b(jnx\s*sport\w*|shadow\s*pre|the\s*curse)\b/i, "JNX Sports"],
  [/\b(animal)\b/i, "Animal"],
  [/\b(universal)\b/i, "Universal Nutrition"],
  [/\b(bpi)\b/i, "BPI Sports"],
  [/\b(ultimate\s*nutrition|prostar|muscle\s*juice)\b/i, "Ultimate Nutrition"],
  [/\b(pure\s*vita\s*labs)\b/i, "Pure Vita Labs"],
  [/\b(vital\s*proteins)\b/i, "Vital Proteins"],
  [/\b(21\s*st\s*century|21\s*century|21\s*cent)\b/i, "21st Century"],
  [/\b(natures?\s*'\s*way|nature'?s\s*way|natures\s*mini)\b/i, "Nature's Way"],
  [/\b(nature'?s\s*plus|natures\s*plus)\b/i, "Nature's Plus"],
  [/\b(carlson)\b/i, "Carlson Labs"],
  [/\b(californi(?:ya|a)\s*gold)\b/i, "California Gold Nutrition"],
  [/\b(child\s*life|childlife|mini\s*drops)\b/i, "ChildLife"],
  [/\b(solaray|solary|tongkat\s*ali)\b/i, "Solaray"],
  [/\b(solgar)\b/i, "Solgar"],
  [/\b(sport\s*research|sports\s*research)\b/i, "Sports Research"],
  [/\b(max\s*medix|maxmedix)\b/i, "Maxmedix"],
  [
    /\b(my\s*pro[ty]ein|myprotein|my\s*whey|my\s*alpha\s*men|my\s*ashvaganda|my\s*creatin|my\s*origin)\b/i,
    "Myprotein",
  ],
  [/\b(c4\b|cellucor)\b/i, "Cellucor"],
  [/\b(xtend)\b/i, "XTEND"],
  [/\b(yava)\b/i, "Yava Labs"],
  [/\b(fa\s*skull|skull\s*labs)\b/i, "FA Nutrition"],
  [/\b(reekful)\b/i, "Reekful"],
  [/\b(swiss)\b/i, "Swiss Bork"],
  [/\b(codeage)\b/i, "Codeage"],
  [/\b(ecovita)\b/i, "ECOvita"],
  [/\b(primekraft)\b/i, "PrimeKraft"],
  [/\b(zoomad)\b/i, "Zoomad Labs"],
  [/\b(gold\s*ashwagandha)\b/i, "Olimp Sport Nutrition"],
  [/\b(unkrowned|uncrowned)\b/i, "Uncrowned King"],
  [/\b(pro-?esthatic)\b/i, "Pro-Esthatic"],
  [/\b(mpn)\b/i, "MPN"],
  [/\b(usn)\b/i, "USN"],
  [/\b(ice)\b/i, "ICE"],
  [/\b(nike)\b/i, "Nike"],
  [/\b(adidas)\b/i, "Adidas"],
  [/\b(under\s*armour)\b/i, "Under Armour"],
  [/\b(jordan)\b/i, "Jordan"],
  [/\b(li\s*ning)\b/i, "Li-Ning"],
  [/\b(alo)\b/i, "Alo"],
  [/\b(lacoste)\b/i, "Lacoste"],
  [/\b(gucci)\b/i, "Gucci"],
  [/\b(herbalife)\b/i, "Herbalife"],
  [/\b(sport\s*max|sport\s*kx|sportlife)\b/i, "Sport Max"],
  [/\b(ming\s*kai)\b/i, "Ming Kai"],
  [/\b(jble)\b/i, "JBLE"],
  [/\b(velvet)\b/i, "Velvet"],
];

export function normalizeBrandName(title: string, rawBrand?: string | null): string {
  const combined = `${title} ${rawBrand || ""}`.trim();
  for (const [pattern, canonical] of BRAND_RULES) {
    if (pattern.test(combined)) return canonical;
  }
  const cleanRaw = (rawBrand || "").trim();
  if (cleanRaw && !/^(boshqa|standart|muscl)$/i.test(cleanRaw)) {
    return cleanRaw;
  }
  if (
    /\b(sumka|shaker|shekr|suv idish|espander|kist|lamka|prigalka|tarozi|knee|wrist|yoga|velo|tizzabog)\b/i.test(
      title,
    )
  ) {
    return "FitCore Gear";
  }
  return "FitCore";
}

export function normalizeWeightVolume(
  title: string,
  currentWeight?: string | null,
): string {
  const curr = (currentWeight || "").trim();
  const currUseful =
    curr && !/^(1 dona|null|undefined|standart)$/i.test(curr) ? curr : "";

  const patterns = [
    /(\d+(?:[.,]\d+)?\s*(?:kg|gr|g|ml|l|caps|cap|tabs|tab|softgels|softgel|vcaps|packs|pack|serv|ser)\b)/i,
    /\b(1\s*флакон)\b/i,
  ];
  for (const pat of patterns) {
    const m = title.match(pat);
    if (m) {
      let val = m[1].replace(",", ".").replace(/\s+/g, " ").trim();
      if (/1\s*флакон/i.test(val)) val = "25 ml";
      if (!currUseful || /^\d+$/.test(currUseful)) return val;
    }
  }

  if (currUseful) {
    if (/^\d+$/.test(currUseful)) {
      if (/\b(tab|tabs|multi|vit)\b/i.test(title)) return `${currUseful} tabs`;
      if (/\b(cap|caps|vcaps)\b/i.test(title)) return `${currUseful} caps`;
      if (/\b(ml)\b/i.test(title)) return `${currUseful} ml`;
      return `${currUseful} g`;
    }
    return currUseful.replace(",", ".").replace(/\s+/g, " ").trim();
  }

  const bareNumber = title.match(
    /\b(100|120|90|60|30|288|300|500)\s*$/i,
  );
  if (bareNumber) {
    const n = Number(bareNumber[1]);
    if (n === 288 || n === 300 || n === 500) return `${n} g`;
    return `${n} tabs`;
  }
  return "1 dona";
}

const FLAVOR_FIXES: [RegExp, string][] = [
  [/chocalate|chocolate/i, "Chocolate"],
  [/chocolate\s*fudge|chocalate\s*fudge/i, "Chocolate Fudge"],
  [/chocolate\s*mint/i, "Chocolate Mint"],
  [/chocolate\s*dream/i, "Chocolate Dream"],
  [/extreme\s*milk\s*chocolate/i, "Extreme Milk Chocolate"],
  [/double\s*rich\s*chocolate/i, "Double Rich Chocolate"],
  [/rich\s*choca?late/i, "Rich Chocolate"],
  [/cookies\s*[&/]\s*cream/i, "Cookies & Cream"],
  [/vanilla\s*ice\s*cream/i, "Vanilla Ice Cream"],
  [/vanilla\s*crem[ei]/i, "Vanilla Cream"],
  [/vanilla/i, "Vanilla"],
  [/strawberry\s*cream/i, "Strawberry Cream"],
  [/strawberry/i, "Strawberry"],
  [/banana/i, "Banana"],
  [/blue\s*raspberry/i, "Blue Raspberry"],
  [/blue\s*berry|blueberry/i, "Blueberry"],
  [/green\s*apple/i, "Green Apple"],
  [/sour\s*apple/i, "Sour Apple"],
  [/fruit\s*punch/i, "Fruit Punch"],
  [/fruite?\s*creal/i, "Fruity Cereal"],
  [/watermelon/i, "Watermelon"],
  [/grape/i, "Grape"],
  [/pineapple|ananas/i, "Pineapple"],
  [/lemon\s*(and|&)?\s*l[ia]me/i, "Lemon & Lime"],
  [/lemon/i, "Lemon"],
  [/sitrus|citrus/i, "Citrus"],
  [/sour\s*cherry|wild\s*cherry|cherry\s*rush/i, "Cherry"],
  [/cola/i, "Cola"],
  [/mint/i, "Mint"],
  [/sangria/i, "Sangria"],
  [/snow\s*cone/i, "Snow Cone"],
  [/dragon\s*fruit/i, "Dragon Fruit"],
  [/tropical/i, "Tropical"],
  [/artic\s*berry|arctic\s*berry/i, "Arctic Berry"],
  [/ta['’`]?msiz|neutral|unflavored/i, "Ta’msiz (Neutral)"],
  [/turli/i, "Turli xil"],
];

export function normalizeFlavor(
  title: string,
  currentFlavor?: string | null,
  category?: string,
): string {
  const cf = (currentFlavor || "").trim();
  const checkText = cf && !/^standart$/i.test(cf) ? `${cf} ${title}` : title;
  for (const [pat, label] of FLAVOR_FIXES) {
    if (pat.test(checkText)) return label;
  }
  if (cf && !/^standart$/i.test(cf)) return cf;
  if (
    category === "Kreatin" ||
    category === "Vitaminlar" ||
    /\b(caps|tabs|softgel|vcaps)\b/i.test(title)
  ) {
    return "Ta’msiz (Neutral)";
  }
  return "Standart";
}

export function classifyProduct(
  title: string,
  rawCategory?: string | null,
): { category: string; subcategory: string; goal: string } {
  const n = title.toLowerCase();
  const rc = (rawCategory || "").toLowerCase();

  // 1. Aksessuarlar & Sheykerlar
  if (
    rc.includes("aksessuar") ||
    rc.includes("shaker") ||
    rc.includes("sumka") ||
    /\b(sumka|shaker|shekr|suv idish|cup|espander|kist|lamka|prigalka|tarozi|knee|wrist|yoga|velo kamar|tizzabog)\b/i.test(
      n,
    )
  ) {
    let sub = "Fitnes anjomlari";
    let goal = "Mashq va tiklanish";
    if (/\b(shaker|shekr|suv idish|sports\s*suv|cup|sport max|sportlife|sport kx)\b/i.test(n)) {
      sub = "Sheykerlar & Suv idishlari";
    } else if (/\bsumka\b/i.test(n)) {
      sub = "Sumka va Ryukzaklar";
    } else if (/\b(knee|wrist|kist|tizzabog)\b/i.test(n)) {
      sub = "Tizzabog‘ va Bilak himoyasi";
    } else if (/\bvelo kamar\b/i.test(n)) {
      sub = "Fitnes anjomlari";
      goal = "Vazn tashlash";
    }
    return { category: "Aksessuarlar & Sheykerlar", subcategory: sub, goal };
  }

  // 2. Geynerlar
  if (
    /\b(gainer|geyner|serious mass|critical mass|gain bolic|anabolic mass|legendary mass|lean mass|mutant mass|muscle juice|os mass|mass 6kg|carbo)\b/i.test(
      n,
    )
  ) {
    let sub = "Mass Gainer";
    if (/\bcarbo\b/i.test(n)) sub = "Carbo";
    else if (/\b(lean|pro gainer|clean gainer)\b/i.test(n)) {
      sub = "Lean & Complex Gainer";
    }
    return {
      category: "Geynerlar",
      subcategory: sub,
      goal: "Vazn yig‘ish",
    };
  }

  // 3. Kreatin
  if (/(cr[ei]atin\w*|kreatin\w*|creakong|crea\+)/i.test(n)) {
    let sub = "Monohydrate";
    if (/\bhcl\b/i.test(n)) sub = "HCL";
    else if (/(creakong|best creatine|creatine x8|crea\+)/i.test(n)) {
      sub = "Creatine Complex";
    }
    return {
      category: "Kreatin",
      subcategory: sub,
      goal: "Mashq va tiklanish",
    };
  }

  // 4. Proteinlar
  if (
    /\b(whey|isolate|iso\b|hydro\s*whey|casein|casien|prot[ei]+n|syntha|syhnta|prostar|nitro tech|elite 100|gold standard|gold standart)\b/i.test(
      n,
    ) &&
    !/\b(iso plus)\b/i.test(n)
  ) {
    let sub = "Whey (Zardob)";
    if (/\b(hydro)\b/i.test(n)) sub = "Hydrolyzed";
    else if (/\b(casien|casein)\b/i.test(n)) sub = "Casein";
    else if (/\b(vegan)\b/i.test(n)) sub = "Vegan & Multi";
    else if (/\b(iso|isolate)\b/i.test(n)) sub = "Isolate";
    else if (/\b(syntha|syhnta)\b/i.test(n)) sub = "Vegan & Multi";
    return {
      category: "Proteinlar",
      subcategory: sub,
      goal: "Mushak o‘stirish",
    };
  }

  // 5. Yog' erituvchilar
  if (
    /(carnit[ei]n\w*|lipo\s*6|\bburn\b|\byohimbine\b)/i.test(n)
  ) {
    let sub = "L-Carnitine";
    if (/(lipo\s*6|\bburn\b)/i.test(n)) sub = "Thermogenic";
    else if (/yohimbine/i.test(n)) sub = "Yohimbine & Slim";
    return {
      category: "Yog‘ erituvchilar",
      subcategory: sub,
      goal: "Vazn tashlash",
    };
  }

  // 6. Energiya & Pump
  if (
    /\b(pre[\s-]*work\w*|psycho\w*|no[\s-]*x-?plode|shadow|curse|shaaboom|roar|acuts|pump|citrul\w*|beta[\s-]*alanin\w*|guarana|caffeine|c4\b)/i.test(
      n,
    )
  ) {
    let sub = "Pre-Workout";
    let goal = "Mashq va tiklanish";
    if (/citrul/i.test(n)) sub = "Citrulline";
    else if (/beta[\s-]*alanin/i.test(n)) sub = "Beta-Alanine";
    else if (/(guarana|caffeine)/i.test(n)) sub = "Guarana & Caffeine";
    else if (/\bacuts\b/i.test(n)) {
      sub = "Pre-Workout";
      goal = "Vazn tashlash";
    }
    return { category: "Energiya & Pump", subcategory: sub, goal };
  }

  // 7. BCAA & Aminolar
  if (
    /(bcaa|eaas?|amino\w*|aminox|cellmass|glutamin\w*|arginin\w*|a-?akg|be[ef]{2,3}\s*gold\s*amino|carnivor)/i.test(
      n,
    )
  ) {
    let sub = "Amino Complex";
    let goal = "Mushak o‘stirish";
    if (/(eaas?\b|essintionat)/i.test(n) && !/bcaa/i.test(n)) sub = "EAA";
    else if (/bcaa/i.test(n)) sub = "BCAA";
    else if (/glutamin/i.test(n)) {
      sub = "L-Glutamine";
      goal = "Mashq va tiklanish";
    } else if (/(arginin|a-?akg)/i.test(n)) {
      sub = "L-Arginine & AAKG";
      goal = "Mashq va tiklanish";
    } else if (/cellmass/i.test(n)) {
      sub = "Amino Complex";
      goal = "Mashq va tiklanish";
    }
    return { category: "BCAA & Aminolar", subcategory: sub, goal };
  }

  // 8. Tiklanish & Kuch
  if (
    /(tribul\w*|tribusteron|tribx\w*|testerol|tongkat|t-100|ashwagand\w*|ashvagand\w*|\bhmb\b|iso\s*plus|isotonic|hydrotonik|hydration|electrolyte|\begt\b|zmx2|zmag|zma|forest)/i.test(
      n,
    )
  ) {
    let sub = "Testo Booster & Tribulus";
    let goal = "Mashq va tiklanish";
    if (/(ashwagand\w*|ashvagand\w*|forest)/i.test(n)) {
      sub = "Ashwagandha & Adaptogen";
      goal = "Kundalik salomatlik";
    } else if (/\bhmb\b/i.test(n)) {
      sub = "HMB";
      goal = "Mushak o‘stirish";
    } else if (/(iso\s*plus|isotonic|hydrotonik|hydration|electrolyte)/i.test(n)) {
      sub = "Isotonic & Elektrolitlar";
      goal = "Mashq va tiklanish";
    } else if (/(zmx2|zmag|zma)/i.test(n)) {
      return {
        category: "Vitaminlar",
        subcategory: "Minerallar & ZMA",
        goal: "Mashq va tiklanish",
      };
    }
    return { category: "Tiklanish & Kuch", subcategory: sub, goal };
  }

  // 9. Vitaminlar & Salomatlik
  let sub = "Maxsus qo‘shimchalar";
  const goal = "Kundalik salomatlik";
  if (/(childlife|kids|kid\s*cal|animal\s*parade|baby|mini\s*drops)/i.test(n)) {
    sub = "Bolalar uchun";
  } else if (/(collagen|kollagen)/i.test(n)) {
    sub = "Collagen & Bo‘g‘imlar";
  } else if (/(omega|dha|fish\s*oil)/i.test(n)) {
    sub = "Omega-3";
  } else if (/\b(d3|d-3)\b/i.test(n) && !/(calcium|calsium)/i.test(n)) {
    sub = "Vitamin D3";
  } else if (
    /(opti[\s-]?men|opti[\s-]?women|alpha\s*men|animal\s*pak|multi[\s-]?vitam\w*|multi\s*vitamin|mens\s*multi|immune\s*booster)/i.test(
      n,
    )
  ) {
    sub = "Multivitamin";
  } else if (/(zinc|zink|magnesium|magnisium|calcium|calsium|selenium|chromium|iron|hema-?plex|zma)/i.test(n)) {
    sub = "Minerallar & ZMA";
  }
  return { category: "Vitaminlar", subcategory: sub, goal };
}

function estimateServings(
  weightVolume: string,
  category: string,
  subcategory: string,
  title: string,
): { uz: string; ru: string } {
  const servMatch = title.match(/(\d+)\s*(?:serv|ser|porsiya|packs|pack)\b/i) ||
    weightVolume.match(/(\d+)\s*(?:serv|ser|packs|pack)\b/i);
  if (servMatch) {
    const count = Number(servMatch[1]);
    return {
      uz: `${count} ta porsiya`,
      ru: `${count} порций`,
    };
  }

  const capsMatch = weightVolume.match(/(\d+)\s*(?:caps|cap|tabs|tab|softgels|softgel|vcaps)\b/i);
  if (capsMatch) {
    const count = Number(capsMatch[1]);
    const perDay = /\b(amino\s*2222|beef|carnivor|multi\s*collagen)\b/i.test(title)
      ? 3
      : /\b(d3|biotin|zinc|melatonin|inositol|selenium|chromium|iron|artichoke|glutathione|ashwagandha|tribulus|yohimbine|echinacea)\b/i.test(
            title,
          )
        ? 1
        : 2;
    const servs = Math.max(1, Math.round(count / perDay));
    return {
      uz: `${count} ta kapsula/tabletka (taxminan ${servs} porsiya)`,
      ru: `${count} капсул/таблеток (около ${servs} порций)`,
    };
  }

  const weightMatch = weightVolume.match(/(\d+(?:[.,]\d+)?)\s*(kg|gr|g|ml|l)\b/i);
  if (weightMatch && category !== "Aksessuarlar & Sheykerlar") {
    const num = Number(weightMatch[1].replace(",", "."));
    const unit = weightMatch[2].toLowerCase();
    const grams = unit === "kg" || unit === "l" ? num * 1000 : num;

    let scoop = 10;
    if (category === "Proteinlar") scoop = 31;
    else if (category === "Geynerlar") scoop = subcategory === "Carbo" ? 50 : 150;
    else if (category === "Kreatin") scoop = 5;
    else if (category === "BCAA & Aminolar") {
      scoop = subcategory === "L-Glutamine" ? 5 : 10;
    } else if (category === "Energiya & Pump") {
      scoop = subcategory === "Citrulline" || subcategory === "Beta-Alanine" ? 4 : 9;
    } else if (category === "Yog‘ erituvchilar") {
      scoop = unit === "ml" ? (grams <= 50 ? 25 : 15) : 10;
    } else if (subcategory === "Collagen & Bo‘g‘imlar") {
      scoop = 10;
    } else if (category === "Tiklanish & Kuch") {
      scoop = subcategory === "Isotonic & Elektrolitlar" ? 17 : 5;
    } else if (unit === "ml") {
      scoop = grams <= 60 ? 2 : 5;
    }

    const servs = Math.max(1, Math.round(grams / scoop));
    return {
      uz: `taxminan ${servs} porsiya`,
      ru: `около ${servs} порций`,
    };
  }

  if (category === "Aksessuarlar & Sheykerlar") {
    return {
      uz: "1 dona (doimiy foydalanish uchun)",
      ru: "1 шт. (для регулярного использования)",
    };
  }

  return {
    uz: "standart qadoq (yorliq bo‘yicha)",
    ru: "стандартная упаковка (по этикетке)",
  };
}

function purposeAndUsage(
  title: string,
  category: string,
  subcategory: string,
  flavor: string,
  weightVolume: string,
): { uzPurpose: string; uzUsage: string; ruPurpose: string; ruUsage: string } {
  const n = `${title} ${weightVolume}`.toLowerCase();

  if (category === "Proteinlar") {
    if (subcategory === "Isolate") {
      return {
        uzPurpose:
          "Yuqori tozalangan izolyat oqsili (90% gacha oqsil, minimum shakar va laktoza). Quruq mushak massasini o‘stirish, mushaklarni saqlab qolish va mashqdan keyin tez tiklanish uchun ideal.",
        uzUsage:
          "1 o‘lchov qoshiq (~30 g) ni 200–250 ml suv yoki yog‘siz sutda aralashtiring. Mashqdan keyin 30 daqiqa ichida va/yoki ertalab ichiladi.",
        ruPurpose:
          "Высокоочищенный изолят сывороточного белка (минимум жиров, сахара и лактозы). Идеален для набора сухой мышечной массы, защиты мышц при сушке и быстрого восстановления.",
        ruUsage:
          "Размешайте 1 мерную ложку (~30 г) в 200–250 мл воды или молока. Принимайте сразу после тренировки и/или утром.",
      };
    }
    if (subcategory === "Hydrolyzed") {
      return {
        uzPurpose:
          "Eng tez so‘riladigan gidrolizlangan zardob oqsili. Og‘ir mashg‘ulotlardan so‘ng aminokislotalarni mushaklarga maksimal tez yetkazib beradi.",
        uzUsage:
          "1 o‘lchov qoshiq (~30–39 g) ni 250 ml sovuq suvda eritib, mashq tugashi bilan iching.",
        ruPurpose:
          "Ультрабыстрый гидролизованный сывороточный протеин. Мгновенно доставляет аминокислоты в мышцы после интенсивных нагрузок.",
        ruUsage:
          "Смешайте 1 мерную ложку (~30–39 г) с 250 мл холодной воды и выпейте сразу после тренировки.",
      };
    }
    if (subcategory === "Casein") {
      return {
        uzPurpose:
          "Sekin hazm bo‘luvchi kazein oqsili. 6–8 soat davomida mushaklarni aminokislotalar bilan ta’minlab, tungi katabolizmning oldini oladi.",
        uzUsage:
          "1 o‘lchov qoshiq (~33 g) ni 250–300 ml suv yoki sutda aralashtirib, uyqudan oldin yoki ovqatlar orasida ichiladi.",
        ruPurpose:
          "Медленно усваиваемый казеиновый протеин. Питает мышцы аминокислотами до 6–8 часов и защищает от ночного катаболизма.",
        ruUsage:
          "Размешайте 1 мерную ложку (~33 г) в 250–300 мл воды или молока и принимайте перед сном или между приёмами пищи.",
      };
    }
    if (/\bvegan\b/i.test(n)) {
      return {
        uzPurpose:
          "O‘simlik asosidagi laktozasiz protein. Mushak massasini qo‘llab-quvvatlash va kunlik oqsil me’yorini to‘ldirish uchun mos.",
        uzUsage:
          "1 o‘lchov qoshiq (~30 g) ni 250–300 ml suv yoki o‘simlik sutida aralashtirib, mashqdan keyin yoki kun davomida iching.",
        ruPurpose:
          "Растительный протеин без лактозы для поддержания мышечной массы и восполнения суточной нормы белка.",
        ruUsage:
          "Размешайте 1 порцию (~30 г) в 250–300 мл воды или растительного молока и принимайте после тренировки или в течение дня.",
      };
    }
    return {
      uzPurpose:
        "Sifatli zardob oqsili (Whey) kompleksi. Mushak o‘sishi, kuch ko‘rsatkichlarini oshirish va mashg‘ulotdan keyingi tiklanishni tezlashtirish uchun mo‘ljallangan.",
      uzUsage:
        "1 o‘lchov qoshiq (~30–32 g) ni 200–250 ml suv yoki sutda sheykerda aralashtirib, mashqdan keyin hamda kunlik oqsil yetishmaganda ichiladi.",
      ruPurpose:
        "Качественный сывороточный протеин (Whey) для роста мышц, повышения силовых показателей и быстрого восстановления после нагрузок.",
      ruUsage:
        "Смешайте 1 мерную ложку (~30–32 г) в шейкере с 200–250 мл воды или молока. Принимайте после тренировки и в течение дня.",
    };
  }

  if (category === "Geynerlar") {
    if (subcategory === "Carbo") {
      return {
        uzPurpose:
          "Tez va barqaror energiya beruvchi toza uglevod kompleksi. Mashq vaqtida quvvatni saqlash va glikogen zaxirasini tez tiklash uchun xizmat qiladi.",
        uzUsage:
          "1 porsiya (50 g) ni 300–400 ml suvda aralashtirib, mashqdan 30 daqiqa oldin, mashq davomida yoki undan keyin iching.",
        ruPurpose:
          "Чистый углеводный комплекс для восполнения гликогена и поддержания высокой энергии во время и после тренировок.",
        ruUsage:
          "Размешайте 1 порцию (50 г) в 300–400 мл воды и принимайте до, во время или сразу после тренировки.",
      };
    }
    return {
      uzPurpose:
        "Yuqori kaloriyali oqsil va uglevodlar majmuasi. Vazn yig‘ish, mushak hajmini oshirish va tez modda almashinuviga ega sportchilar uchun mo‘ljallangan.",
      uzUsage:
        "1–2 o‘lchov qoshiq (100–150 g) ni 350–500 ml sut yoki suvda yaxshilab aralashtirib, ovqatlar orasida va mashqdan keyin ichiladi.",
      ruPurpose:
        "Высококалорийный белково-углеводный комплекс для эффективного набора массы, роста мышечного объема и быстрого восстановления энергии.",
      ruUsage:
        "Смешайте 1–2 мерные ложки (100–150 г) с 350–500 мл молока или воды. Принимайте между приёмами пищи и после тренировки.",
    };
  }

  if (category === "Kreatin") {
    const isHcl = subcategory === "HCL";
    return {
      uzPurpose: isHcl
        ? "Kuchli eruvchanlikka ega Kreatin HCL (suv ushlab qolmasdan). Portlovchi kuch, chidamlilik va mushak unumdorligini oshiradi."
        : "Eng samarali va ilmiy isbotlangan kreatin shakli. Mushaklarda ATF energiyasini ko‘paytirib, kuch, og‘irlik ko‘tarish va mushak hajmini oshiradi.",
      uzUsage:
        flavor === "Ta’msiz (Neutral)"
          ? "Kuniga 1 marta 5 g (1 choy qoshiq) ni 200–250 ml suv yoki sharbat bilan mashqdan keyin (yoki dam olish kunlari ertalab) iching. Kuniga kamida 2–2.5 L suv iching."
          : "Kuniga 1 porsiya (1 o‘lchov qoshiq) ni 200–250 ml suvda eritib, mashqdan oldin yoki keyin iching.",
      ruPurpose: isHcl
        ? "Концентрированный креатин гидрохлорид (HCL) с отличным усвоением без задержки лишней воды. Повышает взрывную силу и выносливость."
        : "Самая эффективная и изученная форма креатина. Увеличивает запасы АТФ в мышцах, повышая силу, выносливость и рабочий вес.",
      ruUsage:
        "Принимайте 1 порцию (~5 г / 1 мерная ложка) в день, размешав в 200–250 мл воды или сока, после тренировки или утром в дни отдыха. Пейте больше воды.",
    };
  }

  if (category === "BCAA & Aminolar") {
    if (subcategory === "L-Glutamine") {
      return {
        uzPurpose:
          "Mushak to‘qimalarining yemirilishini (katabolizmni) to‘xtatadi, mashqdan keyingi og‘riqni kamaytiradi hamda immunitet va ichak salomatligini mustahkamlaydi.",
        uzUsage:
          "Kuniga 1–2 marta 5 g dan 200 ml suv yoki protein kokteyli bilan mashqdan keyin va uyqudan oldin ichiladi.",
        ruPurpose:
          "Защищает мышцы от катаболизма, ускоряет восстановление после тяжёлых нагрузок и поддерживает иммунную систему.",
        ruUsage:
          "Принимайте по 5 г (1 порция) 1–2 раза в день в 200 мл воды или с протеином — после тренировки и перед сном.",
      };
    }
    if (subcategory === "L-Arginine & AAKG") {
      return {
        uzPurpose:
          "Azot oksidi (NO) ishlab chiqarilishini kuchaytirib, mushaklarga qon oqimini (pump) yaxshilaydi, ozuqa moddalari yetkazilishini tezlashtiradi.",
        uzUsage:
          "Mashqdan 20–30 daqiqa oldin 1 porsiya (kukun: 3–5 g suvda, yoki 2–3 kapsula/tabletka suv bilan) qabul qilinadi.",
        ruPurpose:
          "Стимулирует выработку оксида азота (NO), усиливает кровоток и пампинг в мышцах, повышает выносливость и доставку питательных веществ.",
        ruUsage:
          "Принимайте 1 порцию (порошок в воде или 2–3 капсулы) за 20–30 минут до тренировки.",
      };
    }
    return {
      uzPurpose:
        "Muhim aminokislotalar (BCAA / EAA) majmuasi. Mashq paytida charchoqni kamaytiradi, mushaklarni parchalanishdan himoya qiladi va tiklanishni tezlashtiradi.",
      uzUsage:
        /\b(tab|tabs|caps)\b/i.test(n)
          ? "Mashqdan oldin va keyin 2–3 ta tabletka/kapsuladan ko‘p miqdorda suv bilan ichiladi."
          : "1 o‘lchov qoshiq (~10 g) ni 300–400 ml sovuq suvda aralashtirib, mashq davomida yoki mashqdan keyin ichiladi.",
      ruPurpose:
        "Комплекс незаменимых аминокислот (BCAA / EAA). Снижает усталость во время тренировки, защищает мышцы от разрушения и ускоряет восстановление.",
      ruUsage:
        /\b(tab|tabs|caps)\b/i.test(n)
          ? "Принимайте по 2–3 таблетки/капсулы до и после тренировки, запивая водой."
          : "Размешайте 1 мерную ложку (~10 г) в 300–400 мл холодной воды и пейте во время или после тренировки.",
    };
  }

  if (category === "Energiya & Pump") {
    if (subcategory === "Citrulline") {
      return {
        uzPurpose:
          "Kuchli pamping, tomirlar kengayishi va chidamlilikni oshiruvchi toza sitrullin malat. Sut kislotasi to‘planishini kamaytirib, ko‘proq takrorlash bajarishga yordam beradi.",
        uzUsage:
          "Mashqdan 20–30 daqiqa oldin 1 porsiya (3–5 g yoki 2–3 kapsula) ni 200 ml suv bilan iching.",
        ruPurpose:
          "Цитруллин малат для мощного пампинга, притока крови к мышцам и снижения мышечной усталости на тренировке.",
        ruUsage:
          "Принимайте 1 порцию (3–5 г в воде или 2–3 капсулы) за 20–30 минут до тренировки.",
      };
    }
    if (subcategory === "Beta-Alanine") {
      return {
        uzPurpose:
          "Mushaklarda karnozin darajasini oshirib, charchoqni kechiktiradi va yuqori intensiv mashqlarda chidamlilikni uzaytiradi.",
        uzUsage:
          "Mashqdan 20–30 daqiqa oldin 1 porsiya (2–4 g) ni 200 ml suvda aralashtirib ichiladi (yengil qichishish hissi normal holat).",
        ruPurpose:
          "Повышает уровень карнозина в мышцах, отодвигает порог усталости и увеличивает выносливость на интенсивных тренировках.",
        ruUsage:
          "Размешайте 1 порцию (2–4 г) в 200 мл воды за 20–30 минут до тренировки (лёгкое покалывание кожи — нормальная реакция).",
      };
    }
    if (subcategory === "Guarana & Caffeine") {
      return {
        uzPurpose:
          "Tezkor tetiklik, diqqatni jamlash va jismoniy energiyani oshiruvchi tabiiy stimulyator.",
        uzUsage:
          /\bcaps\b/i.test(n)
            ? "Mashqdan 30 daqiqa oldin 1 kapsulani suv bilan iching (uyqudan 5 soat oldin ichmang)."
            : "Mashqdan 20–30 daqiqa oldin 1 porsiya (1 flakon yoki 15–25 ml) iching. Kuniga 1 porsiyadan oshirmang.",
        ruPurpose:
          "Придаёт быстрый заряд бодрости, повышает концентрацию и физическую энергию перед тренировкой или активным днём.",
        ruUsage:
          /\bcaps\b/i.test(n)
            ? "Принимайте по 1 капсуле за 30 минут до тренировки, не позднее чем за 5 часов до сна."
            : "Выпейте 1 порцию (шот или 15–25 мл) за 20–30 минут до нагрузки. Не более 1 порции в день.",
      };
    }
    return {
      uzPurpose:
        "Kuchli mashqoldi (Pre-Workout) kompleksi. Mashg‘ulotda maksimal energiya, diqqat (fokus), kuch va mushak pampingini ta’minlaydi.",
      uzUsage:
        "Mashqdan 20–30 daqiqa oldin 1 o‘lchov qoshiqni (yangi boshlovchilar ½ qoshiqdan) 250 ml sovuq suvda eritib iching. Kechki uyqudan 5 soat oldin ichmaslik tavsiya etiladi.",
      ruPurpose:
        "Мощный предтренировочный комплекс для взрывной энергии, концентрации, силы и максимального пампинга на тренировке.",
      ruUsage:
        "Размешайте 1 мерную ложку (новичкам — ½ ложки) в 250 мл холодной воды за 20–30 минут до тренировки. Не принимать перед сном.",
    };
  }

  if (category === "Yog‘ erituvchilar") {
    if (subcategory === "Thermogenic" || subcategory === "Yohimbine & Slim") {
      return {
        uzPurpose:
          "Metabolizmni tezlashtiruvchi va ortiqcha yog‘ qatlamlarini parchalashga yordam beruvchi kuchli formula. Energiyani oshirib, ishtahani nazorat qilishga ko‘maklashadi.",
        uzUsage:
          "Kuniga 1–2 kapsuladan (ertalab och qoringa va/yoki mashqdan 30 daqiqa oldin) ko‘p suv bilan iching. Kechqurun ichmang.",
        ruPurpose:
          "Термогенный жиросжигатель: ускоряет обмен веществ, стимулирует сжигание жира, повышает энергию и помогает контролировать аппетит.",
        ruUsage:
          "Принимайте по 1–2 капсулы в день (утром до еды и/или за 30 минут до тренировки), запивая водой. Не принимать на ночь.",
      };
    }
    return {
      uzPurpose:
        "L-Karnitin yog‘ kislotalarini hujayralarning energiya markaziga (mitoxondriyaga) tashib, mashq paytida yog‘ni energiyaga aylantiradi hamda yurak va chidamlilikni qo‘llab-quvvatlaydi.",
      uzUsage:
        /\b(tab|tabs|caps)\b/i.test(n)
          ? "Mashqdan 30 daqiqa oldin 1–2 kapsula/tabletkadan suv bilan iching (dam olish kunlari ertalab)."
          : "Mashqdan 20–30 daqiqa oldin 1 porsiya (15–25 ml yoki 1 qopqoqcha) to‘g‘ridan-to‘g‘ri yoki suvga qo‘shib ichiladi.",
      ruPurpose:
        "L-карнитин транспортирует жирные кислоты в митохондрии, превращая жир в энергию во время нагрузок, и поддерживает выносливость и сердце.",
      ruUsage:
        /\b(tab|tabs|caps)\b/i.test(n)
          ? "Принимайте по 1–2 таблетки/капсулы за 30 минут до тренировки, запивая водой."
          : "Принимайте 1 порцию (15–25 мл) за 20–30 минут до кардио или силовой тренировки.",
    };
  }

  if (category === "Tiklanish & Kuch") {
    if (subcategory === "Isotonic & Elektrolitlar") {
      return {
        uzPurpose:
          "Mashq vaqtida ter bilan yo‘qotilgan minerallar (natriy, kaliy, magniy) va suv muvozanatini tiklaydi, mushak tortishishining oldini oladi.",
        uzUsage:
          "1 o‘lchov qoshiqni 400–500 ml suvda eritib, mashg‘ulot davomida yoki undan keyin ichiladi.",
        ruPurpose:
          "Изотонический комплекс с электролитами для быстрого восполнения влаги и минералов во время интенсивного потоотделения и защиты от судорог.",
        ruUsage:
          "Растворите 1 мерную ложку в 400–500 мл воды и пейте мелкими глотками во время или после тренировки.",
      };
    }
    if (subcategory === "Ashwagandha & Adaptogen") {
      return {
        uzPurpose:
          "Kuchli tabiiy adaptogen (Ashwagandha). Stress va kortizol darajasini pasaytiradi, uyqu sifatini, tiklanishni va umumiy quvvatni yaxshilaydi.",
        uzUsage:
          "Kuniga 1–2 kapsuladan ovqat bilan yoki kechqurun suv bilan ichiladi.",
        ruPurpose:
          "Натуральный адаптоген (Ашваганда): снижает уровень стресса и кортизола, улучшает качество сна, восстановление и жизненный тонус.",
        ruUsage:
          "Принимайте по 1–2 капсулы в день во время еды или вечером, запивая водой.",
      };
    }
    if (subcategory === "HMB") {
      return {
        uzPurpose:
          "HMB (beta-gidroksi beta-metilbutirat) og‘ir mashqlarda mushak to‘qimasini parchalanishdan saqlaydi va kuch tiklanishini tezlashtiradi.",
        uzUsage:
          "Kuniga 2–3 marta 1–2 kapsuladan (mashqdan oldin, keyin va ovqat bilan) suv bilan iching.",
        ruPurpose:
          "HMB защищает мышечные волокна от разрушения при тяжёлых нагрузках и ускоряет рост сухой массы и силы.",
        ruUsage:
          "Принимайте по 1–2 капсулы 2–3 раза в день (до/после тренировки и во время еды).",
      };
    }
    return {
      uzPurpose:
        "Tabiiy testosteron darajasi, kuch ko‘rsatkichlari, libido va jismoniy tiklanishni qo‘llab-quvvatlovchi erkaklar quvvat kompleksi.",
      uzUsage:
        "Kuniga 1–2 tabletka/kapsuladan ovqat bilan yoki uyqudan oldin suv bilan ichiladi (yo‘riqnomaga muvofiq 4–8 haftalik kurs).",
      ruPurpose:
        "Натуральный комплекс для поддержки собственной выработки тестостерона, силовых показателей, выносливости и восстановления.",
      ruUsage:
        "Принимайте по 1–2 таблетки/капсулы в день во время еды или перед сном, запивая водой.",
    };
  }

  if (category === "Vitaminlar") {
    if (subcategory === "Collagen & Bo‘g‘imlar") {
      return {
        uzPurpose:
          "Gidrolizlangan kollagen bo‘g‘imlar, paylar, suyaklar hamda teri, soch va tirnoqlar salomatligi va elastikligini mustahkamlaydi.",
        uzUsage:
          /\b(caps|kapsula|tabs)\b/i.test(n)
            ? "Kuniga 2–4 ta kapsulani och qoringa yoki ovqatdan 30 daqiqa oldin suv bilan iching."
            : "Kuniga 1 porsiya (~10–12 g) ni 200 ml suv, sharbat yoki iliq ichimlikda eritib, ertalab och qoringa iching.",
        ruPurpose:
          "Гидролизованный коллаген для укрепления суставов, связок, костей, а также упругости кожи, здоровья волос и ногтей.",
        ruUsage:
          /\b(caps|kapsula|tabs)\b/i.test(n)
            ? "Принимайте по 2–4 капсулы в день за 30 минут до еды, запивая водой."
            : "Растворите 1 порцию (~10–12 г) в 200 мл воды или напитка, принимайте утром натощак.",
      };
    }
    if (subcategory === "Omega-3") {
      return {
        uzPurpose:
          "Yuqori konsentratsiyali EPA va DHA yog‘ kislotalari. Yurak-qon tomir tizimi, miya faoliyati, ko‘z nuri va bo‘g‘imlar salomatligi uchun zarur.",
        uzUsage:
          /\bml\b/i.test(n)
            ? "Kuniga 1 choy qoshiq (5 ml) ni ovqat vaqtida iching."
            : "Kuniga 1–2 kapsuladan ovqat vaqtida suv bilan ichiladi.",
        ruPurpose:
          "Концентрированные омега-3 жирные кислоты (EPA и DHA) для поддержки сердца, сосудов, мозга, зрения и суставов.",
        ruUsage:
          /\bml\b/i.test(n)
            ? "Принимайте по 1 чайной ложке (5 мл) в день во время еды."
            : "Принимайте по 1–2 капсулы в день во время еды, запивая водой.",
      };
    }
    if (subcategory === "Vitamin D3") {
      return {
        uzPurpose:
          "Suyaklar va tishlar mustahkamligi, immunitetni ko‘tarish, kayfiyat va kalsiyning to‘g‘ri so‘rilishi uchun muhim Vitamin D3 (K2 bilan suyakka yo‘naltiriladi).",
        uzUsage:
          /\bml\b/i.test(n)
            ? "Kuniga 1–2 tomchidan ertalabki ovqat bilan ichiladi."
            : "Kuniga 1 kapsulani ertalab yog‘liroq ovqat bilan suv bilan iching.",
        ruPurpose:
          "Витамин D3 (и K2) для крепких костей и зубов, сильного иммунитета, энергии и правильного усвоения кальция.",
        ruUsage:
          /\bml\b/i.test(n)
            ? "Принимайте по 1–2 капли в день во время утреннего приёма пищи."
            : "Принимайте по 1 капсуле в день утром во время еды.",
      };
    }
    if (subcategory === "Bolalar uchun") {
      return {
        uzPurpose:
          "Bolalarning sog‘lom o‘sishi, immuniteti, suyaklari va aqliy rivojlanishi uchun maxsus yumshoq dozadagi vitamin/mineral kompleksi.",
        uzUsage:
          /\bml\b/i.test(n)
            ? "Yoshga qarab kuniga 0.5–5 ml dan ovqat bilan yoki sharbatga qo‘shib beriladi (qadoqdagi ko‘rsatma bo‘yicha)."
            : "Yoshga qarab kuniga 1–2 dona chaynaladigan tabletkadan ovqatdan keyin beriladi.",
        ruPurpose:
          "Специальная детская формула для крепкого иммунитета, здорового роста костей и гармоничного развития ребёнка.",
        ruUsage:
          /\bml\b/i.test(n)
            ? "Давайте согласно возрастной дозировке (0.5–5 мл в день) во время еды."
            : "Давайте по 1–2 жевательные таблетки/капсулы в день после еды согласно возрасту.",
      };
    }
    if (subcategory === "Minerallar & ZMA") {
      return {
        uzPurpose:
          "Organizmdagi muhim minerallar (sink, magniy, kalsiy, temir yoki selen) yetishmovchiligini qoplaydi, asab tizimi, mushak tiklanishi va immunitetni qo‘llab-quvvatlaydi.",
        uzUsage:
          /\bzma|zmag\b/i.test(n)
            ? "Uyqudan 30–60 daqiqa oldin 2–3 kapsulani och qoringa (sut mahsulotlarisiz) suv bilan iching."
            : "Kuniga 1–2 kapsula/tabletkadan ovqat bilan suv ichida qabul qilinadi.",
        ruPurpose:
          "Восполняет дефицит ключевых минералов (цинк, магний, кальций, железо, селен), укрепляет иммунитет, нервную систему и восстановление.",
        ruUsage:
          /\bzma|zmag\b/i.test(n)
            ? "Принимайте по 2–3 капсулы за 30–60 минут до сна натощак, запивая водой."
            : "Принимайте по 1–2 таблетки/капсулы в день во время еды.",
      };
    }
    if (subcategory === "Multivitamin") {
      return {
        uzPurpose:
          "Sportchilar va faol insonlar uchun keng qamrovli vitaminlar va minerallar majmuasi. Immunitetni mustahkamlaydi, charchoqni kamaytiradi va quvvatni oshiradi.",
        uzUsage:
          /\bpak\b/i.test(n)
            ? "Kuniga 1 paketchani nonushta yoki asosiy ovqatdan keyin ko‘p suv bilan iching."
            : "Kuniga 1–3 tabletkadan ertalabki ovqat bilan suv ichida qabul qilinadi.",
        ruPurpose:
          "Полноценный комплекс витаминов и минералов для активных людей и спортсменов: укрепляет иммунитет, повышает тонус и снижает утомляемость.",
        ruUsage:
          /\bpak\b/i.test(n)
            ? "Принимайте 1 пакетик в день после завтрака или обеда, запивая водой."
            : "Принимайте по 1–3 таблетки в день утром во время еды.",
      };
    }
    if (/\bchlorof|chlorophyll\b/i.test(n)) {
      return {
        uzPurpose:
          "Tabiiy suyuq xlorofill — organizmni tozalash (detoks), hazmni yaxshilash, energiya va nafas tozaligi uchun.",
        uzUsage:
          "Kuniga 1 choy qoshiq (5 ml) ni 1 stakan (200–250 ml) suvda aralashtirib ertalab iching.",
        ruPurpose:
          "Натуральный жидкий хлорофилл для мягкого очищения организма (детокс), поддержки пищеварения и бодрости.",
        ruUsage:
          "Размешайте 1 чайную ложку (5 мл) в стакане воды (200–250 мл) и пейте утром.",
      };
    }
    if (/\bmelatonin\b/i.test(n)) {
      return {
        uzPurpose:
          "Tinch va chuqur uyquga ketishni tezlashtiradi, bioritmni tiklaydi va tun davomida to‘liq dam olishga yordam beradi.",
        uzUsage:
          "Uyqudan 20–30 daqiqa oldin 1 tabletka/kapsulani suv bilan iching.",
        ruPurpose:
          "Ускоряет засыпание, нормализует циркадные ритмы и обеспечивает глубокий восстанавливающий сон.",
        ruUsage:
          "Принимайте 1 таблетку/капсулу за 20–30 минут до сна, запивая водой.",
      };
    }
    if (/\binositol\b/i.test(n)) {
      return {
        uzPurpose:
          "B8 vitamini (Inositol) — asab tizimini tinchlantirish, gormonal muvozanat va modda almashinuvini qo‘llab-quvvatlash uchun.",
        uzUsage:
          "Kuniga 1–2 kapsuladan ovqat bilan suv ichida qabul qilinadi.",
        ruPurpose:
          "Инозитол (витамин B8) для поддержки нервной системы, гормонального баланса и здорового обмена веществ.",
        ruUsage:
          "Принимайте по 1–2 капсулы в день во время еды.",
      };
    }
    return {
      uzPurpose:
        "Kundalik salomatlik, hujayra himoyasi, immunitet va ichki organlar faoliyatini qo‘llab-quvvatlash uchun tabiiy biologik faol qo‘shimcha.",
      uzUsage:
        "Kuniga 1–2 kapsuladan ovqat bilan suv ichida qabul qilinadi (qadoqdagi tavsiya bo‘yicha).",
      ruPurpose:
        "Натуральная добавка для ежедневного здоровья, антиоксидантной защиты, иммунитета и отличного самочувствия.",
      ruUsage:
        "Принимайте по 1–2 капсулы в день во время еды, запивая водой.",
    };
  }

  // Aksessuarlar & Sheykerlar
  if (subcategory === "Sheykerlar & Suv idishlari") {
    return {
      uzPurpose:
        "Protein, geyner, BCAA va suvni qumoqsiz tez aralashtirish hamda mashg‘ulot davomida olib yurish uchun qulay, mustahkam sport idishi.",
      uzUsage:
        "Har foydalanishdan keyin iliq suv va yuvish vositasi bilan chaying; qopqog‘ini mahkam yopib ishlating.",
      ruPurpose:
        "Удобный и прочный спортивный шейкер/бутылка для быстрого смешивания протеина, гейнера, BCAA без комочков и поддержания водного баланса.",
      ruUsage:
        "Промывайте тёплой водой после каждого использования; плотно закрывайте крышку перед взбалтыванием.",
    };
  }
  if (subcategory === "Sumka va Ryukzaklar") {
    return {
      uzPurpose:
        "Sport zali, mashg‘ulot kiyimlari, oyoq kiyim, sheyker va kundalik buyumlarni qulay olib yurish uchun mustahkam va sig‘imli sport sumkasi/ryukzagi.",
      uzUsage:
        "Kundalik va sport zali uchun mo‘ljallangan; ifloslanganda nam mato bilan tozalash tavsiya etiladi.",
      ruPurpose:
        "Вместительная и прочная спортивная сумка/рюкзак для зала, экипировки, шейкера и повседневных вещей.",
      ruUsage:
        "Подходит для тренировок и повседневного использования; рекомендуется бережная чистка влажной салфеткой.",
    };
  }
  if (subcategory === "Tizzabog‘ va Bilak himoyasi") {
    return {
      uzPurpose:
        "Og‘ir vaznlar bilan mashq qilganda tizza va bilak bo‘g‘imlarini barqaror ushlab, cho‘zilish va jarohatlardan himoya qiladi.",
      uzUsage:
        "Mashg‘ulotdan oldin bo‘g‘imga qulay va mahkam qilib taqing; qon aylanishini bo‘g‘ib qo‘yadigan darajada qattiq tortmang.",
      ruPurpose:
        "Эластичная фиксация и поддержка коленного или лучезапястного сустава при силовых нагрузках, защита от растяжений и травм.",
      ruUsage:
        "Фиксируйте перед тренировкой с комфортным натяжением, не перетягивая кровоток.",
    };
  }
  return {
    uzPurpose:
      "Mashg‘ulot samaradorligini oshirish, kuch, muvozanat va fitnes natijalarini yaxshilash uchun sifatli sport anjomi.",
    uzUsage:
      "Mashq texnikasiga amal qilgan holda fitnes zalida yoki uyda foydalanish uchun mo‘ljallangan.",
    ruPurpose:
      "Качественный фитнес-аксессуар для повышения эффективности тренировок, контроля техники и комфорта в зале и дома.",
    ruUsage:
      "Используйте во время тренировок дома или в зале согласно назначению.",
  };
}

const RU_CATEGORY_NAMES: Record<string, string> = {
  Proteinlar: "Протеины",
  Geynerlar: "Гейнеры",
  Kreatin: "Креатин",
  "BCAA & Aminolar": "BCAA и Аминокислоты",
  "Energiya & Pump": "Энергия и Памп",
  "Yog‘ erituvchilar": "Жиросжигатели",
  Vitaminlar: "Витамины",
  "Tiklanish & Kuch": "Восстановление и Сила",
  "Aksessuarlar & Sheykerlar": "Аксессуары и Шейкеры",
};

const RU_SUBCATEGORY_NAMES: Record<string, string> = {
  "Whey (Zardob)": "Сывороточный протеин (Whey)",
  Isolate: "Изолят (Isolate)",
  Hydrolyzed: "Гидролизат (Hydrolyzed)",
  Casein: "Казеин (Casein)",
  "Vegan & Multi": "Веганский и комплексный",
  "Mass Gainer": "Масс-гейнер",
  "Lean & Complex Gainer": "Комплексный гейнер",
  Carbo: "Углеводы (Carbo)",
  Monohydrate: "Моногидрат",
  HCL: "Креатин HCL",
  "Creatine Complex": "Креатиновый комплекс",
  BCAA: "BCAA",
  EAA: "EAA (незаменимые)",
  "L-Glutamine": "L-Глютамин",
  "L-Arginine & AAKG": "L-Аргинин и AAKG",
  "Amino Complex": "Аминокислотный комплекс",
  "Pre-Workout": "Предтренировочный комплекс",
  Citrulline: "Цитруллин",
  "Beta-Alanine": "Бета-аланин",
  "Guarana & Caffeine": "Гуарана и Кофеин",
  "L-Carnitine": "L-Карнитин",
  Thermogenic: "Термодженик",
  "Yohimbine & Slim": "Йохимбин и похудение",
  Multivitamin: "Мультивитамины",
  "Omega-3": "Омега-3",
  "Minerallar & ZMA": "Минералы и ZMA",
  "Collagen & Bo‘g‘imlar": "Коллаген и суставы",
  "Vitamin D3": "Витамин D3 и K2",
  "Bolalar uchun": "Для детей",
  "Maxsus qo‘shimchalar": "Специальные добавки",
  "Testo Booster & Tribulus": "Тестобустер и Трибулус",
  "Ashwagandha & Adaptogen": "Ашваганда и адаптогены",
  HMB: "HMB",
  "Isotonic & Elektrolitlar": "Изотоники и электролиты",
  "Sheykerlar & Suv idishlari": "Шейкеры и бутылки",
  "Sumka va Ryukzaklar": "Сумки и рюкзаки",
  "Tizzabog‘ va Bilak himoyasi": "Бандажи для колен и запястий",
  "Fitnes anjomlari": "Фитнес-аксессуары",
};

export function buildEnrichedProduct(input: {
  title: string;
  rawBrand?: string | null;
  rawCategory?: string | null;
  currentWeight?: string | null;
  currentFlavor?: string | null;
}): ClassifiedProduct {
  const brand = normalizeBrandName(input.title, input.rawBrand);
  const { category, subcategory, goal } = classifyProduct(
    input.title,
    input.rawCategory,
  );
  const weight_volume = normalizeWeightVolume(input.title, input.currentWeight);
  const flavor = normalizeFlavor(input.title, input.currentFlavor, category);
  const servings = estimateServings(weight_volume, category, subcategory, input.title);
  const { uzPurpose, uzUsage, ruPurpose, ruUsage } = purposeAndUsage(
    input.title,
    category,
    subcategory,
    flavor,
    weight_volume,
  );

  const description = [
    `Brend va turi: ${brand} — ${category} · ${subcategory}.`,
    `Hajmi va porsiya: ${weight_volume}, ${servings.uz}${category !== "Aksessuarlar & Sheykerlar" ? ` · Ta’mi: ${flavor}` : ""}.`,
    `Vazifasi: ${uzPurpose}`,
    `Qanday ichiladi / qo‘llanadi: ${uzUsage}`,
  ].join("\n");

  const ruFlavor =
    flavor === "Ta’msiz (Neutral)"
      ? "Без вкуса (Neutral)"
      : flavor === "Turli xil"
        ? "В ассортименте"
        : flavor === "Standart"
          ? "Стандарт"
          : flavor;
  const ruCat = RU_CATEGORY_NAMES[category] || category;
  const ruSub = RU_SUBCATEGORY_NAMES[subcategory] || subcategory;

  const description_ru = [
    `Бренд и категория: ${brand} — ${ruCat} · ${ruSub}.`,
    `Объём и порции: ${weight_volume}, ${servings.ru}${category !== "Aksessuarlar & Sheykerlar" ? ` · Вкус: ${ruFlavor}` : ""}.`,
    `Назначение: ${ruPurpose}`,
    `Способ применения: ${ruUsage}`,
  ].join("\n");

  return {
    brand,
    category,
    subcategory,
    goal,
    weight_volume,
    flavor,
    description,
    description_ru,
  };
}

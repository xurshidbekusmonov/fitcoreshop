import type { Product } from "@/components/ProductCard";
import type { CategoryRoute } from "@/lib/catalogRoutes";
import { formatPrice } from "@/lib/formatPrice";
import type { Language } from "@/lib/languageStore";
import { isProductAvailable } from "@/lib/productGoals";
import { translateCategory } from "@/lib/translations";

export type GuideItem = { question: string; answer: string };
type CategoryText = { title: string; description: string; intro: string };

const russianCategories: Readonly<Record<string, CategoryText>> = {
  proteinlar: {
    title: "Купить протеин в Ташкенте — цены на whey, изолят, казеин",
    description: "Оригинальный сывороточный протеин, изолят, казеин и растительный протеин.",
    intro: "Оригинальный сывороточный протеин (whey), изолят и казеин мировых брендов для набора мышечной массы и восстановления после тренировок.",
  },
  geynerlar: {
    title: "Купить гейнер в Ташкенте — цены на Mass Gainer",
    description: "Оригинальные гейнеры для набора веса и мышечной массы.",
    intro: "Углеводно-белковые смеси и mass gainer для тех, кому трудно набрать вес и добрать дневную норму калорий.",
  },
  kreatin: {
    title: "Купить креатин в Ташкенте — цены на креатин моногидрат",
    description: "Оригинальный креатин моногидрат, HCL и креатиновые комплексы.",
    intro: "Креатин моногидрат, HCL и комплексы мировых брендов для роста силовых показателей и работоспособности на тренировках.",
  },
  "bcaa-aminolar": {
    title: "Купить BCAA и аминокислоты в Ташкенте — цены",
    description: "Оригинальные BCAA, EAA, глютамин, аргинин и аминокомплексы.",
    intro: "BCAA, EAA, L-глютамин, L-аргинин и аминокомплексы для приёма во время тренировки и после неё.",
  },
  "energiya-pump": {
    title: "Купить предтреник в Ташкенте — цены на pre-workout и пампинг",
    description: "Оригинальные предтренировочные комплексы, цитруллин и бета-аланин.",
    intro: "Предтренировочные комплексы, цитруллин и бета-аланин для энергии, концентрации и пампинга.",
  },
  "yog-erituvchilar": {
    title: "Купить жиросжигатели и L-карнитин в Ташкенте — цены",
    description: "Оригинальный L-карнитин и термогеники для периода снижения веса.",
    intro: "L-карнитин и термогенные комплексы как дополнение к тренировкам и питанию с дефицитом калорий.",
  },
  vitaminlar: {
    title: "Купить спортивные витамины и Омега-3 в Ташкенте — цены",
    description: "Оригинальные мультивитамины, Омега-3, D3, ZMA, магний и коллаген.",
    intro: "Мультивитамины, Омега-3, витамин D3, магний и коллаген американских и европейских брендов.",
  },
  "tiklanish-kuch": {
    title: "Восстановление и сила: бустеры, ашваганда, HMB — цены в Ташкенте",
    description: "Оригинальные бустеры тестостерона, ашваганда, HMB и изотоники.",
    intro: "Адаптогены, бустеры и электролитные напитки для восстановления после тяжёлых тренировок.",
  },
  "aksessuarlar-sheykerlar": {
    title: "Купить шейкер и аксессуары для фитнеса в Ташкенте — цены",
    description: "Спортивные шейкеры, бутылки для воды и аксессуары для тренировок.",
    intro: "Прочные шейкеры для протеина, бутылки и аксессуары для тренировок.",
  },
};

const guides: Readonly<Record<string, Record<Language, GuideItem[]>>> = {
  proteinlar: {
    uz: [
      { question: "Qaysi proteinni tanlash kerak?", answer: "Kundalik foydalanish uchun ko‘pchilikka zardob (whey) konsentrati yetarli, narxi ham qulayroq. Laktozaga sezgir bo‘lsangiz yoki uglevodni kamaytirayotgan bo‘lsangiz, izolyatni tanlang. Kazein sekinroq hazm bo‘ladi, shuning uchun uni odatda kechqurun ichishadi." },
      { question: "Protein kuniga qancha ichiladi?", answer: "Bir porsiya odatda 25–30 g kukun. Muntazam mashq qiladiganlar uchun jami oqsil me’yori kuniga tana vaznining har kilogrammiga taxminan 1,4–2 g. Avval oqsilni ovqatdan oling, yetmagan qismini protein bilan to‘ldiring." },
    ],
    ru: [
      { question: "Какой протеин выбрать?", answer: "Для ежедневного приёма большинству подходит концентрат сывороточного белка (whey), он и стоит дешевле. При чувствительности к лактозе или ограничении углеводов берите изолят. Казеин усваивается медленнее, поэтому его обычно пьют вечером." },
      { question: "Сколько протеина пить в день?", answer: "Одна порция — обычно 25–30 г порошка. Тем, кто регулярно тренируется, в сумме нужно около 1,4–2 г белка на килограмм веса в день. Сначала добирайте белок из еды, а недостающее — протеином." },
    ],
  },
  kreatin: {
    uz: [
      { question: "Qaysi kreatin yaxshiroq?", answer: "Kreatin monohidrat eng ko‘p o‘rganilgan va odatda eng arzon shakl. HCL suvda yaxshiroq eriydi va porsiyasi kichikroq, lekin monohidratdan samaraliroq ekani isbotlanmagan." },
      { question: "Kreatin qanday ichiladi?", answer: "Odatda kuniga 3–5 g, dam olish kunlari ham. Vaqti unchalik muhim emas, muhimi har kuni ichish. Kun davomida yetarlicha suv iching. Buyrak kasalligi bo‘lsa, avval shifokor bilan maslahatlashing." },
    ],
    ru: [
      { question: "Какой креатин лучше?", answer: "Креатин моногидрат — самая изученная и обычно самая доступная форма. HCL лучше растворяется, а порция меньше, но его преимущество перед моногидратом не доказано." },
      { question: "Как принимать креатин?", answer: "Обычно 3–5 г в день, в том числе в дни отдыха. Время приёма не так важно, важна регулярность. Пейте достаточно воды. При болезнях почек сначала посоветуйтесь с врачом." },
    ],
  },
  geynerlar: {
    uz: [
      { question: "Geyner kimga kerak?", answer: "Ovqatdan yetarli kaloriya ola olmaydigan va vazni qiyin oshadigan odamlarga. Vazningiz oson oshsa, geyner o‘rniga protein tanlagan ma’qul." },
      { question: "Geyner va protein farqi nimada?", answer: "Proteinda asosan oqsil bor, geynerda esa oqsil bilan birga ko‘p uglevod va kaloriya bo‘ladi. Tanlashda bir porsiyadagi oqsil, shakar va kaloriya miqdorini solishtiring." },
    ],
    ru: [
      { question: "Кому нужен гейнер?", answer: "Тем, кто не добирает калории из еды и с трудом набирает вес. Если вес растёт легко, лучше выбрать протеин." },
      { question: "Чем гейнер отличается от протеина?", answer: "В протеине в основном белок, а в гейнере вместе с белком много углеводов и калорий. При выборе сравнивайте количество белка, сахара и калорий в порции." },
    ],
  },
  "bcaa-aminolar": {
    uz: [
      { question: "BCAA yaxshimi yoki EAA?", answer: "BCAA uchta aminokislotadan iborat, EAA esa barcha to‘qqizta almashtirib bo‘lmaydigan aminokislotani o‘z ichiga oladi. Shuning uchun EAA to‘liqroq tarkib hisoblanadi." },
      { question: "Aminokislotalar qachon ichiladi?", answer: "Odatda mashqdan oldin yoki mashq paytida suvga aralashtirib ichiladi. Kunlik oqsilni ovqat va proteindan to‘liq olsangiz, qo‘shimcha BCAA’ga ehtiyoj kamroq." },
    ],
    ru: [
      { question: "Что лучше: BCAA или EAA?", answer: "BCAA — это три аминокислоты, а EAA содержит все девять незаменимых. Поэтому состав EAA полнее." },
      { question: "Когда принимать аминокислоты?", answer: "Обычно их пьют до тренировки или во время неё, разведя в воде. Если вы полностью добираете белок из еды и протеина, дополнительная BCAA нужна меньше." },
    ],
  },
  "energiya-pump": {
    uz: [
      { question: "Pre-workout qachon ichiladi?", answer: "Odatda mashqdan 20–40 daqiqa oldin. Tarkibida kofein bo‘lsa, uyquga xalaqit bermasligi uchun kechqurun ichmang va yarim porsiyadan boshlang." },
      { question: "Kofeinsiz variant bormi?", answer: "Sitrullin va beta-alanin kabi alohida qo‘shimchalarda odatda kofein bo‘lmaydi. Aniq tarkibini yorliqdan tekshiring. Yurak yoki qon bosimi muammosi bo‘lsa, avval shifokorga murojaat qiling." },
    ],
    ru: [
      { question: "Когда пить предтреник?", answer: "Обычно за 20–40 минут до тренировки. Если в составе есть кофеин, не принимайте его вечером и начните с половины порции." },
      { question: "Есть ли варианты без кофеина?", answer: "В отдельных добавках, например цитруллине и бета-аланине, кофеина обычно нет. Точный состав проверяйте на этикетке. При проблемах с сердцем или давлением сначала обратитесь к врачу." },
    ],
  },
  "yog-erituvchilar": {
    uz: [
      { question: "Yog‘ erituvchi o‘zi ozdiradimi?", answer: "Yo‘q. Vazn sarflangan kaloriya iste’mol qilingandan ko‘p bo‘lganda kamayadi. L-karnitin va termogeniklar ovqatlanish va mashqqa faqat qo‘shimcha bo‘la oladi." },
      { question: "L-karnitin va termogenik farqi nimada?", answer: "L-karnitinda odatda kofein bo‘lmaydi. Termogeniklarda esa ko‘pincha kofein kabi stimulyatorlar bor, shuning uchun homiladorlikda, yurak va qon bosimi kasalliklarida shifokorsiz ichmang." },
    ],
    ru: [
      { question: "Помогает ли жиросжигатель похудеть сам по себе?", answer: "Нет. Вес снижается, когда вы тратите больше калорий, чем получаете. L-карнитин и термогеники — только дополнение к питанию и тренировкам." },
      { question: "Чем L-карнитин отличается от термогеника?", answer: "В L-карнитине обычно нет кофеина. В термогениках часто есть стимуляторы, поэтому при беременности, болезнях сердца и давлении не принимайте их без врача." },
    ],
  },
  vitaminlar: {
    uz: [
      { question: "Qaysi vitaminni tanlash kerak?", answer: "Eng to‘g‘risi — tahlil natijasi va shifokor tavsiyasiga qarab tanlash. Bir nechta kompleksni birga ichsangiz, bir xil vitamin me’yordan oshib ketmasligini yorliqdan tekshiring." },
      { question: "D3 va Omega-3 qachon ichiladi?", answer: "Ikkalasi ham yog‘ bilan yaxshiroq so‘riladi, shuning uchun ularni yog‘li ovqat bilan birga ichish qulay." },
    ],
    ru: [
      { question: "Какие витамины выбрать?", answer: "Лучше всего ориентироваться на анализы и рекомендацию врача. Если принимаете несколько комплексов сразу, проверьте по этикеткам, чтобы дозы одного витамина не складывались сверх нормы." },
      { question: "Когда принимать D3 и Омега-3?", answer: "Оба лучше усваиваются с жирами, поэтому удобно принимать их во время еды, содержащей жиры." },
    ],
  },
  "tiklanish-kuch": {
    uz: [
      { question: "Bu bo‘limda nimalar bor?", answer: "Ashwagandha kabi adaptogenlar, testosteron busterlar, HMB va elektrolitli ichimliklar. Har birining vazifasi boshqacha, shuning uchun maqsadingizga qarab tanlang." },
      { question: "Testosteron buster gormonmi?", answer: "Yo‘q, bular odatda o‘simlik ekstrakti, sink va vitaminlar asosidagi qo‘shimchalar. Dori qabul qilsangiz yoki gormonal kasallik bo‘lsa, avval shifokor bilan maslahatlashing." },
    ],
    ru: [
      { question: "Что есть в этом разделе?", answer: "Адаптогены, например ашваганда, бустеры тестостерона, HMB и напитки с электролитами. У каждого своё назначение, поэтому выбирайте под свою цель." },
      { question: "Бустер тестостерона — это гормон?", answer: "Нет, обычно это добавки на основе растительных экстрактов, цинка и витаминов. Если вы принимаете лекарства или есть гормональное заболевание, сначала посоветуйтесь с врачом." },
    ],
  },
};

const normalize = (value: string) => value.replace(/\s+/g, " ").trim();

function priceRange(products: Product[]) {
  const prices = products
    .filter(isProductAvailable)
    .map((product) => Number(product.price))
    .filter((price) => Number.isFinite(price) && price > 0);
  if (!prices.length) return null;
  return {
    min: normalize(formatPrice(Math.min(...prices))),
    max: normalize(formatPrice(Math.max(...prices))),
  };
}

/** Title, description, intro and buying guide for one category page. */
export function categorySeo(route: CategoryRoute, products: Product[], lang: Language) {
  const range = priceRange(products);
  const available = products.filter(isProductAvailable).length;
  const brands = new Set(products.map((p) => p.brand?.trim().toLowerCase()).filter(Boolean)).size;
  const guide = [...(guides[route.slug]?.[lang] ?? [])];

  if (lang === "ru") {
    const text = russianCategories[route.slug];
    const name = translateCategory(route.name, "ru");
    if (range) {
      guide.unshift({
        question: `Сколько стоит: ${name} в Ташкенте?`,
        answer: `В FitCoreShop сейчас в наличии товаров: ${available}, цены от ${range.min} до ${range.max} сум. Брендов в разделе: ${brands}. Доставляем по Ташкенту и всему Узбекистану.`,
      });
    }
    return {
      name,
      heading: `${name} в Ташкенте`,
      title: text?.title ?? `${name} — купить в Ташкенте`,
      description: `${text?.description ?? name} ${range ? `Цены от ${range.min} сум, в наличии: ${available}. ` : ""}Доставка по Ташкенту и Узбекистану.`,
      intro: text?.intro ?? name,
      guide,
    };
  }

  if (range) {
    guide.unshift({
      question: `${route.name} narxi qancha?`,
      answer: `FitCoreShop’da hozir ${available} ta mahsulot mavjud, narxlari ${range.min} so‘mdan ${range.max} so‘mgacha. Bo‘limda ${brands} ta brend bor. Toshkent va butun O‘zbekiston bo‘ylab yetkazib beramiz.`,
    });
  }
  return {
    name: route.name,
    heading: route.name,
    title: route.seoTitle,
    description: `${route.seoDescription} ${range ? `Narxlar ${range.min} so‘mdan, ` : ""}${available} ta mahsulot mavjud.`,
    intro: route.intro,
    guide,
  };
}

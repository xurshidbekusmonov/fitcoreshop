import { Language } from "./languageStore";

export const translations = {
  uz: {
    // Header & Navigation
    searchPlaceholder: "Mahsulot yoki brendni qidirish",
    catalog: "Katalog",
    byGoal: "Maqsad bo‘yicha",
    brands: "Brendlar",
    sales: "Aksiyalar",
    delivery: "Yetkazib berish",
    navSlogan: "Kuchli maqsad. To‘g‘ri tanlov.",
    admin: "Admin",
    cart: "Savatcha",
    all: "Barchasi",
    clearSearch: "Qidiruvni tozalash",
    catalogMenuAria: "Katalog menyusi",

    // Hero
    heroTitleLine1: "Har bir mashqqa",
    heroTitleLine2: "munosib quvvat.",
    heroSubtitle: "Maqsadingizga mos sport ozuqalari.",
    viewCatalog: "Katalogni ko‘rish",

    // Features
    featCatalog: "Sport ozuqalari katalogi",
    featDelivery: "O‘zbekiston bo‘ylab yetkazish",
    featChoice: "Maqsadingizga mos tanlov",

    // Goals Section
    chooseByGoal: "Maqsadingiz bo‘yicha tanlang",
    allProducts: "Barcha mahsulotlar",
    goalMuscle: "Mushak o‘stirish",
    goalMass: "Vazn yig‘ish",
    goalWeightLoss: "Vazn tashlash",
    goalRecovery: "Mashq va tiklanish",
    goalHealth: "Kundalik salomatlik",

    // Catalog & Filters
    sportsNutrition: "Sport ozuqalari",
    loadingCatalog: "Katalog yuklanmoqda…",
    productsCount: "ta mahsulot",
    filterBtn: "Filtr",
    filtersTitle: "Mahsulotlarni tanlash",
    mobileFiltersTitle: "Filtrlar",
    sortLabel: "Saralash",
    sortDefault: "Katalog tartibida",
    sortAsc: "Narx: arzonidan",
    sortDesc: "Narx: qimmatidan",
    filterGoal: "Maqsad",
    filterAllGoals: "Barcha maqsadlar",
    filterCategory: "Kategoriya",
    filterSubcategory: "Subkategoriya",
    filterAllSubcategories: "Barcha subkategoriyalar",
    filterBrand: "Brend",
    filterAllBrands: "Barcha brendlar",
    filterPriceRange: "Narx oralig‘i, so‘m",
    priceFrom: "Dan",
    priceTo: "Gacha",
    filterAvailable: "Mavjud mahsulotlar",
    clearFilters: "Tozalash",
    resetFilters: "Filtrlarni tozalash",
    applyFilters: "Natijalarni ko‘rsatish",
    loadMore: "Ko‘proq ko‘rsatish",
    showLess: "Kamroq ko‘rsatish",

    // Empty & Error states
    loadFailedTitle: "Katalogni yuklab bo‘lmadi",
    loadFailedDesc: "Internet aloqasini tekshiring va qayta urinib ko‘ring.",
    retryBtn: "Qayta urinish",
    notFoundTitle: "Mahsulot topilmadi",
    notFoundDesc: "Boshqa so‘rov yoki toifani tanlab ko‘ring.",

    // Delivery Section
    deliveryTitle1: "Tanlang. Savatga qo‘shing.",
    deliveryTitle2: "Mashqqa tayyor bo‘ling.",
    deliveryDesc1: "Protein, kreatin va vitaminlarni bir joyda taqqoslang.",
    deliveryHeading: "Yetkazib berish",
    deliveryDesc2: "Buyurtmada manzilingizni qoldiring. Yetkazish muddati va qiymatini menejer siz bilan aniqlashtiradi.",
    backToCatalog: "Katalogga qaytish",

    // Footer
    footerSlogan: "Maqsadingizga mos sport ozuqalari.",
    footerCatalog: "Katalog",
    footerCustomers: "Xaridorlarga",
    footerCopyright: "© 2026 FitCoreShop. Barcha huquqlar himoyalangan.",

    // Product Card
    addToCart: "Savatga",
    inCart: "Savatda",
    outOfStock: "Talab yuqori — tez kunda keladi",
    outOfStockMarketing:
      "Barchaning sevimli tanlovi! Ushbu mahsulotga talab juda yuqori bo‘lgani sababli vaqtincha tugab qoldi — tez orada yangi partiya keladi.",
    currency: "so‘m",

    // Product Detail Page
    loadingProduct: "Mahsulot ma’lumotlari yuklanmoqda...",
    productNotFound: "Mahsulot topilmadi",
    backToHome: "Bosh sahifaga qaytish",
    back: "Orqaga qaytish",
    closeProduct: "Yopish",
    similarProducts: "O‘xshash mahsulotlar",
    shop: "Do‘kon",
    qualityGuarantee: "Sifat kafolati",
    fastDelivery: "Tezkor yetkazish",
    standard: "Standart",
    availableToOrder: "Buyurtma qilish mumkin",
    originalGuarantee: "100% Original mahsulot",
    fastDeliveryUz: "O‘zbekiston bo‘ylab tez yetkazish",
    consultation: "Professional konsultatsiya",
    categoryLabel: "Kategoriya:",
    subcategoryLabel: "Turi (subkategoriya):",
    goalLabel: "Maqsad:",
    descriptionTitle: "Mahsulot haqida batafsil",
    brandLabel: "Brend:",
    flavorLabel: "Ta’mi:",
    weightLabel: "Hajmi / Og‘irligi:",
    availabilityLabel: "Holati:",
    inStockStatus: "Omborda mavjud",
    outOfStockStatus: "Tez orada yangi partiya keladi",
    orderNow: "Buyurtma berish",

    // Cart Drawer
    cartTitle: "Savatcha",
    cartItemsCount: "xil mahsulot",
    cartEmpty: "Savatchangiz hozircha bo‘sh",
    cartEmptyDesc: "Katalogimizdan kerakli mahsulotlarni tanlang",
    clearCart: "Savatni tozalash",
    totalSum: "Jami summa:",
    proceedToCheckout: "Buyurtma berish",
    freeDeliveryRemainingPrefix: "Bepul yetkazishgacha yana",
    freeDeliveryUnlocked: "Bepul yetkazib berish ochildi!",
    freeDeliveryThresholdNote: "500 000 so‘mdan yuqori buyurtmalarga",
    onlineDiscountBanner: "Payme / Click / Karta bilan to‘lovda −2% chegirma",
    cartUpsellTitle: "Savatga qo‘shing",
    cartUpsellAdd: "Qo‘shish",
    cartSubtotal: "Mahsulotlar",

    // Checkout Modal
    checkoutTitle: "Buyurtmani rasmiylashtirish",
    checkoutSubtitle: "Yetkazib berish ma'lumotlarini to‘ldiring",
    nameLabel: "Ism va familiya",
    namePlaceholder: "Misol: Sardor Aliyev",
    phoneLabel: "Telefon raqam",
    addressLabel: "Yetkazib berish manzili",
    addressPlaceholder: "Shahar, tuman, ko‘cha va uy raqami",
    showOnMap: "Xaritada ko‘rsatish",
    fillAllFields: "Iltimos, barcha maydonlarni to‘ldiring",
    paymentMethodLabel: "To‘lov usuli",
    paymentPayme: "Payme",
    paymentClick: "Click",
    paymentCard: "Karta",
    paymentCash: "Naqd pul",
    paymentDiscountBadge: "−2%",
    paymentDiscountRow: "Onlayn to‘lov chegirmasi (−2%)",
    deliveryFeeRow: "Yetkazib berish",
    deliveryFree: "Bepul",
    deliveryByManager: "Menejer bilan kelishiladi",
    paymentManagerNote:
      "Buyurtma qabul qilingach, menejerimiz tanlangan usul bo‘yicha to‘lov havolasi yoki rekvizitlarni yuboradi.",
    paymentCashHint:
      "Payme, Click yoki karta orqali to‘lasangiz −2% chegirma olasiz.",
    submitOrder: "Buyurtmani tasdiqlash",
    submittingOrder: "Yuborilmoqda...",
    orderSuccessTitle: "Buyurtma Qabul Qilindi!",
    orderSuccessDesc: "Menejerlarimiz tez orada siz bilan bog‘lanishadi.",
    backToStore: "Do‘konga qaytish",
    orderError: "Buyurtmani yuborib bo‘lmadi.",
    orderContactInvalid: "Ismingiz va telefon raqamingizni tekshiring.",
    orderPriceChanged: "Narx o‘zgargan. Mahsulotlarni savatdan olib tashlab, qayta qo‘shing.",
    orderProductUnavailable: "Savatdagi mahsulotlardan biri so‘ralgan miqdorda mavjud emas.",
  },
  ru: {
    // Header & Navigation
    searchPlaceholder: "Поиск товаров или брендов",
    catalog: "Каталог",
    byGoal: "По целям",
    brands: "Бренды",
    sales: "Акции",
    delivery: "Доставка",
    navSlogan: "Сильная цель. Правильный выбор.",
    admin: "Админ",
    cart: "Корзина",
    all: "Все",
    clearSearch: "Очистить поиск",
    catalogMenuAria: "Меню каталога",

    // Hero
    heroTitleLine1: "Достойная энергия",
    heroTitleLine2: "для каждой тренировки.",
    heroSubtitle: "Спортивное питание под ваши цели.",
    viewCatalog: "Смотреть каталог",

    // Features
    featCatalog: "Каталог спортивного питания",
    featDelivery: "Доставка по всему Узбекистану",
    featChoice: "Подбор под вашу цель",

    // Goals Section
    chooseByGoal: "Выберите по вашей цели",
    allProducts: "Все товары",
    goalMuscle: "Рост мышц",
    goalMass: "Набор веса",
    goalWeightLoss: "Снижение веса",
    goalRecovery: "Тренировки и восстановление",
    goalHealth: "Здоровье на каждый день",

    // Catalog & Filters
    sportsNutrition: "Спортивное питание",
    loadingCatalog: "Каталог загружается…",
    productsCount: "товаров",
    filterBtn: "Фильтр",
    filtersTitle: "Подбор товаров",
    mobileFiltersTitle: "Фильтры",
    sortLabel: "Сортировка",
    sortDefault: "По умолчанию",
    sortAsc: "Цена: по возрастанию",
    sortDesc: "Цена: по убыванию",
    filterGoal: "Цель",
    filterAllGoals: "Все цели",
    filterCategory: "Категория",
    filterSubcategory: "Подкатегория",
    filterAllSubcategories: "Все подкатегории",
    filterBrand: "Бренд",
    filterAllBrands: "Все бренды",
    filterPriceRange: "Диапазон цен, сум",
    priceFrom: "От",
    priceTo: "До",
    filterAvailable: "Товары в наличии",
    clearFilters: "Очистить",
    resetFilters: "Сбросить фильтры",
    applyFilters: "Показать результаты",
    loadMore: "Показать больше",
    showLess: "Показать меньше",

    // Empty & Error states
    loadFailedTitle: "Не удалось загрузить каталог",
    loadFailedDesc: "Проверьте интернет-соединение и попробуйте снова.",
    retryBtn: "Повторить",
    notFoundTitle: "Товары не найдены",
    notFoundDesc: "Попробуйте изменить запрос или категорию.",

    // Delivery Section
    deliveryTitle1: "Выбирайте. Добавляйте в корзину.",
    deliveryTitle2: "Готовьтесь к тренировке.",
    deliveryDesc1: "Сравнивайте протеин, креатин и витамины в одном месте.",
    deliveryHeading: "Доставка",
    deliveryDesc2: "Укажите адрес при заказе. Сроки и стоимость доставки менеджер согласует с вами.",
    backToCatalog: "Вернуться в каталог",

    // Footer
    footerSlogan: "Спортивное питание под ваши цели.",
    footerCatalog: "Каталог",
    footerCustomers: "Покупателям",
    footerCopyright: "© 2026 FitCoreShop. Все права защищены.",

    // Product Card
    addToCart: "В корзину",
    inCart: "В корзине",
    outOfStock: "Высокий спрос — скоро в наличии",
    outOfStockMarketing:
      "Выбор большинства покупателей! Из-за высокого спроса товар временно закончился — новая партия поступит совсем скоро.",
    currency: "сум",

    // Product Detail Page
    loadingProduct: "Загрузка информации о товаре...",
    productNotFound: "Товар не найден",
    backToHome: "Вернуться на главную",
    back: "Назад",
    closeProduct: "Закрыть",
    similarProducts: "Похожие товары",
    shop: "Магазин",
    qualityGuarantee: "Гарантия качества",
    fastDelivery: "Быстрая доставка",
    standard: "Стандарт",
    availableToOrder: "Доступно к заказу",
    originalGuarantee: "100% Оригинальная продукция",
    fastDeliveryUz: "Быстрая доставка по всему Узбекистану",
    consultation: "Профессиональная консультация",
    categoryLabel: "Категория:",
    subcategoryLabel: "Подкатегория:",
    goalLabel: "Цель:",
    descriptionTitle: "Подробно о товаре",
    brandLabel: "Бренд:",
    flavorLabel: "Вкус:",
    weightLabel: "Объем / Вес:",
    availabilityLabel: "Наличие:",
    inStockStatus: "В наличии",
    outOfStockStatus: "Скоро новое поступление",
    orderNow: "Оформить заказ",

    // Cart Drawer
    cartTitle: "Корзина",
    cartItemsCount: "вид(ов) товара",
    cartEmpty: "Ваша корзина пока пуста",
    cartEmptyDesc: "Выберите нужные товары из нашего каталога",
    clearCart: "Очистить корзину",
    totalSum: "Итого:",
    proceedToCheckout: "Оформить заказ",
    freeDeliveryRemainingPrefix: "До бесплатной доставки ещё",
    freeDeliveryUnlocked: "Бесплатная доставка открыта!",
    freeDeliveryThresholdNote: "При заказе от 500 000 сум",
    onlineDiscountBanner: "Скидка −2% при оплате Payme / Click / Картой",
    cartUpsellTitle: "Добавьте к заказу",
    cartUpsellAdd: "Добавить",
    cartSubtotal: "Товары",

    // Checkout Modal
    checkoutTitle: "Оформление заказа",
    checkoutSubtitle: "Заполните данные для доставки",
    nameLabel: "Имя и фамилия",
    namePlaceholder: "Пример: Сардор Алиев",
    phoneLabel: "Номер телефона",
    addressLabel: "Адрес доставки",
    addressPlaceholder: "Город, район, улица и номер дома",
    showOnMap: "Показать на карте",
    fillAllFields: "Пожалуйста, заполните все поля",
    paymentMethodLabel: "Способ оплаты",
    paymentPayme: "Payme",
    paymentClick: "Click",
    paymentCard: "Картой",
    paymentCash: "Наличные",
    paymentDiscountBadge: "−2%",
    paymentDiscountRow: "Скидка за онлайн-оплату (−2%)",
    deliveryFeeRow: "Доставка",
    deliveryFree: "Бесплатно",
    deliveryByManager: "Согласуется с менеджером",
    paymentManagerNote:
      "После оформления заказа менеджер отправит ссылку для оплаты или реквизиты выбранным способом.",
    paymentCashHint:
      "При оплате через Payme, Click или картой действует скидка −2%.",
    submitOrder: "Подтвердить заказ",
    submittingOrder: "Отправка...",
    orderSuccessTitle: "Заказ принят!",
    orderSuccessDesc: "Наши менеджеры свяжутся с вами в ближайшее время.",
    backToStore: "Вернуться в магазин",
    orderError: "Не удалось отправить заказ.",
    orderContactInvalid: "Проверьте имя и номер телефона.",
    orderPriceChanged: "Цена изменилась. Удалите товары из корзины и добавьте их заново.",
    orderProductUnavailable: "Одного из товаров в корзине нет в нужном количестве.",
  },
};

export type TranslationKey = keyof typeof translations.uz;

export const CATEGORY_TRANSLATIONS: Record<string, { uz: string; ru: string }> = {
  Barchasi: { uz: "Barchasi", ru: "Все" },
  Proteinlar: { uz: "Proteinlar", ru: "Протеины" },
  Geynerlar: { uz: "Geynerlar", ru: "Гейнеры" },
  Kreatin: { uz: "Kreatin", ru: "Креатин" },
  "BCAA & Aminolar": { uz: "BCAA & Aminolar", ru: "BCAA и Аминокислоты" },
  "Energiya & Pump": { uz: "Energiya & Pump", ru: "Энергия и Памп" },
  Vitaminlar: { uz: "Vitaminlar", ru: "Витамины" },
  "Yog' erituvchilar": { uz: "Yog‘ erituvchilar", ru: "Жиросжигатели" },
  "Yog‘ erituvchilar": { uz: "Yog‘ erituvchilar", ru: "Жиросжигатели" },
  "Tiklanish & Kuch": { uz: "Tiklanish & Kuch", ru: "Восстановление и Сила" },
  "Aksessuarlar & Sheykerlar": {
    uz: "Aksessuarlar & Sheykerlar",
    ru: "Аксессуары и Шейкеры",
  },
};

export const GOAL_TRANSLATIONS: Record<string, { uz: string; ru: string }> = {
  "Mushak o‘stirish": { uz: "Mushak o‘stirish", ru: "Рост мышц" },
  "Vazn yig‘ish": { uz: "Vazn yig‘ish", ru: "Набор веса" },
  "Vazn tashlash": { uz: "Vazn tashlash", ru: "Снижение веса" },
  "Mashq va tiklanish": { uz: "Mashq va tiklanish", ru: "Тренировки и восстановление" },
  "Kundalik salomatlik": { uz: "Kundalik salomatlik", ru: "Здоровье на каждый день" },
};

export const SUBCATEGORY_TRANSLATIONS: Record<string, { uz: string; ru: string }> = {
  "Whey (Zardob)": { uz: "Whey (Zardob)", ru: "Сывороточный протеин (Whey)" },
  Isolate: { uz: "Isolate (Izolyat)", ru: "Изолят (Isolate)" },
  Hydrolyzed: { uz: "Hydrolyzed (Gidrolizat)", ru: "Гидролизат (Hydrolyzed)" },
  Casein: { uz: "Casein (Kazein)", ru: "Казеин (Casein)" },
  "Vegan & Multi": { uz: "Vegan & Ko‘p komponentli", ru: "Веганский и комплексный" },
  "Mass Gainer": { uz: "Mass Gainer", ru: "Масс-гейнер" },
  "Lean & Complex Gainer": { uz: "Lean & Complex Gainer", ru: "Комплексный гейнер" },
  Carbo: { uz: "Carbo (Uglevodlar)", ru: "Углеводы (Carbo)" },
  Monohydrate: { uz: "Monohydrate", ru: "Моногидрат" },
  HCL: { uz: "HCL", ru: "Креатин HCL" },
  "Creatine Complex": { uz: "Kreatin kompleks", ru: "Креатиновый комплекс" },
  BCAA: { uz: "BCAA", ru: "BCAA" },
  EAA: { uz: "EAA", ru: "EAA (незаменимые)" },
  "L-Glutamine": { uz: "L-Glutamine", ru: "L-Глютамин" },
  "L-Arginine & AAKG": { uz: "L-Arginine & AAKG", ru: "L-Аргинин и AAKG" },
  "Amino Complex": { uz: "Amino kompleks", ru: "Аминокислотный комплекс" },
  "Pre-Workout": { uz: "Pre-Workout (Mashqdan oldin)", ru: "Предтренировочный комплекс" },
  Citrulline: { uz: "Citrulline", ru: "Цитруллин" },
  "Beta-Alanine": { uz: "Beta-Alanine", ru: "Бета-аланин" },
  "Guarana & Caffeine": { uz: "Guarana & Kofein", ru: "Гуарана и Кофеин" },
  "L-Carnitine": { uz: "L-Carnitine", ru: "L-Карнитин" },
  Thermogenic: { uz: "Termogenik (Yog‘ erituvchi)", ru: "Термодженик" },
  "Yohimbine & Slim": { uz: "Yohimbine & Ozish", ru: "Йохимбин и похудение" },
  Multivitamin: { uz: "Multivitamin", ru: "Мультивитамины" },
  "Omega-3": { uz: "Omega-3", ru: "Омега-3" },
  "Minerallar & ZMA": { uz: "Minerallar & ZMA", ru: "Минералы и ZMA" },
  "Collagen & Bo‘g‘imlar": { uz: "Kollagen & Bo‘g‘imlar", ru: "Коллаген и суставы" },
  "Vitamin D3": { uz: "Vitamin D3 & K2", ru: "Витамин D3 и K2" },
  "Bolalar uchun": { uz: "Bolalar uchun", ru: "Для детей" },
  "Maxsus qo‘shimchalar": { uz: "Maxsus qo‘shimchalar", ru: "Специальные добавки" },
  "Testo Booster & Tribulus": { uz: "Testo Booster & Tribulus", ru: "Тестобустер и Трибулус" },
  "Ashwagandha & Adaptogen": { uz: "Ashwagandha & Adaptogen", ru: "Ашваганда и адаптогены" },
  HMB: { uz: "HMB", ru: "HMB" },
  "Isotonic & Elektrolitlar": { uz: "Izotonik & Elektrolitlar", ru: "Изотоники и электролиты" },
  "Sheykerlar & Suv idishlari": { uz: "Sheykerlar & Suv idishlari", ru: "Шейкеры и бутылки" },
  "Sumka va Ryukzaklar": { uz: "Sumka va Ryukzaklar", ru: "Сумки и рюкзаки" },
  "Tizzabog‘ va Bilak himoyasi": { uz: "Tizzabog‘ va Bilak himoyasi", ru: "Бандажи для колен и запястий" },
  "Fitnes anjomlari": { uz: "Fitnes anjomlari", ru: "Фитнес-аксессуары" },
};

export function translateCategory(cat: string, lang: Language): string {
  if (CATEGORY_TRANSLATIONS[cat]) {
    return CATEGORY_TRANSLATIONS[cat][lang];
  }
  return cat;
}

export function translateSubcategory(sub: string, lang: Language): string {
  if (SUBCATEGORY_TRANSLATIONS[sub]) {
    return SUBCATEGORY_TRANSLATIONS[sub][lang];
  }
  return sub;
}

export function translateGoal(goal: string, lang: Language): string {
  if (GOAL_TRANSLATIONS[goal]) {
    return GOAL_TRANSLATIONS[goal][lang];
  }
  return goal;
}

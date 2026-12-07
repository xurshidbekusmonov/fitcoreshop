import "server-only";

const BILLZ_API_BASE = "https://api-admin.billz.ai";
const BILLZ_PLATFORM_ID = "7d4a4c38-dd84-4902-b744-0488b80a4c01";
const DEFAULT_SHOP_ID = "201de0b4-19d0-4a9f-ad29-0462fb9dbc3a";
const DEFAULT_CASHBOX_ID = "af689911-5264-4083-9c4c-23de8a677507";

export const BILLZ_SHOP_ID = process.env.BILLZ_SHOP_ID || DEFAULT_SHOP_ID;
export const BILLZ_CASHBOX_ID =
  process.env.BILLZ_CASHBOX_ID || DEFAULT_CASHBOX_ID;

export type BillzCategory = {
  id?: string;
  name?: string;
  parent_id?: string;
};

export type BillzShopMeasurement = {
  shop_id?: string;
  shop_name?: string;
  active_measurement_value?: number;
};

export type BillzShopPrice = {
  shop_id?: string;
  shop_name?: string;
  retail_price?: number;
  retail_currency?: string;
  promo_price?: number;
};

export type BillzProduct = {
  id: string;
  name: string;
  brand_name?: string;
  sku?: string;
  barcode?: string;
  description?: string;
  updated_at?: string;
  main_image_url?: string;
  main_image_url_full?: string;
  categories?: BillzCategory[];
  shop_measurement_values?: BillzShopMeasurement[];
  shop_prices?: BillzShopPrice[];
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let cachedToken: { accessToken: string; expiresAt: number } | null = null;
let lastRequestAt = 0;
let queueChain: Promise<void> = Promise.resolve();

function runQueued<T>(task: () => Promise<T>): Promise<T> {
  const next = queueChain.then(async () => {
    const elapsed = Date.now() - lastRequestAt;
    if (elapsed < 600) {
      await sleep(600 - elapsed);
    }
    lastRequestAt = Date.now();
    return task();
  });
  queueChain = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function loginBillz(): Promise<string> {
  const secretToken = process.env.BILLZ_SECRET_TOKEN;
  if (!secretToken) {
    throw new Error("BILLZ_SECRET_TOKEN sozlanmagan");
  }

  const res = await runQueued(() =>
    fetch(`${BILLZ_API_BASE}/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret_token: secretToken }),
      signal: AbortSignal.timeout(12000),
    }),
  );

  const json = await res.json().catch(() => null);
  const accessToken =
    json?.data?.access_token || json?.access_token || undefined;
  if (!res.ok || typeof accessToken !== "string" || !accessToken) {
    throw new Error(`BILLZ login xatosi (${res.status})`);
  }

  cachedToken = {
    accessToken,
    expiresAt: Date.now() + 10 * 60 * 1000,
  };
  return accessToken;
}

async function getAccessToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.accessToken;
  }
  return loginBillz();
}

async function billzRequest<T>(
  path: string,
  init: RequestInit = {},
  attempt = 0,
): Promise<T> {
  const token = await getAccessToken(attempt > 0);
  const res = await runQueued(() =>
    fetch(`${BILLZ_API_BASE}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        "platform-id": BILLZ_PLATFORM_ID,
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(init.headers || {}),
      },
      signal: AbortSignal.timeout(15000),
    }),
  );

  if ((res.status === 401 || res.status === 429) && attempt < 2) {
    if (res.status === 429) await sleep(1500 * (attempt + 1));
    if (res.status === 401) cachedToken = null;
    return billzRequest<T>(path, init, attempt + 1);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      `BILLZ API xatosi (${res.status}): ${JSON.stringify(data || {})}`,
    );
  }
  return data as T;
}

const CLOTHING_NAME_PATTERN =
  /\b(lasin\w*|futbolk\w*|koft\w*|nask\w*|short\w*|tres|yengsiz|yenggi|yingi|klyosh|gym wear|rashgard\w*|topik\w*|dvoyka|velosipedka|shalvar|yubka|runner)\b/i;

export function isClothingBillzProduct(product: BillzProduct): boolean {
  const cats = (product.categories || []).map((c) =>
    String(c.name || "").trim().toLowerCase(),
  );
  if (cats.some((c) => c.includes("kiyim"))) return true;
  if (
    cats.some((c) =>
      ["sport ozuqalari", "vitamin", "shaker", "aksessuarlar", "sumka"].includes(
        c,
      ),
    )
  ) {
    return false;
  }
  return CLOTHING_NAME_PATTERN.test(product.name || "");
}

export function extractBillzStock(product: BillzProduct): number {
  const list = product.shop_measurement_values || [];
  const match = list.filter((s) => s.shop_id === BILLZ_SHOP_ID);
  const source = match.length > 0 ? match : list;
  const total = source.reduce(
    (sum, s) => sum + Number(s.active_measurement_value || 0),
    0,
  );
  return Math.max(0, Math.floor(total));
}

export function extractBillzPrice(product: BillzProduct): {
  price: number | null;
  old_price: number | null;
} {
  const list = product.shop_prices || [];
  const row = list.find((p) => p.shop_id === BILLZ_SHOP_ID) || list[0];
  if (!row) return { price: null, old_price: null };
  const retail = Number(row.retail_price || 0);
  const promo = Number(row.promo_price || 0);
  if (!Number.isFinite(retail) || retail <= 0) {
    return { price: null, old_price: null };
  }
  if (Number.isFinite(promo) && promo > 0 && promo < retail) {
    return { price: promo, old_price: retail };
  }
  return { price: retail, old_price: null };
}

export function guessStorefrontCategory(product: BillzProduct): string {
  const cats = (product.categories || []).map((c) =>
    String(c.name || "").trim().toLowerCase(),
  );
  const name = (product.name || "").toLowerCase();

  if (
    cats.some((c) => ["shaker", "aksessuarlar", "sumka"].includes(c)) ||
    /\b(sumka|shaker|shekr|suv idish|cup|espander|kist|lamka|prigalka|tarozi|knee|wrist|yoga|velo kamar|tizzabog)\b/i.test(
      name,
    )
  ) {
    return "Aksessuarlar & Sheykerlar";
  }

  if (
    /\b(gainer|geyner|mass|serious mass|critical mass|gain bolic|anabolic mass|mutant mass)\b/i.test(
      name,
    )
  ) {
    return "Geynerlar";
  }
  if (/\b(creatin|kreatin|creatine|monohydrat|monogidrat)\b/i.test(name)) {
    return "Kreatin";
  }
  if (
    /\b(whey|isolate|iso |hydro|casein|protein|protien|syntha|prostar|nitro tech|elite 100|gold standard)\b/i.test(
      name,
    )
  ) {
    return "Proteinlar";
  }
  if (/\b(carnitin|l-carnitine|burn|lipo|cla|thermo)\b/i.test(name)) {
    return "Yog‘ erituvchilar";
  }
  if (
    /\b(bcaa|eaa|amino|aminox|glutamin|arginin|aakg|beef amino)\b/i.test(name)
  ) {
    return "BCAA & Aminolar";
  }
  if (
    /\b(pre work|pre-work|prework|psychotic|pump|citrullin|beta.?alanin|guarana|c4|shadow|abe|shaaboom)\b/i.test(
      name,
    )
  ) {
    return "Energiya & Pump";
  }
  if (
    /\b(tribul|tribusteron|testerol|t-100|hmb|iso plus|hydrotonik|isotonic|ashvagand|ashwagandha)\b/i.test(
      name,
    )
  ) {
    return "Tiklanish & Kuch";
  }
  if (
    cats.includes("vitamin") ||
    /\b(vitamin|omega|zinc|zink|magnesium|magnisium|calcium|calsium|d3|zma|collagen|kollagen|opti-?men|opti-?women|alpha men|multivitamin|inositol|echinacea|dha|mini drops)\b/i.test(
      name,
    )
  ) {
    return "Vitaminlar";
  }
  return "Sport ozuqalari";
}

export function extractWeightVolume(name: string): string {
  const match = name.match(
    /(\d+(?:[.,]\d+)?\s*(?:kg|gr|g|ml|l|caps|cap|tabs|tab|softgels|softgel|vcaps|serv|ser|шт|dona)\b)/i,
  );
  return match ? match[1].replace(",", ".").trim() : "1 dona";
}

export async function fetchBillzProducts(options?: {
  lastUpdatedDate?: string;
}): Promise<BillzProduct[]> {
  const all: BillzProduct[] = [];
  for (let page = 1; page <= 25; page++) {
    const params = new URLSearchParams({
      page: String(page),
      limit: "100",
      include_empty_stocks: "true",
    });
    if (options?.lastUpdatedDate) {
      params.set("last_updated_date", options.lastUpdatedDate);
    }

    const res = await billzRequest<{
      count?: number;
      products?: BillzProduct[];
      data?: { products?: BillzProduct[]; count?: number };
    }>(`/v2/products?${params.toString()}`);

    const batch = res.products || res.data?.products || [];
    const total = res.count ?? res.data?.count ?? 0;
    all.push(...batch);
    if (batch.length === 0 || (total > 0 && all.length >= total)) break;
  }
  return all;
}

export async function createBillzOrderReservation(
  items: { billzId: string; quantity: number }[],
): Promise<{ ok: boolean; orderId?: string; error?: string }> {
  const validItems = items.filter(
    (item) => item.billzId && Number.isFinite(item.quantity) && item.quantity > 0,
  );
  if (validItems.length === 0) {
    return { ok: true };
  }

  try {
    const orderRes = await billzRequest<Record<string, unknown>>(
      "/v2/order?Billz-Response-Channel=HTTP",
      {
        method: "POST",
        headers: { "Billz-Response-Channel": "HTTP" },
        body: JSON.stringify({
          shop_id: BILLZ_SHOP_ID,
          cashbox_id: BILLZ_CASHBOX_ID,
        }),
      },
    );

    const nested =
      typeof orderRes.data === "object" && orderRes.data !== null
        ? (orderRes.data as Record<string, unknown>)
        : null;
    const orderId = String(
      orderRes.id ||
        orderRes.order_id ||
        nested?.id ||
        nested?.order_id ||
        "",
    );

    if (!orderId) {
      return { ok: false, error: "BILLZ order_id qaytmadi" };
    }

    for (const item of validItems) {
      await billzRequest(
        `/v2/order-product/${encodeURIComponent(orderId)}?Billz-Response-Channel=HTTP`,
        {
          method: "POST",
          headers: { "Billz-Response-Channel": "HTTP" },
          body: JSON.stringify({
            product_id: item.billzId,
            sold_measurement_value: item.quantity,
          }),
        },
      );
    }

    return { ok: true, orderId };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "BILLZ order xatosi",
    };
  }
}

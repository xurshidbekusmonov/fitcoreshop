"use client";

import { detectTrafficSource } from "@/lib/trafficSource";

const VISITOR_KEY = "fitcore_visitor_id";
const SESSION_KEY = "fitcore_session_id";
const SOURCE_KEY = "fitcore_visit_source";
const PURCHASED_TX_KEY = "fitcore_ga_purchased_tx";

export type GaEcommerceProduct = {
  id: string | number;
  title: string;
  brand?: string | null;
  category?: string | null;
  subcategory?: string | null;
  flavor?: string | null;
  weight_volume?: string | null;
  price: number | string;
  quantity?: number;
};

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFn;
  }
}

/** Returns true only on storefront routes (excludes /admin and admin.* host). */
export function isStorefrontAnalyticsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  if (window.location.pathname.startsWith("/admin")) return false;
  if (window.location.hostname.startsWith("admin.")) return false;
  return true;
}

function sendGtagEvent(eventName: string, params: Record<string, unknown>) {
  if (!isStorefrontAnalyticsEnabled()) return;
  if (!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) return;
  try {
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) {
      window.gtag = function gtag() {
        // Google gtag.js requires queuing Arguments objects in dataLayer.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
    }
    window.gtag("event", eventName, params);
  } catch {
    // Never block storefront interactions if analytics fails.
  }
}

function toGaItem(product: GaEcommerceProduct, quantityOverride?: number) {
  const price = Number(product.price);
  const safePrice = Number.isFinite(price) && price >= 0 ? price : 0;
  const variant = [
    product.weight_volume?.trim(),
    product.flavor && product.flavor !== "Standart" ? product.flavor.trim() : "",
  ]
    .filter(Boolean)
    .join(" / ");

  return {
    item_id: String(product.id),
    item_name: product.title,
    ...(product.brand ? { item_brand: product.brand } : {}),
    ...(product.category ? { item_category: product.category } : {}),
    ...(product.subcategory ? { item_category2: product.subcategory } : {}),
    ...(variant ? { item_variant: variant } : {}),
    price: safePrice,
    quantity: quantityOverride ?? product.quantity ?? 1,
  };
}

function safeId(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function getVisitorId(): string | null {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = safeId("v");
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

function getSessionId(): string | null {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = safeId("s");
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/** The source is fixed at the first event of a session, before in-site navigation. */
function getVisitSource(): string {
  const detect = () =>
    detectTrafficSource({
      search: window.location.search,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      currentHost: window.location.hostname,
    });
  try {
    let source = sessionStorage.getItem(SOURCE_KEY);
    if (!source) {
      source = detect();
      sessionStorage.setItem(SOURCE_KEY, source);
    }
    return source;
  } catch {
    return detect();
  }
}

function sendEvent(payload: Record<string, unknown>) {
  if (!isStorefrontAnalyticsEnabled()) return;

  const visitorId = getVisitorId();
  const sessionId = getSessionId();
  if (!visitorId) return;

  fetch("/api/analytics/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      visitorId,
      sessionId,
      source: getVisitSource(),
      path: window.location.pathname,
    }),
    keepalive: true,
  }).catch(() => {});
}

export function trackPageView(path: string) {
  if (!isStorefrontAnalyticsEnabled() || path.startsWith("/admin")) return;
  try {
    const key = `fitcore_pv_${path}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // Track even when sessionStorage is restricted
  }
  sendEvent({ eventType: "page_view", path });
}

export function trackProductView(productId: string, productTitle: string) {
  if (!isStorefrontAnalyticsEnabled() || !productId) return;
  try {
    const key = `fitcore_prod_${productId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // Track even when sessionStorage is restricted
  }
  sendEvent({
    eventType: "product_view",
    productId,
    productTitle,
    path: `/product/${productId}`,
  });
}

let lastTrackedSearch = "";

/**
 * Records a finished search. Callers debounce typing; here we also skip a query
 * that equals or merely shortens the last one sent (e.g. backspacing "ice pump" → "ice pu").
 */
export function trackSearch(query: string, resultsCount: number) {
  if (!isStorefrontAnalyticsEnabled()) return;
  const normalized = query.trim().replace(/\s+/g, " ");
  if (normalized.length < 2) return;
  const key = normalized.toLowerCase();
  if (lastTrackedSearch && lastTrackedSearch.startsWith(key)) return;
  lastTrackedSearch = key;

  sendEvent({
    eventType: "search",
    searchQuery: normalized,
    resultsCount,
    path: "/",
  });
}

/** Sends GA4 `view_item` ecommerce event on product detail pages. */
export function trackViewItem(product: GaEcommerceProduct) {
  if (!product?.id) return;
  const item = toGaItem(product, 1);
  sendGtagEvent("view_item", {
    currency: "UZS",
    value: item.price,
    items: [item],
  });
}

/** Sends GA4 `add_to_cart` ecommerce event when an item is added or incremented. */
export function trackAddToCart(product: GaEcommerceProduct, quantity = 1) {
  if (!product?.id || quantity <= 0) return;
  const item = toGaItem(product, quantity);
  sendGtagEvent("add_to_cart", {
    currency: "UZS",
    value: item.price * quantity,
    items: [item],
  });
}

/** Sends GA4 `begin_checkout` ecommerce event when CheckoutModal opens with items. */
export function trackBeginCheckout(
  products: GaEcommerceProduct[],
  totalValue: number,
) {
  if (!products.length) return;
  const items = products.map((product) => toGaItem(product));
  const safeValue =
    Number.isFinite(totalValue) && totalValue >= 0
      ? totalValue
      : items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  sendGtagEvent("begin_checkout", {
    currency: "UZS",
    value: safeValue,
    items,
  });
}

/** Sends GA4 `purchase` ecommerce event once per confirmed transaction ID. */
export function trackPurchase({
  transactionId,
  value,
  paymentMethod,
  products,
}: {
  transactionId: string;
  value: number;
  paymentMethod?: string;
  products: GaEcommerceProduct[];
}) {
  if (!transactionId || !products.length || !isStorefrontAnalyticsEnabled()) {
    return;
  }
  try {
    const raw = sessionStorage.getItem(PURCHASED_TX_KEY);
    const seen = raw ? (JSON.parse(raw) as string[]) : [];
    if (seen.includes(transactionId)) return;
    sessionStorage.setItem(
      PURCHASED_TX_KEY,
      JSON.stringify([...seen.slice(-19), transactionId]),
    );
  } catch {
    // Proceed when sessionStorage is unavailable.
  }

  sendGtagEvent("purchase", {
    transaction_id: transactionId,
    currency: "UZS",
    value: Number.isFinite(value) && value >= 0 ? value : 0,
    ...(paymentMethod ? { payment_type: paymentMethod } : {}),
    items: products.map((product) => toGaItem(product)),
  });
}

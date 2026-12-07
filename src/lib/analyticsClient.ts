"use client";

const VISITOR_KEY = "fitcore_visitor_id";
const SESSION_KEY = "fitcore_session_id";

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

function sendEvent(payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin")) return;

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
      path: window.location.pathname,
    }),
    keepalive: true,
  }).catch(() => {});
}

export function trackPageView(path: string) {
  if (typeof window === "undefined" || path.startsWith("/admin")) return;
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
  if (typeof window === "undefined" || !productId) return;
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

export function trackSearch(query: string, resultsCount: number) {
  if (typeof window === "undefined") return;
  const normalized = query.trim().replace(/\s+/g, " ");
  if (normalized.length < 2) return;
  const dedupeKey = `${normalized.toLowerCase()}::${resultsCount}`;
  if (lastTrackedSearch === dedupeKey) return;
  lastTrackedSearch = dedupeKey;

  sendEvent({
    eventType: "search",
    searchQuery: normalized,
    resultsCount,
    path: "/",
  });
}

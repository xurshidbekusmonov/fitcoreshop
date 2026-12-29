import { NextRequest, NextResponse } from "next/server";
import { isAutomatedVisit } from "@/lib/automatedVisit";
import { getStoreDatabase } from "@/lib/storeDatabase";
import { isSameOrigin } from "@/lib/sameOrigin";
import { isRecord, readStoreId } from "@/lib/storeInput";
import { TRAFFIC_SOURCE_PATTERN } from "@/lib/trafficSource";

const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/;

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Ruxsat berilmadi." }, { status: 403 });
  }

  if (isAutomatedVisit(request.headers.get("user-agent"), request.headers.get("host"))) {
    return NextResponse.json(
      { ok: true, skipped: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body)) {
    return NextResponse.json({ error: "Noto‘g‘ri ma’lumot." }, { status: 400 });
  }

  const {
    eventType,
    visitorId,
    sessionId,
    path,
    searchQuery,
    resultsCount,
    productId,
    productTitle,
    source,
  } = body;

  if (
    eventType !== "page_view" &&
    eventType !== "search" &&
    eventType !== "product_view"
  ) {
    return NextResponse.json({ error: "Hodisa turi noto‘g‘ri." }, { status: 400 });
  }

  if (typeof visitorId !== "string" || !SAFE_ID_PATTERN.test(visitorId)) {
    return NextResponse.json({ error: "Visitor ID noto‘g‘ri." }, { status: 400 });
  }

  const cleanSessionId =
    typeof sessionId === "string" && SAFE_ID_PATTERN.test(sessionId)
      ? sessionId
      : null;

  const cleanSource =
    typeof source === "string" && TRAFFIC_SOURCE_PATTERN.test(source)
      ? source
      : null;

  const cleanPath =
    typeof path === "string" && path.startsWith("/") && path.length <= 200
      ? path
      : "/";
  if (cleanPath.startsWith("/admin")) {
    return NextResponse.json(
      { error: "Admin sahifasi kuzatilmaydi." },
      { status: 400 },
    );
  }

  let cleanQuery: string | null = null;
  let cleanResults: number | null = null;
  if (eventType === "search") {
    if (typeof searchQuery !== "string") {
      return NextResponse.json({ error: "So‘rov matni yo‘q." }, { status: 400 });
    }
    const q = searchQuery.trim().replace(/\s+/g, " ");
    if (q.length < 2 || q.length > 120) {
      return NextResponse.json(
        { error: "So‘rov uzunligi noto‘g‘ri." },
        { status: 400 },
      );
    }
    cleanQuery = q;
    cleanResults =
      typeof resultsCount === "number" &&
      Number.isSafeInteger(resultsCount) &&
      resultsCount >= 0
        ? resultsCount
        : null;
  }

  let cleanProductId: string | null = null;
  let cleanProductTitle: string | null = null;
  if (eventType === "product_view") {
    cleanProductId = readStoreId(productId);
    if (!cleanProductId) {
      return NextResponse.json(
        { error: "Mahsulot ID noto‘g‘ri." },
        { status: 400 },
      );
    }
    cleanProductTitle =
      typeof productTitle === "string" && productTitle.trim()
        ? productTitle.trim().slice(0, 200)
        : null;
  }

  const database = getStoreDatabase();
  if (!database) {
    return NextResponse.json(
      { ok: false },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { error } = await database.from("site_events").insert({
    event_type: eventType,
    visitor_id: visitorId,
    session_id: cleanSessionId,
    path: cleanPath,
    search_query: cleanQuery,
    results_count: cleanResults,
    product_id: cleanProductId,
    product_title: cleanProductTitle,
    source: cleanSource,
  });

  if (error) {
    console.error("Analytics track failed", error.code);
    return NextResponse.json(
      { ok: false },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { ok: true },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}

import type { NextRequest } from "next/server";
import { adminJson, requireAdminDatabase } from "@/lib/adminDatabase";

const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function toTashkentDateString(date: Date): string {
  const shifted = new Date(date.getTime() + TASHKENT_OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
}

function addDays(dateStr: string, deltaDays: number): string {
  const base = new Date(`${dateStr}T00:00:00.000Z`);
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return base.toISOString().slice(0, 10);
}

function enumerateDays(from: string, to: string): string[] {
  const days: string[] = [];
  let cursor = from;
  for (let i = 0; i < 366 && cursor <= to; i++) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return days;
}

type EventRow = {
  event_type: "page_view" | "search" | "product_view";
  visitor_id: string;
  session_id: string | null;
  search_query: string | null;
  results_count: number | null;
  product_id: string | null;
  product_title: string | null;
  source: string | null;
  created_at: string;
};

type OrderRow = {
  id: string | number;
  total_amount: number | string;
  created_at: string;
};

export async function GET(request: NextRequest) {
  const access = requireAdminDatabase(request);
  if (access.error) return access.error;

  const today = toTashkentDateString(new Date());
  const rawFrom = request.nextUrl.searchParams.get("from");
  const rawTo = request.nextUrl.searchParams.get("to");

  let to = rawTo && DATE_PATTERN.test(rawTo) ? rawTo : today;
  let from =
    rawFrom && DATE_PATTERN.test(rawFrom) ? rawFrom : addDays(to, -6);
  if (from > to) [from, to] = [to, from];

  const startUtc = new Date(`${from}T00:00:00.000+05:00`).toISOString();
  const endUtc = new Date(`${to}T23:59:59.999+05:00`).toISOString();

  // Also fetch monthly calendar summary for the month of `to`
  const monthPrefix = to.slice(0, 7);
  const monthStart = `${monthPrefix}-01`;
  const [yr, mo] = monthPrefix.split("-").map(Number);
  const lastDayOfMonth = new Date(Date.UTC(yr, mo, 0)).getUTCDate();
  const monthEnd = `${monthPrefix}-${String(lastDayOfMonth).padStart(2, "0")}`;

  const queryStart = startUtc < `${monthStart}T00:00:00.000+05:00`
    ? startUtc
    : new Date(`${monthStart}T00:00:00.000+05:00`).toISOString();
  const queryEnd = endUtc > `${monthEnd}T23:59:59.999+05:00`
    ? endUtc
    : new Date(`${monthEnd}T23:59:59.999+05:00`).toISOString();

  const events: EventRow[] = [];
  for (let page = 0; page < 10; page++) {
    const offset = page * 1000;
    const { data, error } = await access.database
      .from("site_events")
      .select(
        "event_type, visitor_id, session_id, search_query, results_count, product_id, product_title, source, created_at",
      )
      .gte("created_at", queryStart)
      .lte("created_at", queryEnd)
      .order("created_at", { ascending: false })
      .range(offset, offset + 999);

    if (error) {
      console.error("Admin analytics read failed", error.code);
      return adminJson({ error: "Statistikani yuklab bo‘lmadi." }, 500);
    }
    if (!data || data.length === 0) break;
    events.push(...(data as EventRow[]));
    if (data.length < 1000) break;
  }

  const { data: ordersData, error: ordersError } = await access.database
    .from("orders")
    .select("id, total_amount, created_at")
    .gte("created_at", startUtc)
    .lte("created_at", endUtc);

  if (ordersError) {
    console.error("Admin analytics orders failed", ordersError.code);
    return adminJson({ error: "Buyurtma statistikasini yuklab bo‘lmadi." }, 500);
  }

  const orders = (ordersData || []) as OrderRow[];
  const ordersRevenue = orders.reduce(
    (sum, o) => sum + (Number(o.total_amount) || 0),
    0,
  );

  // Calendar day visitors for the `to` month
  const monthDaysMap = new Map<string, { visitors: Set<string>; events: number }>();
  for (const ev of events) {
    const d = toTashkentDateString(new Date(ev.created_at));
    if (d >= monthStart && d <= monthEnd) {
      let entry = monthDaysMap.get(d);
      if (!entry) {
        entry = { visitors: new Set(), events: 0 };
        monthDaysMap.set(d, entry);
      }
      entry.visitors.add(ev.visitor_id);
      entry.events++;
    }
  }

  // Range aggregation (`from` .. `to`)
  const visitorsAll = new Set<string>();
  const sessionsAll = new Set<string>();
  const searchersAll = new Set<string>();
  const productViewersAll = new Set<string>();

  let pageViews = 0;
  let totalSearches = 0;
  let totalProductViews = 0;

  const dailyMap = new Map<
    string,
    {
      visitors: Set<string>;
      pageViews: number;
      searches: number;
      productViews: number;
    }
  >();
  for (const day of enumerateDays(from, to)) {
    dailyMap.set(day, {
      visitors: new Set(),
      pageViews: 0,
      searches: 0,
      productViews: 0,
    });
  }

  const searchMap = new Map<
    string,
    {
      displayQuery: string;
      count: number;
      users: Set<string>;
      resultsSum: number;
      resultsCount: number;
    }
  >();

  const productMap = new Map<
    string,
    {
      productId: string;
      title: string;
      views: number;
      users: Set<string>;
    }
  >();

  const sourceMap = new Map<
    string,
    { visitors: Set<string>; productViewers: Set<string> }
  >();
  const visitorsWithSource = new Set<string>();

  for (const ev of events) {
    const day = toTashkentDateString(new Date(ev.created_at));
    if (day < from || day > to) continue;

    visitorsAll.add(ev.visitor_id);
    if (ev.session_id) sessionsAll.add(ev.session_id);

    if (ev.source) {
      let entry = sourceMap.get(ev.source);
      if (!entry) {
        entry = { visitors: new Set(), productViewers: new Set() };
        sourceMap.set(ev.source, entry);
      }
      entry.visitors.add(ev.visitor_id);
      if (ev.event_type === "product_view") entry.productViewers.add(ev.visitor_id);
      visitorsWithSource.add(ev.visitor_id);
    }

    let dayBucket = dailyMap.get(day);
    if (!dayBucket) {
      dayBucket = {
        visitors: new Set(),
        pageViews: 0,
        searches: 0,
        productViews: 0,
      };
      dailyMap.set(day, dayBucket);
    }
    dayBucket.visitors.add(ev.visitor_id);

    if (ev.event_type === "page_view") {
      pageViews++;
      dayBucket.pageViews++;
    } else if (ev.event_type === "search" && ev.search_query) {
      totalSearches++;
      dayBucket.searches++;
      searchersAll.add(ev.visitor_id);

      const key = ev.search_query.trim().toLowerCase();
      let sEntry = searchMap.get(key);
      if (!sEntry) {
        sEntry = {
          displayQuery: ev.search_query.trim(),
          count: 0,
          users: new Set(),
          resultsSum: 0,
          resultsCount: 0,
        };
        searchMap.set(key, sEntry);
      }
      sEntry.count++;
      sEntry.users.add(ev.visitor_id);
      if (typeof ev.results_count === "number") {
        sEntry.resultsSum += ev.results_count;
        sEntry.resultsCount++;
      }
    } else if (ev.event_type === "product_view" && ev.product_id) {
      totalProductViews++;
      dayBucket.productViews++;
      productViewersAll.add(ev.visitor_id);

      let pEntry = productMap.get(ev.product_id);
      if (!pEntry) {
        pEntry = {
          productId: ev.product_id,
          title: ev.product_title || ev.product_id,
          views: 0,
          users: new Set(),
        };
        productMap.set(ev.product_id, pEntry);
      }
      pEntry.views++;
      pEntry.users.add(ev.visitor_id);
      if (ev.product_title && pEntry.title === ev.product_id) {
        pEntry.title = ev.product_title;
      }
    }
  }

  const daily = [...dailyMap.entries()].map(([date, d]) => ({
    date,
    visitors: d.visitors.size,
    pageViews: d.pageViews,
    searches: d.searches,
    productViews: d.productViews,
  }));

  const searches = [...searchMap.values()]
    .map((s) => ({
      query: s.displayQuery,
      count: s.count,
      uniqueUsers: s.users.size,
      avgResults:
        s.resultsCount > 0 ? Math.round(s.resultsSum / s.resultsCount) : null,
    }))
    .sort((a, b) => b.count - a.count || b.uniqueUsers - a.uniqueUsers)
    .slice(0, 100);

  const products = [...productMap.values()]
    .map((p) => ({
      productId: p.productId,
      title: p.title,
      views: p.views,
      uniqueUsers: p.users.size,
    }))
    .sort((a, b) => b.views - a.views || b.uniqueUsers - a.uniqueUsers)
    .slice(0, 100);

  const sources = [...sourceMap.entries()]
    .map(([source, s]) => ({
      source,
      visitors: s.visitors.size,
      productViewers: s.productViewers.size,
    }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 50);

  const calendarMonth = [...monthDaysMap.entries()].map(([date, m]) => ({
    date,
    visitors: m.visitors.size,
    events: m.events,
  }));

  return adminJson({
    range: { from, to, today },
    summary: {
      uniqueVisitors: visitorsAll.size,
      totalSessions: sessionsAll.size || pageViews,
      pageViews,
      totalSearches,
      uniqueSearchers: searchersAll.size,
      totalProductViews,
      uniqueProductViewers: productViewersAll.size,
      ordersCount: orders.length,
      ordersRevenue,
    },
    daily,
    searches,
    products,
    sources,
    visitorsWithoutSource: visitorsAll.size - visitorsWithSource.size,
    calendarMonth,
  });
}

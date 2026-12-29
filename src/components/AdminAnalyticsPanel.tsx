"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Globe,
  RefreshCw,
  Search,
  ShoppingBag,
  Users,
} from "lucide-react";

type AnalyticsResponse = {
  range: { from: string; to: string; today: string };
  summary: {
    uniqueVisitors: number;
    totalSessions: number;
    pageViews: number;
    totalSearches: number;
    uniqueSearchers: number;
    totalProductViews: number;
    uniqueProductViewers: number;
    ordersCount: number;
    ordersRevenue: number;
  };
  daily: {
    date: string;
    visitors: number;
    pageViews: number;
    searches: number;
    productViews: number;
  }[];
  searches: {
    query: string;
    count: number;
    uniqueUsers: number;
    avgResults: number | null;
  }[];
  products: {
    productId: string;
    title: string;
    views: number;
    uniqueUsers: number;
  }[];
  sources: { source: string; visitors: number; productViewers: number }[];
  visitorsWithoutSource: number;
  calendarMonth: {
    date: string;
    visitors: number;
    events: number;
  }[];
};

const SOURCE_LABELS: Record<string, string> = {
  google: "Google qidiruvi",
  "google-ads": "Google reklama",
  yandex: "Yandex",
  bing: "Bing",
  instagram: "Instagram",
  telegram: "Telegram",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
  direct: "To‘g‘ridan-to‘g‘ri / aniqlanmagan",
  internal: "Sayt ichidan (yangi oynada)",
};

const UZ_MONTHS = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "Iyun",
  "Iyul",
  "Avgust",
  "Sentabr",
  "Oktabr",
  "Noyabr",
  "Dekabr",
];

const WEEKDAYS = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

function tashkentToday(): string {
  const now = new Date(Date.now() + 5 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

function shiftDays(dateStr: string, delta: number): string {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

function monthGridDays(year: number, monthIndex: number) {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const mondayBasedStart = (first.getUTCDay() + 6) % 7;

  const cells: (string | null)[] = [];
  for (let i = 0; i < mondayBasedStart; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    cells.push(`${year}-${mm}-${dd}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function AdminAnalyticsPanel() {
  const today = useMemo(() => tashkentToday(), []);
  const [fromDate, setFromDate] = useState(() => shiftDays(today, -6));
  const [toDate, setToDate] = useState(() => today);
  const [pickingEnd, setPickingEnd] = useState(false);

  const [calYear, setCalYear] = useState(() => Number(today.slice(0, 4)));
  const [calMonth, setCalMonth] = useState(() => Number(today.slice(5, 7)) - 1);

  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;
    fetch(
      `/api/admin/analytics?from=${encodeURIComponent(fromDate)}&to=${encodeURIComponent(toDate)}`,
    )
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Statistika yuklanmadi");
        return json as AnalyticsResponse;
      })
      .then((json) => {
        if (active) {
          setData(json);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Statistikani yuklab bo‘lmadi.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fromDate, toDate, refreshTick]);

  const triggerReload = (nextFrom = fromDate, nextTo = toDate) => {
    setLoading(true);
    if (nextFrom !== fromDate) setFromDate(nextFrom);
    if (nextTo !== toDate) setToDate(nextTo);
    setRefreshTick((n) => n + 1);
  };

  const monthTrafficMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of data?.calendarMonth || []) {
      map.set(d.date, d.visitors);
    }
    return map;
  }, [data]);

  const cells = useMemo(
    () => monthGridDays(calYear, calMonth),
    [calYear, calMonth],
  );

  const handleDayClick = (dayStr: string) => {
    setLoading(true);
    if (!pickingEnd) {
      setFromDate(dayStr);
      setToDate(dayStr);
      setPickingEnd(true);
    } else {
      if (dayStr < fromDate) {
        setFromDate(dayStr);
        setToDate(fromDate);
      } else {
        setToDate(dayStr);
      }
      setPickingEnd(false);
    }
  };

  const applyPreset = (from: string, to: string) => {
    setPickingEnd(false);
    setLoading(true);
    setFromDate(from);
    setToDate(to);
    setCalYear(Number(to.slice(0, 4)));
    setCalMonth(Number(to.slice(5, 7)) - 1);
  };

  const changeMonth = (delta: number) => {
    const next = new Date(Date.UTC(calYear, calMonth + delta, 1));
    setCalYear(next.getUTCFullYear());
    setCalMonth(next.getUTCMonth());
  };

  const maxDailyVisitors = useMemo(() => {
    if (!data?.daily?.length) return 1;
    return Math.max(1, ...data.daily.map((d) => d.visitors));
  }, [data]);

  return (
    <div className="space-y-6">
      {/* Calendar & Date Range Controls */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-blue-600" />
            <h2 className="text-base font-bold text-gray-900">
              Kalendar bo‘yicha hisobot
            </h2>
            <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2.5 py-0.5 rounded-full">
              {fromDate === toDate ? fromDate : `${fromDate} — ${toDate}`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset(today, today)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                fromDate === today && toDate === today
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-gray-50 text-gray-700 hover:bg-gray-100"
              }`}
            >
              Bugun
            </button>
            <button
              type="button"
              onClick={() => {
                const y = shiftDays(today, -1);
                applyPreset(y, y);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                fromDate === shiftDays(today, -1) && toDate === fromDate
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-gray-50 text-gray-700 hover:bg-gray-100"
              }`}
            >
              Kecha
            </button>
            <button
              type="button"
              onClick={() => applyPreset(shiftDays(today, -6), today)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                fromDate === shiftDays(today, -6) && toDate === today
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-gray-50 text-gray-700 hover:bg-gray-100"
              }`}
            >
              Oxirgi 7 kun
            </button>
            <button
              type="button"
              onClick={() => applyPreset(shiftDays(today, -29), today)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                fromDate === shiftDays(today, -29) && toDate === today
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-gray-50 text-gray-700 hover:bg-gray-100"
              }`}
            >
              Oxirgi 30 kun
            </button>
            <button
              type="button"
              onClick={() => applyPreset(`${today.slice(0, 7)}-01`, today)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                fromDate === `${today.slice(0, 7)}-01` && toDate === today
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-gray-50 text-gray-700 hover:bg-gray-100"
              }`}
            >
              Shu oy
            </button>
            <button
              type="button"
              onClick={() => triggerReload()}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 cursor-pointer"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
              Yangilash
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Interactive Month Calendar */}
          <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/60">
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                aria-label="Oldingi oy"
                onClick={() => changeMonth(-1)}
                className="p-1.5 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm font-bold text-gray-800">
                {UZ_MONTHS[calMonth]} {calYear}
              </span>
              <button
                type="button"
                aria-label="Keyingi oy"
                onClick={() => changeMonth(1)}
                className="p-1.5 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-gray-400 mb-1">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-1">
                  {w}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((dayStr, idx) => {
                if (!dayStr) return <div key={`empty-${idx}`} />;
                const isSelected = dayStr >= fromDate && dayStr <= toDate;
                const isEdge = dayStr === fromDate || dayStr === toDate;
                const isToday = dayStr === today;
                const count = monthTrafficMap.get(dayStr) || 0;
                return (
                  <button
                    key={dayStr}
                    type="button"
                    onClick={() => handleDayClick(dayStr)}
                    className={`relative flex flex-col items-center justify-center rounded-lg py-1.5 text-xs transition cursor-pointer ${
                      isEdge
                        ? "bg-blue-600 text-white font-bold shadow-xs"
                        : isSelected
                          ? "bg-blue-100 text-blue-900 font-semibold"
                          : isToday
                            ? "bg-amber-50 text-amber-900 font-bold border border-amber-300"
                            : "bg-white hover:bg-gray-100 text-gray-700"
                    }`}
                  >
                    <span>{Number(dayStr.slice(8, 10))}</span>
                    {count > 0 && (
                      <span
                        className={`text-[9px] leading-none mt-0.5 ${
                          isEdge ? "text-blue-100" : "text-emerald-700 font-bold"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-gray-500 mt-3">
              {pickingEnd
                ? "Endi tugash sanasini bosing (yoki shu kunni ko‘rishda davom eting)."
                : "Biror sanani bosing — oraliq belgilash uchun ikkinchi sanani ham bosing."}
            </p>
            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-200">
              <label className="text-[11px] font-semibold text-gray-600">
                Dan:
                <input
                  type="date"
                  value={fromDate}
                  max={today}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setPickingEnd(false);
                    setLoading(true);
                    setFromDate(e.target.value);
                    if (e.target.value > toDate) setToDate(e.target.value);
                  }}
                  className="mt-1 w-full border rounded-lg px-2 py-1 text-xs bg-white"
                />
              </label>
              <label className="text-[11px] font-semibold text-gray-600">
                Gacha:
                <input
                  type="date"
                  value={toDate}
                  max={today}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setPickingEnd(false);
                    setLoading(true);
                    setToDate(e.target.value);
                    if (e.target.value < fromDate) setFromDate(e.target.value);
                  }}
                  className="mt-1 w-full border rounded-lg px-2 py-1 text-xs bg-white"
                />
              </label>
            </div>
          </div>

          {/* KPI Cards + Daily Activity */}
          <div className="lg:col-span-2 space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl font-medium">
                {error}
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-gray-200 p-3.5 bg-blue-50/40">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>Kirgan odamlar</span>
                  <Users size={15} className="text-blue-600" />
                </div>
                <div className="text-2xl font-black text-gray-900">
                  {loading ? "…" : data?.summary.uniqueVisitors ?? 0}
                </div>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {data?.summary.pageViews ?? 0} sahifa ochilishi
                </p>
              </div>
              <div className="rounded-xl border border-gray-200 p-3.5 bg-amber-50/40">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>Tovar izlagan</span>
                  <Search size={15} className="text-amber-600" />
                </div>
                <div className="text-2xl font-black text-gray-900">
                  {loading ? "…" : data?.summary.uniqueSearchers ?? 0}
                </div>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {data?.summary.totalSearches ?? 0} ta qidiruv
                </p>
              </div>
              <div className="rounded-xl border border-gray-200 p-3.5 bg-emerald-50/40">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>Tovar ko‘rgan</span>
                  <Eye size={15} className="text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-gray-900">
                  {loading ? "…" : data?.summary.uniqueProductViewers ?? 0}
                </div>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {data?.summary.totalProductViews ?? 0} ta ko‘rish
                </p>
              </div>
              <div className="rounded-xl border border-gray-200 p-3.5 bg-purple-50/40">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>Buyurtmalar</span>
                  <ShoppingBag size={15} className="text-purple-600" />
                </div>
                <div className="text-2xl font-black text-gray-900">
                  {loading ? "…" : data?.summary.ordersCount ?? 0}
                </div>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {(data?.summary.ordersRevenue ?? 0).toLocaleString("uz-UZ")} so‘m
                </p>
              </div>
            </div>

            {/* Daily Table / Bars */}
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-gray-50 border-b text-xs font-bold text-gray-700">
                Kunlik tashrif va faollik
              </div>
              {!data?.daily?.length ? (
                <div className="p-6 text-center text-xs text-gray-400">
                  Ma’lumot yo‘q.
                </div>
              ) : (
                <div className="max-h-56 overflow-y-auto divide-y divide-gray-100">
                  {data.daily.map((d) => (
                    <div
                      key={d.date}
                      className="px-4 py-2 flex items-center gap-3 text-xs"
                    >
                      <span className="w-24 font-semibold text-gray-700 shrink-0">
                        {d.date}
                      </span>
                      <div className="flex-1 bg-gray-100 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full"
                          style={{
                            width: `${Math.max(
                              d.visitors > 0 ? 6 : 0,
                              Math.round((d.visitors / maxDailyVisitors) * 100),
                            )}%`,
                          }}
                        />
                      </div>
                      <span className="text-gray-800 font-bold whitespace-nowrap">
                        {d.visitors} odam
                      </span>
                      <span className="text-gray-400 whitespace-nowrap hidden sm:inline">
                        • {d.searches} izlash • {d.productViews} ko‘rish
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Traffic sources */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b">
          <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
            <Globe size={16} className="text-blue-600" /> Odamlar qayerdan kirdi
          </h3>
        </div>
        {!data?.sources?.length ? (
          <div className="p-10 text-center text-xs text-gray-400">
            Tanlangan sanalarda tashrif manbasi hali qayd etilmagan.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 border-b sticky top-0">
                <tr>
                  <th className="p-3">Manba</th>
                  <th className="p-3 text-right">Odamlar</th>
                  <th className="p-3 text-right">Tovar ko‘rgan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.sources.map((s) => (
                  <tr key={s.source} className="hover:bg-gray-50">
                    <td className="p-3 font-semibold text-gray-900">
                      {SOURCE_LABELS[s.source] ?? s.source}
                    </td>
                    <td className="p-3 text-right font-bold text-blue-700">
                      {s.visitors}
                    </td>
                    <td className="p-3 text-right text-gray-600">
                      {s.productViewers}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!!data?.visitorsWithoutSource && (
          <p className="px-4 py-2.5 border-t text-[11px] text-gray-500">
            Yana {data.visitorsWithoutSource} odamning manbasi yozilmagan
            (kuzatuv yoqilishidan oldingi tashriflar).
          </p>
        )}
      </div>

      {/* Searches and Product Views Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
              <Search size={16} className="text-amber-600" /> Nima tovarlar
              izlandi
            </h3>
            <span className="text-xs text-gray-500">
              {data?.searches.length ?? 0} xil so‘rov
            </span>
          </div>
          {!data?.searches?.length ? (
            <div className="p-10 text-center text-xs text-gray-400">
              Tanlangan sanalarda hali qidiruv qayd etilmagan.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 border-b sticky top-0">
                  <tr>
                    <th className="p-3">Qidiruv so‘zi</th>
                    <th className="p-3 text-right">Qidirishlar</th>
                    <th className="p-3 text-right">Odamlar</th>
                    <th className="p-3 text-right">Topildi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.searches.map((s) => (
                    <tr key={s.query} className="hover:bg-gray-50">
                      <td className="p-3 font-semibold text-gray-900">
                        “{s.query}”
                      </td>
                      <td className="p-3 text-right font-bold text-blue-700">
                        {s.count}
                      </td>
                      <td className="p-3 text-right text-gray-600">
                        {s.uniqueUsers}
                      </td>
                      <td className="p-3 text-right">
                        {s.avgResults === 0 ? (
                          <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-semibold">
                            0 ta
                          </span>
                        ) : s.avgResults !== null ? (
                          <span className="text-gray-600">{s.avgResults} ta</span>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
              <Eye size={16} className="text-emerald-600" /> Qaysi tovarlar
              ko‘rildi
            </h3>
            <span className="text-xs text-gray-500">
              {data?.products.length ?? 0} ta tovar
            </span>
          </div>
          {!data?.products?.length ? (
            <div className="p-10 text-center text-xs text-gray-400">
              Tanlangan sanalarda tovar ko‘rishlari hali qayd etilmagan.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 border-b sticky top-0">
                  <tr>
                    <th className="p-3">Mahsulot</th>
                    <th className="p-3 text-right">Ko‘rishlar</th>
                    <th className="p-3 text-right">Odamlar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.products.map((p) => (
                    <tr key={p.productId} className="hover:bg-gray-50">
                      <td className="p-3 font-semibold text-gray-900">
                        <Link
                          href={`/product/${p.productId}`}
                          target="_blank"
                          className="hover:text-blue-600 hover:underline"
                        >
                          {p.title}
                        </Link>
                      </td>
                      <td className="p-3 text-right font-bold text-emerald-700">
                        {p.views}
                      </td>
                      <td className="p-3 text-right text-gray-600">
                        {p.uniqueUsers}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

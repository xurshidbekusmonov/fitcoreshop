/** Short, lower-case label; never a full URL, so no private query data is stored. */
export const TRAFFIC_SOURCE_PATTERN = /^[a-z0-9][a-z0-9._-]{0,59}$/;

const KNOWN_SOURCES: readonly [RegExp, string][] = [
  [/^((www|m)\.)?google\.[a-z.]+$|^com\.google\.android\.googlequicksearchbox$|^google$/, "google"],
  [/(^|\.)yandex\.[a-z.]+$|^ya\.ru$|^yandex$/, "yandex"],
  [/(^|\.)bing\.com$|^bing$/, "bing"],
  [/(^|\.)instagram\.com$|^com\.instagram\.android$|^(instagram|insta|ig)$/, "instagram"],
  [/^t\.me$|(^|\.)telegram\.(org|me)$|^org\.telegram\.|^(telegram|tg)$/, "telegram"],
  [/(^|\.)(facebook|fb)\.com$|^com\.facebook\.|^(facebook|fb)$/, "facebook"],
  [/(^|\.)tiktok\.com$|^tiktok$/, "tiktok"],
  [/(^|\.)youtube\.com$|^youtu\.be$|^youtube$/, "youtube"],
];

function normalize(value: string): string | null {
  const label = value.trim().toLowerCase().replace(/\s+/g, "-");
  const known = KNOWN_SOURCES.find(([pattern]) => pattern.test(label));
  if (known) return known[1];
  const host = label.replace(/^www\./, "");
  return TRAFFIC_SOURCE_PATTERN.test(host) ? host : null;
}

const isOwnHost = (host: string) =>
  host === "fitcoreshop.uz" || host.endsWith(".fitcoreshop.uz");

/**
 * Names the source of a visit. An explicit utm_source wins, then ad click ids,
 * the referring site, and finally in-app browsers, which often send no referrer.
 */
export function detectTrafficSource({
  search,
  referrer,
  userAgent,
  currentHost,
}: {
  search: string;
  referrer: string;
  userAgent: string;
  currentHost: string;
}): string {
  const params = new URLSearchParams(search);
  const utm = normalize(params.get("utm_source") ?? "");
  if (utm) return utm;
  if (params.has("gclid")) return "google-ads";

  let host = "";
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    // No referrer.
  }
  if (host && (host === currentHost || isOwnHost(host))) return "internal";
  const site = host ? normalize(host) : null;
  if (site) return site;

  if (/Instagram/i.test(userAgent)) return "instagram";
  if (/Telegram/i.test(userAgent)) return "telegram";
  if (/FBAN|FBAV/.test(userAgent)) return "facebook";
  return "direct";
}

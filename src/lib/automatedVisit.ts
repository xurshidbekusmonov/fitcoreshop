// "Cubot" is a phone brand whose user agent would otherwise look like a bot.
const AUTOMATED_AGENT =
  /(?<!cu)bot\b|crawler|spider|headless|lighthouse|slurp|facebookexternalhit|google-inspectiontool|googleother|vercel-screenshot/i;

/**
 * True for visits that are not customers: search crawlers, headless browsers, and
 * *.vercel.app addresses, which Vercel opens to take a screenshot after each deploy.
 */
export function isAutomatedVisit(userAgent: string | null, host: string | null): boolean {
  if (!userAgent || AUTOMATED_AGENT.test(userAgent)) return true;
  return /\.vercel\.app$/i.test((host ?? "").replace(/:\d+$/, ""));
}

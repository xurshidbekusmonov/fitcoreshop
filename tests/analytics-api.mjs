import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { isAutomatedVisit } from "../src/lib/automatedVisit.ts";
import { detectTrafficSource } from "../src/lib/trafficSource.ts";

const chrome = "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0 Mobile Safari/537.36";
const shop = "www.fitcoreshop.uz";
for (const [expected, agent, host] of [
  [true, "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/159.0 Safari/537.36", shop],
  [true, `Mozilla/5.0 ${chrome} (compatible; Googlebot/2.1; +http://www.google.com/bot.html)`, shop],
  [true, "Mozilla/5.0 (compatible; YandexBot/3.0)", shop],
  [true, null, shop],
  [true, `Mozilla/5.0 (Linux) ${chrome}`, "fitcoreshop-abc-fitcore2.vercel.app"],
  [false, `Mozilla/5.0 (Linux; Android 14; CUBOT P80) ${chrome}`, shop],
  [false, `Mozilla/5.0 (Linux; Android 15) ${chrome} Telegram-Android/11.4`, shop],
  [false, "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Instagram 350.0", shop],
]) {
  assert.equal(isAutomatedVisit(agent, host), expected, String(agent));
}

for (const [expected, visit] of [
  ["google", { referrer: "https://www.google.com/" }],
  ["google", { referrer: "https://www.google.co.uz/" }],
  ["mail.google.com", { referrer: "https://mail.google.com/" }],
  ["google-ads", { search: "?gclid=abc", referrer: "https://www.google.com/" }],
  ["yandex", { referrer: "https://yandex.uz/search/" }],
  ["instagram", { referrer: "https://l.instagram.com/?u=secret" }],
  ["instagram", { userAgent: "Mozilla/5.0 (iPhone) Instagram 350.0" }],
  ["telegram", { search: "?utm_source=TG", referrer: "https://www.google.com/" }],
  ["telegram", { referrer: "android-app://org.telegram.messenger/" }],
  ["prom.uz", { referrer: "https://www.prom.uz/x?token=1" }],
  ["internal", { referrer: "https://fitcoreshop.uz/katalog" }],
  ["direct", {}],
  ["direct", { search: "?utm_source=%3Cscript%3E" }],
]) {
  assert.equal(
    detectTrafficSource({
      search: "",
      referrer: "",
      userAgent: "Mozilla/5.0",
      currentHost: "www.fitcoreshop.uz",
      ...visit,
    }),
    expected,
    JSON.stringify(visit),
  );
}

const events = [];
const orders = [{ id: 1, total_amount: 450000, created_at: "2026-11-27T10:00:00.000Z" }];

const database = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  const send = (data, status = 200) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(data));
  };
  assert.equal(request.headers.apikey, "synthetic-server-key");

  if (url.pathname === "/rest/v1/site_events" && request.method === "POST") {
    const raw = [];
    for await (const chunk of request) raw.push(chunk);
    const ev = JSON.parse(Buffer.concat(raw).toString());
    events.push({
      ...ev,
      created_at: ev.created_at || "2026-11-27T11:00:00.000Z",
    });
    return send([{ id: events.length }], 201);
  }
  if (url.pathname === "/rest/v1/site_events" && request.method === "GET") {
    return send(events);
  }
  if (url.pathname === "/rest/v1/orders" && request.method === "GET") {
    return send(orders);
  }
  return send({ message: "Unexpected query" }, 404);
});

(async () => {
  await new Promise((resolve) => database.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:43293";
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "43293"],
    {
      stdio: ["ignore", "ignore", "pipe"],
      windowsHide: true,
      env: {
        ...process.env,
        ADMIN_LOGIN: "synthetic-admin",
        ADMIN_PASSWORD: "synthetic-password-for-local-test",
        SUPABASE_URL: "http://127.0.0.1:" + database.address().port,
        SUPABASE_SECRET_KEY: "synthetic-server-key",
      },
    },
  );
  let logs = "";
  server.stderr.on("data", (d) => {
    logs += d.toString();
  });

  try {
    for (let i = 0; i < 30; i++) {
      try {
        await fetch(origin);
        break;
      } catch (e) {
        if (i === 29) throw e;
        await sleep(200);
      }
    }

    const post = (path, body, site = origin) =>
      fetch(origin + path, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: site },
        body: JSON.stringify(body),
      });

    // Security checks
    assert.equal(
      (await fetch(origin + "/api/admin/analytics?from=2026-11-27&to=2026-11-27")).status,
      401,
    );
    assert.equal(
      (
        await post(
          "/api/analytics/track",
          { eventType: "page_view", visitorId: "visitor_1234", path: "/" },
          "https://evil.invalid",
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await post("/api/analytics/track", {
          eventType: "page_view",
          visitorId: "visitor_1234",
          path: "/admin",
        })
      ).status,
      400,
    );

    // Automated browsers get a normal answer but are never stored
    const bot = await fetch(origin + "/api/analytics/track", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: origin,
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/159.0 Safari/537.36",
      },
      body: JSON.stringify({ eventType: "page_view", visitorId: "visitor_9999", path: "/" }),
    });
    assert.equal(bot.status, 200);
    assert.equal(events.length, 0);

    // Valid events
    assert.equal(
      (
        await post("/api/analytics/track", {
          eventType: "page_view",
          visitorId: "visitor_1111",
          sessionId: "session_1111",
          path: "/",
          source: "google",
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await post("/api/analytics/track", {
          eventType: "search",
          visitorId: "visitor_1111",
          sessionId: "session_1111",
          searchQuery: "Kreatin",
          resultsCount: 12,
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await post("/api/analytics/track", {
          eventType: "product_view",
          visitorId: "visitor_2222",
          sessionId: "session_2222",
          productId: "17",
          productTitle: "ON Creatine 300g",
          source: "https://evil.invalid/?q=<b>",
        })
      ).status,
      201,
    );

    // Login as admin and read analytics
    const login = await post("/api/admin/session", {
      login: "synthetic-admin",
      password: "synthetic-password-for-local-test",
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get("set-cookie").split(";")[0];

    const reportRes = await fetch(
      origin + "/api/admin/analytics?from=2026-11-27&to=2026-11-27",
      { headers: { Cookie: cookie } },
    );
    assert.equal(reportRes.status, 200);
    assert.equal(reportRes.headers.get("Cache-Control"), "no-store");
    const report = await reportRes.json();

    assert.equal(report.summary.uniqueVisitors, 2);
    assert.equal(report.summary.pageViews, 1);
    assert.equal(report.summary.totalSearches, 1);
    assert.equal(report.summary.uniqueSearchers, 1);
    assert.equal(report.summary.totalProductViews, 1);
    assert.equal(report.summary.uniqueProductViewers, 1);
    assert.equal(report.summary.ordersCount, 1);
    assert.equal(report.searches[0].query, "Kreatin");
    assert.equal(report.products[0].title, "ON Creatine 300g");
    assert.deepEqual(report.sources, [
      { source: "google", visitors: 1, productViewers: 0 },
    ]);
    assert.equal(report.visitorsWithoutSource, 1);
    assert.equal(events.at(-1).source, null);

    console.log("Passed: analytics tracking, privacy guards, and calendar aggregation.");
  } catch (e) {
    if (logs) console.error(logs);
    throw e;
  } finally {
    server.kill();
    database.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

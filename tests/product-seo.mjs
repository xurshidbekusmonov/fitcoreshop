import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer, request as httpRequest } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";

const id = "aad8f0de-4ead-44f5-85dc-7bdbd91b558f";
const dataUriId = "63e2ae7c-d848-4a8e-a875-154a36d04fa5";
const missingId = "00000000-0000-4000-8000-000000000000";
const canonical = `https://www.fitcoreshop.uz/product/${id}`;
const dataUriCanonical = `https://www.fitcoreshop.uz/product/${dataUriId}`;
const dataUriImageRoute = `https://www.fitcoreshop.uz/product/${dataUriId}/image`;
const tinyPngBase64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

const product = {
  id,
  title: "ON creatine 360g",
  brand: "Optimum Nutrition",
  category: "Kreatin",
  weight_volume: "360g",
  price: 372600,
  stock: 1,
  in_stock: true,
  image_url: "https://example.com/creatine.webp?w=800&h=800",
  billz_updated_at: "2026-12-01T10:00:00.000Z",
};

const dataUriProduct = {
  id: dataUriId,
  title: "ON GOLD STANDART 2.02KG",
  brand: "Optimum Nutrition",
  category: "Proteinlar",
  weight_volume: "2.02kg",
  price: 1120000,
  stock: 1,
  in_stock: true,
  image_url: `data:image/png;base64,${tinyPngBase64}`,
  billz_updated_at: "2026-12-02T10:00:00.000Z",
};

const allProducts = [product, dataUriProduct];

const database = createServer((request, response) => {
  const url = new URL(request.url, "http://localhost");
  const idFilter = url.searchParams.get("id");
  const rows = idFilter
    ? allProducts.filter((entry) => `eq.${entry.id}` === idFilter)
    : allProducts;
  const single = request.headers.accept?.includes("vnd.pgrst.object");
  response.writeHead(single && !rows.length ? 406 : 200, { "Content-Type": "application/json" });
  response.end(JSON.stringify(single ? rows[0] ?? { code: "PGRST116" } : rows));
});
await new Promise((resolve) => database.listen(0, "127.0.0.1", resolve));

const port = 43294;
const origin = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-H", "127.0.0.1", "-p", String(port)], {
  env: {
    ...process.env,
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${database.address().port}`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
  },
  stdio: ["ignore", "ignore", "inherit"],
  windowsHide: true,
});

function readWithHost(path, host) {
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      { hostname: "127.0.0.1", port, path, method: "GET", headers: { host, "user-agent": "Googlebot" } },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () =>
          resolve({
            status: res.statusCode,
            headers: res.headers,
            text: Buffer.concat(chunks).toString("utf8"),
          }),
        );
      },
    );
    req.on("error", reject);
    req.end();
  });
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 100 && !ready; attempt++) {
    ready = await fetch(`${origin}/robots.txt`, { signal: AbortSignal.timeout(1500) })
      .then(() => true, () => false);
    if (!ready) await sleep(200);
  }
  assert.ok(ready, "Next.js did not start");
  const read = (path) => fetch(origin + path, { headers: { "user-agent": "Googlebot" } });

  // Homepage SSR, canonical, OG/Twitter, JSON-LD, and SSR product links
  const homeResponse = await read("/");
  assert.equal(homeResponse.status, 200);
  const homeHtml = await homeResponse.text();
  assert.match(homeHtml, /<link rel="canonical" href="https:\/\/www\.fitcoreshop\.uz\/?"/);
  assert.match(homeHtml, /property="og:title"/);
  assert.match(homeHtml, /property="og:image" content="https:\/\/www\.fitcoreshop\.uz\/fitcore-training-banner\.webp"/);
  assert.match(homeHtml, /name="twitter:card" content="summary_large_image"/);
  assert.ok(homeHtml.includes(`href="/product/${id}"`), "SSR homepage missing product link");
  assert.ok(homeHtml.includes('href="/katalog"'), "SSR homepage missing /katalog link");
  assert.ok(homeHtml.includes('href="/katalog/proteinlar"'), "SSR homepage missing /katalog/proteinlar link");
  assert.ok(homeHtml.includes('href="/katalog/kreatin"'), "SSR homepage missing /katalog/kreatin link");
  assert.ok(homeHtml.includes('href="/katalog/vitaminlar"'), "SSR homepage missing /katalog/vitaminlar link");
  assert.ok(homeHtml.includes('href="/katalog/geynerlar"'), "SSR homepage missing /katalog/geynerlar link");
  assert.ok(homeHtml.includes('href="/brend"'), "SSR homepage missing /brend link");
  assert.ok(homeHtml.includes('href="/brend/optimum-nutrition"'), "SSR homepage missing /brend/optimum-nutrition link");
  assert.ok(!homeHtml.includes(tinyPngBase64), "Homepage must not inline base64 product images");
  assert.ok(homeHtml.includes(`/product/${dataUriId}/image?v=`), "Homepage missing image endpoint URL");
  const homeJson = homeHtml.match(/<script type="application\/ld\+json">([^<]*)<\/script>/);
  assert.ok(homeJson, "Homepage structured data missing");
  const homeSchema = JSON.parse(homeJson[1]);
  assert.ok(Array.isArray(homeSchema["@graph"]), "Homepage @graph missing");
  assert.ok(homeSchema["@graph"].some((node) => node["@type"] === "Store"));
  assert.ok(homeSchema["@graph"].some((node) => node["@type"] === "WebSite"));

  // Product detail page with direct HTTPS image
  const response = await read(`/product/${id}`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Optimum Nutrition Creatine 360 g.*FitCoreShop<\/title>/);
  assert.ok(html.includes(`rel="canonical" href="${canonical}"`));
  assert.match(html, /property="og:title" content="Optimum Nutrition Creatine 360 g.*FitCoreShop"/);
  assert.match(html, /property="og:image" content="https:\/\/example\.com\/creatine\.webp\?w=800(&amp;|&)h=800"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /<h1[^>]*>Optimum Nutrition Creatine 360 g<\/h1>/);
  assert.match(html, /alt="Optimum Nutrition Creatine 360 g"/);
  const json = html.match(/<script type="application\/ld\+json">([^<]*)<\/script>/);
  assert.ok(json, "Product structured data missing");
  const schema = JSON.parse(json[1]);
  assert.equal(schema["@type"], "Product");
  assert.equal(schema.offers.price, 372600);
  assert.equal(schema.offers.priceCurrency, "UZS");
  assert.equal(schema.offers.availability, "https://schema.org/InStock");

  // Product detail page with base64 data URI -> HTTPS image route in JSON-LD, OG/Twitter, and /image endpoint
  const dataUriResponse = await read(`/product/${dataUriId}`);
  assert.equal(dataUriResponse.status, 200);
  const dataUriHtml = await dataUriResponse.text();
  assert.ok(dataUriHtml.includes(`rel="canonical" href="${dataUriCanonical}"`));
  assert.ok(dataUriHtml.includes(`property="og:image" content="${dataUriImageRoute}"`));
  const dataUriJson = dataUriHtml.match(/<script type="application\/ld\+json">([^<]*)<\/script>/);
  assert.ok(dataUriJson, "Data URI product structured data missing");
  const dataUriSchema = JSON.parse(dataUriJson[1]);
  assert.equal(dataUriSchema.image, dataUriImageRoute);

  const imageEndpointResponse = await read(`/product/${dataUriId}/image`);
  assert.equal(imageEndpointResponse.status, 200);
  assert.equal(imageEndpointResponse.headers.get("content-type"), "image/png");
  const imageBytes = Buffer.from(await imageEndpointResponse.arrayBuffer());
  assert.deepEqual(imageBytes, Buffer.from(tinyPngBase64, "base64"));

  // Admin noindex check (both /admin and admin.fitcoreshop.uz rewrite)
  const adminResponse = await read("/admin");
  assert.equal(adminResponse.status, 200);
  assert.match(await adminResponse.text(), /<meta name="robots" content="noindex, nofollow"/);
  const adminHostResponse = await readWithHost("/", "admin.fitcoreshop.uz");
  assert.equal(adminHostResponse.status, 200);
  assert.equal(adminHostResponse.headers["x-robots-tag"], "noindex, nofollow");
  assert.match(adminHostResponse.text, /<meta name="robots" content="noindex, nofollow"/);

  // Category and brand SEO archive pages
  const catalogRes = await read("/katalog");
  assert.equal(catalogRes.status, 200);
  const catalogHtml = await catalogRes.text();
  assert.ok(catalogHtml.includes('rel="canonical" href="https://www.fitcoreshop.uz/katalog"'));
  assert.match(catalogHtml, /<h1[^>]*>Sport ozuqalari katalogi<\/h1>/);
  assert.ok(catalogHtml.includes(`href="/product/${id}"`));
  assert.ok(catalogHtml.includes(`href="/product/${dataUriId}"`));

  const creatineRes = await read("/katalog/kreatin");
  assert.equal(creatineRes.status, 200);
  const creatineHtml = await creatineRes.text();
  assert.match(creatineHtml, /<title>Kreatin.*FitCoreShop<\/title>/);
  assert.ok(creatineHtml.includes('rel="canonical" href="https://www.fitcoreshop.uz/katalog/kreatin"'));
  assert.match(creatineHtml, /<h1[^>]*>Kreatin<\/h1>/);
  assert.ok(creatineHtml.includes(`href="/product/${id}"`), "Category page missing matching product link");
  assert.ok(!creatineHtml.includes(`href="/product/${dataUriId}"`), "Category page leaked product from another category");
  const creatineJson = creatineHtml.match(/<script type="application\/ld\+json">([^<]*)<\/script>/);
  assert.ok(creatineJson, "Category structured data missing");
  const creatineSchema = JSON.parse(creatineJson[1]);
  assert.ok(creatineSchema["@graph"].some((node) => node["@type"] === "CollectionPage"));
  assert.ok(creatineSchema["@graph"].some((node) => node["@type"] === "BreadcrumbList"));

  const brandsRes = await read("/brend");
  assert.equal(brandsRes.status, 200);
  const brandsHtml = await brandsRes.text();
  assert.ok(brandsHtml.includes('rel="canonical" href="https://www.fitcoreshop.uz/brend"'));
  assert.ok(brandsHtml.includes('href="/brend/optimum-nutrition"'));

  const onBrandRes = await read("/brend/optimum-nutrition");
  assert.equal(onBrandRes.status, 200);
  const onBrandHtml = await onBrandRes.text();
  assert.match(onBrandHtml, /<title>Optimum Nutrition.*FitCoreShop<\/title>/);
  assert.ok(onBrandHtml.includes('rel="canonical" href="https://www.fitcoreshop.uz/brend/optimum-nutrition"'));
  assert.match(onBrandHtml, /<h1[^>]*>Optimum Nutrition mahsulotlari<\/h1>/);
  assert.ok(onBrandHtml.includes(`href="/product/${id}"`));
  assert.ok(onBrandHtml.includes(`href="/product/${dataUriId}"`));
  const brandJson = onBrandHtml.match(/<script type="application\/ld\+json">([^<]*)<\/script>/);
  assert.ok(brandJson, "Brand structured data missing");
  const brandSchema = JSON.parse(brandJson[1]);
  assert.ok(brandSchema["@graph"].some((node) => node["@type"] === "CollectionPage"));
  assert.ok(brandSchema["@graph"].some((node) => node["@type"] === "BreadcrumbList"));

  // Russian pages: server-rendered Russian text, own canonical, hreflang pair, and links that stay in /ru
  for (const [path, heading] of [
    ["/ru/katalog/kreatin", "Креатин в Ташкенте"],
    ["/ru/katalog", "Каталог спортивного питания"],
    ["/ru/brend/optimum-nutrition", "Optimum Nutrition в Ташкенте"],
    [`/ru/product/${id}`, "Optimum Nutrition Creatine 360 g"],
  ]) {
    const res = await read(path);
    assert.equal(res.status, 200, path);
    const ruHtml = await res.text();
    const uzPath = path.slice(3);
    assert.ok(ruHtml.includes(`rel="canonical" href="https://www.fitcoreshop.uz${path}"`), `${path} canonical`);
    assert.match(ruHtml, new RegExp(`hrefLang="uz" href="https://www\\.fitcoreshop\\.uz${uzPath}"`, "i"));
    assert.match(ruHtml, new RegExp(`<h1[^>]*>${heading}</h1>`));
    assert.match(ruHtml, /<title>[^<]*[а-яё]{4}[^<]*FitCoreShop<\/title>/i);
    assert.ok(ruHtml.includes('href="/ru/katalog"'), `${path} links leave /ru`);
  }
  const ruHome = await (await read("/ru")).text();
  assert.match(ruHome, /<title>Спортивное питание в Ташкенте/);
  assert.ok(ruHome.includes(`href="/ru/product/${id}"`));
  assert.match(html, /hrefLang="ru" href="https:\/\/www\.fitcoreshop\.uz\/ru\/product\//i);
  assert.equal((await read("/ru/katalog/mavjud-emas")).status, 404);

  // Sitemap, robots, and 404
  const sitemap = await read("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  const sitemapXml = await sitemap.text();
  assert.ok(sitemapXml.includes("<loc>https://www.fitcoreshop.uz/katalog</loc>"));
  assert.ok(sitemapXml.includes("<loc>https://www.fitcoreshop.uz/katalog/kreatin</loc>"));
  assert.ok(sitemapXml.includes("<loc>https://www.fitcoreshop.uz/katalog/proteinlar</loc>"));
  assert.ok(sitemapXml.includes("<loc>https://www.fitcoreshop.uz/brend</loc>"));
  assert.ok(sitemapXml.includes("<loc>https://www.fitcoreshop.uz/brend/optimum-nutrition</loc>"));
  assert.ok(sitemapXml.includes(`<loc>${canonical}</loc>`));
  assert.ok(sitemapXml.includes(`<loc>${dataUriCanonical}</loc>`));
  assert.ok(sitemapXml.includes(`<image:loc>${dataUriImageRoute}</image:loc>`));
  assert.ok(sitemapXml.includes("<lastmod>2026-12-01T10:00:00.000Z</lastmod>"));
  assert.ok(sitemapXml.includes("<image:loc>https://example.com/creatine.webp?w=800&amp;h=800</image:loc>"));

  assert.ok(sitemapXml.includes("<loc>https://www.fitcoreshop.uz/ru/katalog/kreatin</loc>"));
  assert.ok(sitemapXml.includes('hreflang="ru" href="https://www.fitcoreshop.uz/ru/katalog/kreatin"'));

  const robots = await read("/robots.txt");
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /Sitemap: https:\/\/www\.fitcoreshop\.uz\/sitemap\.xml/);
  assert.equal((await read(`/product/${missingId}`)).status, 404);
  assert.equal((await read(`/product/${missingId}/image`)).status, 404);
  assert.equal((await read("/katalog/mavjud-emas")).status, 404);
  assert.equal((await read("/brend/mavjud-emas")).status, 404);
  console.log("Product SEO, image endpoint, homepage SSR, social cards, admin noindex, sitemap, robots and missing URL checks passed.");
} finally {
  server.kill();
  database.closeAllConnections();
  database.close();
}

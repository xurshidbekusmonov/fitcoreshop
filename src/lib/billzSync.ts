import "server-only";
import { getStoreDatabase } from "@/lib/storeDatabase";
import {
  extractBillzPrice,
  extractBillzStock,
  fetchBillzProducts,
  isClothingBillzProduct,
  type BillzProduct,
} from "@/lib/billz";
import { buildEnrichedProduct } from "@/lib/productClassifier";
import { hasProductImage } from "@/lib/productGoals";

type DbProductRow = {
  id: string;
  title: string;
  brand: string | null;
  category: string | null;
  image_url: string | null;
  price: number;
  old_price: number | null;
  billz_id: string | null;
  sku: string | null;
  barcode: string | null;
  stock: number | null;
  in_stock: boolean | null;
};

function normalizeKey(value: string | null | undefined) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, " ")
    .trim();
}

function toBillzUtcCursor(date: Date) {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function parseBillzCursor(cursor: string | null | undefined): Date | null {
  if (!cursor) return null;
  const iso = cursor.includes("T") ? cursor : cursor.replace(" ", "T") + "Z";
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function billzTimestampToIso(value: string | undefined): string | null {
  if (!value) return null;
  const iso = value.includes("T") ? value : value.replace(" ", "T") + "Z";
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

export type BillzSyncResult = {
  ok: boolean;
  skipped?: boolean;
  mode: "full" | "incremental";
  fetched: number;
  skippedClothing: number;
  updated: number;
  inserted: number;
  syncedAt: string;
  error?: string;
};

let activeSyncPromise: Promise<BillzSyncResult> | null = null;

async function runSync(options: {
  full?: boolean;
  maxAgeSeconds?: number;
}): Promise<BillzSyncResult> {
  const database = getStoreDatabase();
  if (!database) {
    return {
      ok: false,
      mode: options.full ? "full" : "incremental",
      fetched: 0,
      skippedClothing: 0,
      updated: 0,
      inserted: 0,
      syncedAt: new Date().toISOString(),
      error: "SUPABASE_SECRET_KEY sozlanmagan",
    };
  }

  const { data: state } = await database
    .from("billz_sync_state")
    .select("*")
    .eq("id", "products")
    .maybeSingle();

  if (options.maxAgeSeconds && state?.last_synced_at) {
    const ageMs = Date.now() - new Date(state.last_synced_at).getTime();
    if (ageMs >= 0 && ageMs < options.maxAgeSeconds * 1000) {
      return {
        ok: true,
        skipped: true,
        mode: "incremental",
        fetched: 0,
        skippedClothing: 0,
        updated: 0,
        inserted: 0,
        syncedAt: state.last_synced_at,
      };
    }
  }

  const mode: "full" | "incremental" =
    options.full || !state?.last_updated_cursor ? "full" : "incremental";

  let lastUpdatedDate: string | undefined;
  if (mode === "incremental") {
    const cursorDate = parseBillzCursor(state?.last_updated_cursor);
    if (cursorDate) {
      lastUpdatedDate = toBillzUtcCursor(
        new Date(cursorDate.getTime() - 2 * 60 * 1000),
      );
    }
  }

  const syncStartedAt = new Date();
  let billzProducts: BillzProduct[];
  try {
    billzProducts = await fetchBillzProducts(
      lastUpdatedDate ? { lastUpdatedDate } : undefined,
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "BILLZ dan olishda xatolik";
    await database.from("billz_sync_state").upsert({
      id: "products",
      last_synced_at: syncStartedAt.toISOString(),
      last_status: "error",
      last_message: message,
    });
    return {
      ok: false,
      mode,
      fetched: 0,
      skippedClothing: 0,
      updated: 0,
      inserted: 0,
      syncedAt: syncStartedAt.toISOString(),
      error: message,
    };
  }

  const { data: existingRows, error: loadErr } = await database
    .from("products")
    .select(
      "id, title, brand, category, image_url, price, old_price, billz_id, sku, barcode, stock, in_stock",
    );

  if (loadErr || !existingRows) {
    return {
      ok: false,
      mode,
      fetched: billzProducts.length,
      skippedClothing: 0,
      updated: 0,
      inserted: 0,
      syncedAt: syncStartedAt.toISOString(),
      error: loadErr?.message || "Supabase products o‘qilmadi",
    };
  }

  const byBillzId = new Map<string, DbProductRow>();
  const bySku = new Map<string, DbProductRow>();
  const byBarcode = new Map<string, DbProductRow>();
  const byTitle = new Map<string, DbProductRow>();

  for (const row of existingRows as DbProductRow[]) {
    if (row.billz_id) byBillzId.set(row.billz_id, row);
    if (row.sku) bySku.set(row.sku, row);
    if (row.barcode) byBarcode.set(row.barcode, row);
    const key = normalizeKey(row.title);
    if (key && !byTitle.has(key)) byTitle.set(key, row);
  }

  let skippedClothing = 0;
  let updated = 0;
  let inserted = 0;

  for (const bp of billzProducts) {
    if (isClothingBillzProduct(bp)) {
      skippedClothing++;
      continue;
    }

    const stock = extractBillzStock(bp);
    const inStock = stock > 0;
    const { price, old_price } = extractBillzPrice(bp);
    const billzUpdatedIso = billzTimestampToIso(bp.updated_at);
    const imageUrl = bp.main_image_url_full || bp.main_image_url || "";

    const existing =
      byBillzId.get(bp.id) ||
      (bp.sku ? bySku.get(bp.sku) : undefined) ||
      (bp.barcode ? byBarcode.get(bp.barcode) : undefined) ||
      byTitle.get(normalizeKey(bp.name));

    if (existing) {
      const updatePatch: Record<string, string | number | boolean | null> = {
        billz_id: bp.id,
        sku: bp.sku || existing.sku || null,
        barcode: bp.barcode || existing.barcode || null,
        stock,
        in_stock: inStock,
        billz_updated_at: billzUpdatedIso,
      };
      if (price !== null && price > 0) {
        updatePatch.price = price;
        updatePatch.old_price = old_price;
      }
      if (!hasProductImage(existing.image_url) && imageUrl) {
        updatePatch.image_url = imageUrl;
      }

      const changed =
        existing.billz_id !== bp.id ||
        existing.stock !== stock ||
        Boolean(existing.in_stock) !== inStock ||
        (price !== null && Number(existing.price) !== price) ||
        (old_price !== null && Number(existing.old_price) !== old_price);

      if (changed || !existing.billz_id) {
        const { error: updErr } = await database
          .from("products")
          .update(updatePatch)
          .eq("id", existing.id);
        if (!updErr) updated++;
      }
      byBillzId.set(bp.id, { ...existing, ...updatePatch } as DbProductRow);
    } else {
      if (price === null || price <= 0) continue;
      const enriched = buildEnrichedProduct({
        title: bp.name.trim(),
        rawBrand: bp.brand_name,
        rawCategory: (bp.categories || []).map((c) => c.name).join(" "),
      });
      const newProduct = {
        title: bp.name.trim(),
        brand: enriched.brand,
        category: enriched.category,
        subcategory: enriched.subcategory,
        goal: enriched.goal,
        price,
        old_price,
        flavor: enriched.flavor,
        weight_volume: enriched.weight_volume,
        description: enriched.description,
        description_ru: enriched.description_ru,
        image_url: imageUrl || "/product-placeholder.svg",
        stock,
        in_stock: inStock,
        billz_id: bp.id,
        sku: bp.sku || null,
        barcode: bp.barcode || null,
        billz_updated_at: billzUpdatedIso,
        needs_enrichment: true,
      };
      const { data: created, error: insErr } = await database
        .from("products")
        .insert(newProduct)
        .select(
          "id, title, brand, category, image_url, price, old_price, billz_id, sku, barcode, stock, in_stock",
        )
        .maybeSingle();
      if (!insErr && created) {
        inserted++;
        byBillzId.set(bp.id, created as DbProductRow);
      }
    }
  }

  const cursorStr = toBillzUtcCursor(syncStartedAt);
  await database.from("billz_sync_state").upsert({
    id: "products",
    last_updated_cursor: cursorStr,
    last_synced_at: syncStartedAt.toISOString(),
    last_status: "ok",
    last_message: `Tortildi: ${billzProducts.length}, yangilandi: ${updated}, yangi: ${inserted}, kiyim tashlandi: ${skippedClothing}`,
    synced_count: billzProducts.length,
  });

  return {
    ok: true,
    mode,
    fetched: billzProducts.length,
    skippedClothing,
    updated,
    inserted,
    syncedAt: syncStartedAt.toISOString(),
  };
}

export function syncBillzCatalog(options: {
  full?: boolean;
  maxAgeSeconds?: number;
} = {}): Promise<BillzSyncResult> {
  if (activeSyncPromise) return activeSyncPromise;
  activeSyncPromise = runSync(options).finally(() => {
    activeSyncPromise = null;
  });
  return activeSyncPromise;
}

export function ensureFreshBillzSync(maxAgeSeconds = 60) {
  return syncBillzCatalog({ full: false, maxAgeSeconds });
}

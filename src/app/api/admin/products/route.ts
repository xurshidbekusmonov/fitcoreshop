import type { NextRequest } from "next/server";
import { adminJson, requireAdminDatabase } from "@/lib/adminDatabase";
import { expireStoreProducts } from "@/lib/storeCatalogServer";
import { isRecord, readStoreId } from "@/lib/storeInput";

const shortTextFields = [
  "title",
  "brand",
  "category",
  "subcategory",
  "flavor",
  "weight_volume",
  "badge",
  "image_url",
  "goal",
] as const;

const longTextFields = ["description", "description_ru"] as const;

const optionalColumnFields = new Set([
  "goal",
  "subcategory",
  "description",
  "description_ru",
]);

function readProduct(value: unknown) {
  if (!isRecord(value) || typeof value.title !== "string" || !value.title.trim()) {
    return null;
  }
  const { price, old_price: oldPrice } = value;
  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price <= 0 ||
    (oldPrice !== null &&
      oldPrice !== undefined &&
      (typeof oldPrice !== "number" ||
        !Number.isFinite(oldPrice) ||
        oldPrice <= 0))
  ) {
    return null;
  }

  const product: Record<string, string | number | boolean | null> = {
    price,
    old_price: oldPrice ?? null,
  };

  for (const field of shortTextFields) {
    const text = value[field];
    if (text === undefined && optionalColumnFields.has(field)) continue;
    if (
      text === null &&
      (optionalColumnFields.has(field) || field === "badge")
    ) {
      product[field] = null;
    } else if (
      typeof text === "string" &&
      text.length <= (field === "image_url" ? 4096 : 255)
    ) {
      product[field] = text.trim();
    } else {
      return null;
    }
  }

  for (const field of longTextFields) {
    const text = value[field];
    if (text === undefined) continue;
    if (text === null) {
      product[field] = null;
    } else if (typeof text === "string" && text.length <= 6000) {
      product[field] = text.trim() || null;
    } else {
      return null;
    }
  }

  if (value.stock !== undefined) {
    if (value.stock === null || value.stock === "") {
      product.stock = null;
    } else if (
      typeof value.stock === "number" &&
      Number.isSafeInteger(value.stock) &&
      value.stock >= 0
    ) {
      product.stock = value.stock;
      product.in_stock = value.stock > 0;
    } else {
      return null;
    }
  }

  if (typeof value.needs_enrichment === "boolean") {
    product.needs_enrichment = value.needs_enrichment;
  }

  return product;
}

export async function GET(request: NextRequest) {
  const access = requireAdminDatabase(request);
  if (access.error) return access.error;

  const [products, goal, extended, syncState] = await Promise.all([
    access.database
      .from("products")
      .select("*")
      .order("id", { ascending: false }),
    access.database.from("products").select("goal").limit(1),
    access.database
      .from("products")
      .select("subcategory, description, description_ru, stock")
      .limit(1),
    access.database
      .from("billz_sync_state")
      .select("last_synced_at, last_status, last_message, synced_count")
      .eq("id", "products")
      .maybeSingle(),
  ]);
  if (products.error) {
    console.error("Admin product read failed", products.error.code);
    return adminJson({ error: "Mahsulotlarni yuklab bo‘lmadi." }, 500);
  }
  return adminJson({
    products: products.data,
    goalColumnAvailable: !goal.error,
    extendedColumnsAvailable: !extended.error,
    syncState: syncState.data || null,
  });
}

export async function POST(request: NextRequest) {
  const access = requireAdminDatabase(request);
  if (access.error) return access.error;

  const body: unknown = await request.json().catch(() => null);
  const product = isRecord(body) ? readProduct(body.product) : null;
  if (!product || !isRecord(body)) {
    return adminJson({ error: "Mahsulot ma’lumotlarini tekshiring." }, 400);
  }

  const id = readStoreId(body.id);
  if (body.id !== null && body.id !== undefined && !id) {
    return adminJson({ error: "Mahsulot raqami noto‘g‘ri." }, 400);
  }

  const products = access.database.from("products");
  const { data, error } = await (id
    ? products.update(product).eq("id", id)
    : products.insert(product)
  )
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Admin product save failed", error.code);
    return adminJson({ error: "Mahsulotni saqlab bo‘lmadi." }, 500);
  }
  if (!data) return adminJson({ error: "Mahsulot topilmadi." }, 404);
  expireStoreProducts();
  return adminJson({ success: true });
}

export async function DELETE(request: NextRequest) {
  const access = requireAdminDatabase(request);
  if (access.error) return access.error;

  const id = readStoreId(request.nextUrl.searchParams.get("id"));
  if (!id) {
    return adminJson({ error: "Mahsulot raqami noto‘g‘ri." }, 400);
  }

  const { error } = await access.database
    .from("products")
    .delete()
    .eq("id", id);
  if (error) {
    console.error("Admin product delete failed", error.code);
    return adminJson({ error: "Mahsulotni o‘chirib bo‘lmadi." }, 500);
  }
  expireStoreProducts();
  return adminJson({ success: true });
}

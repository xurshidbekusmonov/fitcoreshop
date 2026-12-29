import { after, NextRequest, NextResponse } from "next/server";
import { getStoreDatabase } from "@/lib/storeDatabase";
import { isRecord, readStoreId, uuidPattern } from "@/lib/storeInput";
import { isSameOrigin } from "@/lib/sameOrigin";
import { expireStoreProducts } from "@/lib/storeCatalogServer";
import { createBillzOrderReservation } from "@/lib/billz";
import {
  calculateOrderPricing,
  isPaymentMethod,
  paymentMethodLabel,
  type PaymentMethod,
} from "@/lib/checkoutPricing";

function readOrder(body: unknown) {
  if (!isRecord(body)) return null;
  const { name, phone, address, requestId, expectedTotal, paymentMethod, items } =
    body;

  const resolvedPaymentMethod: PaymentMethod =
    paymentMethod === undefined
      ? "cash"
      : isPaymentMethod(paymentMethod)
        ? paymentMethod
        : (null as never);

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 120 ||
    typeof phone !== "string" ||
    !/^\+?[\d ()-]{9,30}$/.test(phone.trim()) ||
    !/^\d{9,15}$/.test(phone.replace(/\D/g, "")) ||
    typeof address !== "string" ||
    address.length > 500 ||
    typeof requestId !== "string" ||
    !uuidPattern.test(requestId) ||
    typeof expectedTotal !== "number" ||
    !Number.isFinite(expectedTotal) ||
    expectedTotal < 0 ||
    !resolvedPaymentMethod ||
    !Array.isArray(items) ||
    items.length === 0 ||
    items.length > 100
  ) {
    return null;
  }

  const quantities = new Map<string, number>();
  for (const item of items) {
    if (!isRecord(item)) return null;
    const id = readStoreId(item.id);
    const { quantity } = item;
    if (
      !id ||
      quantities.has(id) ||
      typeof quantity !== "number" ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      return null;
    }
    quantities.set(id, quantity);
  }

  return {
    name: name.trim(),
    phone: phone.trim(),
    address: address.trim(),
    requestId,
    expectedTotal,
    paymentMethod: resolvedPaymentMethod,
    quantities,
  };
}

async function notifyTelegram(orderId: string, message: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    console.error("Telegram notification is not configured", orderId);
    return;
  }

  try {
    const response = await fetch(
      "https://api.telegram.org/bot" + botToken + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: message }),
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!response.ok) {
      console.error("Telegram notification rejected", orderId, response.status);
    }
  } catch {
    console.error("Telegram notification request failed", orderId);
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Ruxsat berilmadi." }, { status: 403 });
  }

  const body: unknown = await request.json().catch(() => null);
  const order = readOrder(body);
  if (!order) {
    return NextResponse.json(
      { error: "Buyurtma ma’lumotlari noto‘g‘ri." },
      { status: 400 },
    );
  }

  const database = getStoreDatabase();
  if (!database) {
    return NextResponse.json(
      { error: "Buyurtma xizmati sozlanmagan." },
      { status: 503 },
    );
  }

  const previous = await database
    .from("orders")
    .select("id")
    .eq("request_id", order.requestId)
    .maybeSingle();
  if (previous.error) {
    console.error("Order request lookup failed", previous.error.code);
    return NextResponse.json(
      { error: "Buyurtmani saqlab bo‘lmadi." },
      { status: 500 },
    );
  }
  if (previous.data) {
    return NextResponse.json({
      success: true,
      orderId: String(previous.data.id),
    });
  }

  const ids = [...order.quantities.keys()];
  const { data: products, error: productError } = await database
    .from("products")
    .select("*")
    .in("id", ids);
  if (productError) {
    console.error("Order product lookup failed", productError.code);
    return NextResponse.json(
      { error: "Mahsulot narxini tekshirib bo‘lmadi." },
      { status: 500 },
    );
  }

  const productsById = new Map(
    products.map((product) => [String(product.id), product]),
  );
  const items = [];
  const billzItems: { billzId: string; quantity: number }[] = [];
  const stockUpdates: { id: string; nextStock: number }[] = [];
  let subtotalAmount = 0;

  for (const [id, quantity] of order.quantities) {
    const product = productsById.get(id);
    const price = Number(product?.price);
    if (
      !product ||
      typeof product.title !== "string" ||
      product.stock === 0 ||
      product.in_stock === false ||
      (typeof product.stock === "number" && quantity > product.stock) ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return NextResponse.json(
        { code: "PRODUCT_UNAVAILABLE" },
        { status: 409 },
      );
    }

    subtotalAmount += price * quantity;
    items.push({
      id: product.id,
      title: product.title,
      price,
      quantity,
      flavor: product.flavor,
    });
    if (typeof product.stock === "number") {
      stockUpdates.push({
        id: String(product.id),
        nextStock: Math.max(0, product.stock - quantity),
      });
    }
    if (typeof product.billz_id === "string" && product.billz_id) {
      billzItems.push({ billzId: product.billz_id, quantity });
    }
  }

  const pricing = calculateOrderPricing(subtotalAmount, order.paymentMethod);

  if (
    !Number.isFinite(pricing.totalAmount) ||
    Math.abs(pricing.totalAmount - order.expectedTotal) > 0.005
  ) {
    return NextResponse.json({ code: "PRICE_CHANGED" }, { status: 409 });
  }

  const createdAt = new Date();
  const { data: saved, error: saveError } = await database
    .from("orders")
    .upsert(
      {
        request_id: order.requestId,
        customer_name: order.name,
        customer_phone: order.phone,
        shipping_address: order.address,
        payment_method: order.paymentMethod,
        subtotal_amount: pricing.subtotalAmount,
        discount_amount: pricing.discountAmount,
        items,
        total_amount: pricing.totalAmount,
        created_at: createdAt.toISOString(),
      },
      { onConflict: "request_id", ignoreDuplicates: true },
    )
    .select("id")
    .maybeSingle();

  if (saveError) {
    console.error("Order save failed", saveError.code);
    return NextResponse.json(
      { error: "Buyurtmani saqlab bo‘lmadi." },
      { status: 500 },
    );
  }
  if (!saved) return NextResponse.json({ success: true });

  // Immediately reduce local website stock so other shoppers see updated inventory right away
  for (const upd of stockUpdates) {
    await database
      .from("products")
      .update({ stock: upd.nextStock, in_stock: upd.nextStock > 0 })
      .eq("id", upd.id);
  }
  if (stockUpdates.length > 0) expireStoreProducts();

  const orderId = String(saved.id);
  const amount = pricing.totalAmount.toLocaleString("uz-UZ");
  const itemSummary = items
    .map(
      ({ title, quantity, price }) =>
        `${title} · ${quantity} × ${price.toLocaleString("uz-UZ")} so‘m`,
    )
    .join("\n");

  after(async () => {
    let billzLine = "";
    if (billzItems.length > 0 && process.env.BILLZ_SECRET_TOKEN) {
      const billzResult = await createBillzOrderReservation(billzItems);
      billzLine = billzResult.ok
        ? `BILLZ rezerv: yaratildi (${billzResult.orderId || "OK"})`
        : `BILLZ rezerv xatosi: ${billzResult.error || "noma’lum"}`;
    }

    const message = [
      `Yangi FitCoreShop buyurtmasi #${orderId}`,
      `Mijoz: ${order.name}`,
      `Telefon: ${order.phone}`,
      `Manzil: ${order.address || "Ko‘rsatilmagan"}`,
      `To‘lov usuli: ${paymentMethodLabel(order.paymentMethod, "uz")}`,
      ...(pricing.discountAmount > 0
        ? [
            `Chegirma (−2%): −${pricing.discountAmount.toLocaleString("uz-UZ")} so‘m`,
          ]
        : []),
      `Yetkazish: ${pricing.freeDeliveryUnlocked ? "Bepul (500 000+ so‘m)" : "Kelishiladi"}`,
      `Jami: ${amount} so‘m`,
      `Vaqt: ${createdAt.toLocaleString("uz-UZ", { timeZone: "Asia/Tashkent" })}`,
      ...(billzLine ? [billzLine] : []),
      "",
      itemSummary.length <= 2500
        ? itemSummary
        : `${itemSummary.slice(0, 2400)}\nTo‘liq ro‘yxat admin panelda.`,
    ].join("\n");

    await notifyTelegram(orderId, message);
  });

  return NextResponse.json({ success: true, orderId }, { status: 201 });
}

export type PaymentMethod = "payme" | "click" | "card" | "cash";

export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  "payme",
  "click",
  "card",
  "cash",
] as const;

export const FREE_DELIVERY_THRESHOLD = 500_000;
export const ONLINE_PAYMENT_DISCOUNT_RATE = 0.02;

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return (
    typeof value === "string" &&
    (PAYMENT_METHODS as readonly string[]).includes(value)
  );
}

export function isOnlinePaymentMethod(method: PaymentMethod): boolean {
  return method === "payme" || method === "click" || method === "card";
}

export function paymentMethodLabel(method: PaymentMethod, lang: "uz" | "ru" = "uz"): string {
  const labels: Record<PaymentMethod, { uz: string; ru: string }> = {
    payme: { uz: "Payme", ru: "Payme" },
    click: { uz: "Click", ru: "Click" },
    card: { uz: "Karta (Uzcard / Humo)", ru: "Карта (Uzcard / Humo)" },
    cash: { uz: "Naqd pul", ru: "Наличные" },
  };
  return labels[method][lang];
}

/** Computes consistent subtotal, 2% online discount, total, and free-delivery progress. */
export function calculateOrderPricing(
  subtotalAmount: number,
  paymentMethod: PaymentMethod,
) {
  const safeSubtotal = Math.max(0, Math.round(subtotalAmount * 100) / 100);
  const discountAmount = isOnlinePaymentMethod(paymentMethod)
    ? Math.round(safeSubtotal * ONLINE_PAYMENT_DISCOUNT_RATE)
    : 0;
  const totalAmount = Math.max(
    0,
    Math.round((safeSubtotal - discountAmount) * 100) / 100,
  );
  const freeDeliveryUnlocked = safeSubtotal >= FREE_DELIVERY_THRESHOLD;
  const remainingForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - safeSubtotal,
  );
  const freeDeliveryPercent = Math.min(
    100,
    Math.round((safeSubtotal / FREE_DELIVERY_THRESHOLD) * 100),
  );

  return {
    subtotalAmount: safeSubtotal,
    discountAmount,
    totalAmount,
    freeDeliveryUnlocked,
    remainingForFreeDelivery,
    freeDeliveryPercent,
  };
}

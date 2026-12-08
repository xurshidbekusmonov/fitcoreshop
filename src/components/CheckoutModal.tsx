"use client";

import React, { useEffect, useId, useState, useRef } from "react";
import dynamic from "next/dynamic";
import {
  X,
  CheckCircle2,
  MapPin,
  CreditCard,
  Banknote,
  Smartphone,
} from "lucide-react";

const MapPicker = dynamic(() => import("./MapPicker"), { ssr: false });
import { formatPrice } from "@/lib/formatPrice";
import { useDialog } from "@/lib/useDialog";
import { useCartStore } from "@/lib/cartStore";
import { useI18n } from "@/lib/useI18n";
import { trackBeginCheckout, trackPurchase } from "@/lib/analyticsClient";
import {
  calculateOrderPricing,
  isOnlinePaymentMethod,
  paymentMethodLabel,
  type PaymentMethod,
} from "@/lib/checkoutPricing";

export default function CheckoutModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { items, totalPrice, clearCart } = useCartStore();
  const { t, lang } = useI18n();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("payme");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    method: PaymentMethod;
    total: number;
  } | null>(null);
  const [formError, setFormError] = useState("");
  const formId = useId();
  const pendingOrder = useRef<{ body: string; id: string } | null>(null);
  const wasOpenRef = useRef(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  useDialog(isOpen, onClose, dialogRef);

  const pricing = calculateOrderPricing(totalPrice(), paymentMethod);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current && items.length > 0 && !isSuccess) {
      trackBeginCheckout(items, pricing.totalAmount);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, items, isSuccess, pricing.totalAmount]);

  if (!isOpen) return null;

  const paymentOptions: {
    id: PaymentMethod;
    label: string;
    online: boolean;
    Icon: typeof Smartphone;
  }[] = [
    { id: "payme", label: t("paymentPayme"), online: true, Icon: Smartphone },
    { id: "click", label: t("paymentClick"), online: true, Icon: Smartphone },
    { id: "card", label: t("paymentCard"), online: true, Icon: CreditCard },
    { id: "cash", label: t("paymentCash"), online: false, Icon: Banknote },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !items.length) return;
    setFormError("");
    if (!name.trim() || !/^\d{9,15}$/.test(phone.replace(/\D/g, ""))) {
      setFormError(t("orderContactInvalid"));
      return;
    }

    setIsSubmitting(true);
    try {
      const order = {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        paymentMethod,
        items: items.map(({ id, quantity }) => ({ id, quantity })),
        expectedTotal: pricing.totalAmount,
      };
      const body = JSON.stringify(order);
      if (pendingOrder.current?.body !== body) {
        pendingOrder.current = { body, id: crypto.randomUUID() };
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...order, requestId: pendingOrder.current.id }),
      });

      const result = await res.json().catch(() => null);
      if (!res.ok) {
        if (result?.code === "PRICE_CHANGED") setFormError(t("orderPriceChanged"));
        else if (result?.code === "PRODUCT_UNAVAILABLE")
          setFormError(t("orderProductUnavailable"));
        else setFormError(t("orderError"));
        return;
      }

      const transactionId = result?.orderId
        ? String(result.orderId)
        : pendingOrder.current.id;
      trackPurchase({
        transactionId,
        value: pricing.totalAmount,
        paymentMethod,
        products: items,
      });

      pendingOrder.current = null;
      setConfirmedOrder({ method: paymentMethod, total: pricing.totalAmount });
      setIsSuccess(true);
      clearCart();
    } catch {
      setFormError(t("orderError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="commerce-overlay fixed inset-0 z-50 flex justify-center overflow-y-auto overscroll-contain p-4 bg-black/80 backdrop-blur-xs">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("checkoutTitle")}
        className="my-auto shrink-0 bg-zinc-950 text-white w-full max-w-md rounded-2xl p-6 shadow-2xl relative border border-zinc-800"
      >
        <button
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1.5 cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Success message */}
        {isSuccess ? (
          <div className="text-center py-6">
            <CheckCircle2 size={48} className="text-[#187a45] mx-auto mb-3" />
            <h3 className="text-lg font-black uppercase text-white mb-1">
              {t("orderSuccessTitle")}
            </h3>
            <p className="text-xs text-zinc-400 mb-4">{t("orderSuccessDesc")}</p>
            {confirmedOrder && (
              <div className="mb-5 rounded-xl border border-[#e3e6eb] bg-[#f8f9fb] p-3 text-xs text-[#15171b] space-y-1">
                <div className="font-semibold">
                  {t("paymentMethodLabel")}:{" "}
                  {paymentMethodLabel(confirmedOrder.method, lang)}
                </div>
                <div className="font-bold">
                  {formatPrice(confirmedOrder.total)} {t("currency")}
                </div>
                {isOnlinePaymentMethod(confirmedOrder.method) && (
                  <p className="text-[11px] text-[#565e69] pt-1">
                    {t("paymentManagerNote")}
                  </p>
                )}
              </div>
            )}
            <button
              onClick={() => {
                setIsSuccess(false);
                setConfirmedOrder(null);
                onClose();
              }}
              className="bg-[#D4AF37] hover:bg-[#C59B27] text-black font-black px-6 py-2.5 rounded-xl text-xs uppercase cursor-pointer"
            >
              {t("backToStore")}
            </button>
          </div>
        ) : (
          <div>
            <h3 className="text-base font-black uppercase tracking-tight text-white mb-1">
              {t("checkoutTitle")}
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              {t("checkoutSubtitle")}
            </p>

            {formError && (
              <p role="alert" className="text-red-700 text-sm mb-3">
                {formError}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Name */}
              <div>
                <label
                  htmlFor={`${formId}-name`}
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1"
                >
                  {t("nameLabel")}
                </label>
                <input
                  id={`${formId}-name`}
                  type="text"
                  autoComplete="name"
                  required
                  placeholder={t("namePlaceholder")}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-xs text-white outline-none focus:border-[#D4AF37] transition"
                />
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor={`${formId}-phone`}
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1"
                >
                  {t("phoneLabel")}
                </label>
                <input
                  id={`${formId}-phone`}
                  type="tel"
                  autoComplete="tel"
                  required
                  placeholder="+998 90 123 45 67"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-xs text-white outline-none focus:border-[#D4AF37] transition"
                />
              </div>

              {/* Address (optional) */}
              <div>
                <label
                  htmlFor={`${formId}-address`}
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1"
                >
                  {t("addressLabel")}
                </label>
                <textarea
                  id={`${formId}-address`}
                  autoComplete="street-address"
                  rows={2}
                  placeholder={t("addressPlaceholder")}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-xs text-white outline-none focus:border-[#D4AF37] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowMapPicker(true)}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#D4AF37] hover:text-[#f3cc4a] transition cursor-pointer"
                >
                  <MapPin size={13} />
                  <span>{t("showOnMap")}</span>
                </button>
              </div>

              {/* Payment method */}
              <fieldset>
                <legend className="block text-xs font-bold text-[#15171b] mb-2">
                  {t("paymentMethodLabel")}
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {paymentOptions.map(({ id, label, online, Icon }) => {
                    const selected = paymentMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setPaymentMethod(id)}
                        className={`flex items-center justify-between gap-1.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition cursor-pointer border ${
                          selected
                            ? "border-[#15171b] bg-[#fff7d6] text-[#15171b] shadow-2xs"
                            : "border-[#e3e6eb] bg-[#f8f9fb] text-[#15171b] hover:bg-[#f0f2f4]"
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <Icon size={14} className="shrink-0 text-[#565e69]" />
                          <span className="truncate">{label}</span>
                        </span>
                        {online && (
                          <span className="shrink-0 rounded-full bg-[#eaf6ee] px-1.5 py-0.5 text-[10px] font-bold text-[#187a45]">
                            {t("paymentDiscountBadge")}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] leading-snug text-[#565e69]">
                  {isOnlinePaymentMethod(paymentMethod)
                    ? t("paymentManagerNote")
                    : t("paymentCashHint")}
                </p>
              </fieldset>

              {/* Total sum breakdown */}
              <div className="bg-[#f8f9fb] p-3 rounded-xl border border-[#e3e6eb] space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-[#565e69]">
                  <span>{t("cartSubtotal")}</span>
                  <span>
                    {formatPrice(pricing.subtotalAmount)} {t("currency")}
                  </span>
                </div>
                {pricing.discountAmount > 0 && (
                  <div className="flex justify-between items-center font-semibold text-[#187a45]">
                    <span>{t("paymentDiscountRow")}</span>
                    <span>
                      −{formatPrice(pricing.discountAmount)} {t("currency")}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center text-[#565e69]">
                  <span>{t("deliveryFeeRow")}</span>
                  <span
                    className={
                      pricing.freeDeliveryUnlocked
                        ? "font-semibold text-[#187a45]"
                        : ""
                    }
                  >
                    {pricing.freeDeliveryUnlocked
                      ? t("deliveryFree")
                      : t("deliveryByManager")}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-[#e3e6eb] flex justify-between items-center">
                  <span className="text-[#15171b] font-bold">
                    {t("totalSum")}
                  </span>
                  <span className="font-black text-[#15171b] text-sm">
                    {formatPrice(pricing.totalAmount)} {t("currency")}
                  </span>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting || !items.length}
                className="w-full bg-[#D4AF37] hover:bg-[#C59B27] disabled:opacity-50 text-black font-black py-3 rounded-xl text-xs uppercase tracking-wider transition shadow cursor-pointer"
              >
                {isSubmitting ? t("submittingOrder") : t("submitOrder")}
              </button>

              {/* Map picker modal */}
              {showMapPicker && (
                <MapPicker
                  onSelect={(addr) => {
                    setAddress(addr);
                    setShowMapPicker(false);
                  }}
                  onClose={() => setShowMapPicker(false)}
                />
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

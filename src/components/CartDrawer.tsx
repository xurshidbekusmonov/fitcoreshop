"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ShoppingCart,
  X,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Truck,
  CheckCircle2,
  Tag,
} from "lucide-react";
import type { Product } from "@/components/ProductCard";
import { formatPrice } from "@/lib/formatPrice";
import { useDialog } from "@/lib/useDialog";
import { useCartStore } from "@/lib/cartStore";
import { useI18n } from "@/lib/useI18n";
import { calculateOrderPricing } from "@/lib/checkoutPricing";
import { hasProductImage, isProductAvailable } from "@/lib/productGoals";
import { supabase } from "@/lib/supabase";

const MAX_UPSELL_PRICE = 120_000;
const MAX_UPSELL_COUNT = 4;

export default function CartDrawer({
  isOpen,
  onClose,
  onCheckout,
  catalogProducts,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
  catalogProducts?: Product[];
}) {
  const { items, addItem, removeItem, updateQuantity, totalPrice, clearCart } =
    useCartStore();
  const { t } = useI18n();
  const [fetchedUpsells, setFetchedUpsells] = useState<Product[]>([]);
  const fetchedRef = useRef(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  useDialog(isOpen, onClose, dialogRef);

  useEffect(() => {
    if (!isOpen || catalogProducts || fetchedRef.current) return;
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return;
    }
    fetchedRef.current = true;
    let active = true;
    supabase
      .from("products")
      .select(
        "id,title,brand,category,subcategory,price,old_price,image_url,flavor,weight_volume,stock,in_stock",
      )
      .gt("price", 0)
      .lte("price", MAX_UPSELL_PRICE)
      .order("price", { ascending: true })
      .limit(16)
      .then(({ data }) => {
        if (active && Array.isArray(data)) {
          setFetchedUpsells(data.map((p) => ({ ...p, id: String(p.id) })));
        }
      });
    return () => {
      active = false;
    };
  }, [isOpen, catalogProducts]);

  const subtotal = totalPrice();
  const pricing = calculateOrderPricing(subtotal, "cash");

  const upsellItems = useMemo(() => {
    const source = catalogProducts ?? fetchedUpsells;
    if (!source.length) return [];
    const inCartIds = new Set(items.map((item) => String(item.id)));
    return source
      .filter(
        (p) =>
          !inCartIds.has(String(p.id)) &&
          isProductAvailable(p) &&
          Number(p.price) > 0 &&
          Number(p.price) <= MAX_UPSELL_PRICE,
      )
      .sort((a, b) => {
        const imgDiff =
          Number(hasProductImage(b.image_url)) -
          Number(hasProductImage(a.image_url));
        if (imgDiff !== 0) return imgDiff;
        return Number(a.price) - Number(b.price);
      })
      .slice(0, MAX_UPSELL_COUNT);
  }, [catalogProducts, fetchedUpsells, items]);

  if (!isOpen) return null;

  return (
    <div className="commerce-overlay fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("cartTitle")}
          className="w-screen max-w-md bg-zinc-950 text-white shadow-2xl flex flex-col border-l border-zinc-800"
        >
          <div className="p-4 bg-black text-white flex items-center justify-between border-b border-[#D4AF37]/30">
            <div>
              <h2 className="text-base font-black uppercase tracking-wider text-white">
                {t("cartTitle")}
              </h2>
              <p className="text-[11px] text-[#D4AF37] font-semibold">
                {items.length} {t("cartItemsCount")}
              </p>
            </div>
            <button
              aria-label="Close"
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-white rounded-md hover:bg-zinc-800 transition cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          {items.length > 0 && (
            <div className="px-4 py-3 border-b border-[#e3e6eb] bg-[#f8f9fb]">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#15171b]">
                <span className="inline-flex items-center gap-1.5">
                  {pricing.freeDeliveryUnlocked ? (
                    <CheckCircle2
                      size={15}
                      className="text-[#187a45] shrink-0"
                    />
                  ) : (
                    <Truck size={15} className="text-[#565e69] shrink-0" />
                  )}
                  <span>
                    {pricing.freeDeliveryUnlocked
                      ? t("freeDeliveryUnlocked")
                      : `${t("freeDeliveryRemainingPrefix")} ${formatPrice(pricing.remainingForFreeDelivery)} ${t("currency")}`}
                  </span>
                </span>
                <span className="text-[11px] font-bold text-[#565e69] shrink-0">
                  {pricing.freeDeliveryPercent}%
                </span>
              </div>
              <div
                className="mt-2 h-2 w-full rounded-full bg-[#e3e6eb] overflow-hidden"
                role="progressbar"
                aria-valuenow={pricing.freeDeliveryPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t("freeDeliveryThresholdNote")}
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    pricing.freeDeliveryUnlocked
                      ? "bg-[#187a45]"
                      : "bg-[#f2c928]"
                  }`}
                  style={{ width: `${pricing.freeDeliveryPercent}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] text-[#68717d]">
                {t("freeDeliveryThresholdNote")}
              </p>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {items.length === 0 ? (
              <div className="text-center py-12 text-zinc-500">
                <ShoppingCart size={44} className="mx-auto mb-3 opacity-25" />
                <p className="text-sm font-bold text-zinc-300 uppercase tracking-wide">
                  {t("cartEmpty")}
                </p>
                <p className="text-xs mt-1 text-zinc-500">
                  {t("cartEmptyDesc")}
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 border-b border-zinc-800/60 pb-3 items-center"
                >
                  <div className="w-16 h-16 bg-zinc-900 rounded-xl p-1 flex items-center justify-center shrink-0 border border-zinc-800">
                    <img
                      src={item.image_url || "/product-placeholder.svg"}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.src = "/product-placeholder.svg";
                      }}
                      className="max-h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-extrabold text-xs text-white uppercase truncate">
                      {item.title}
                    </h4>
                    <span className="text-[11px] text-zinc-400 block mt-0.5">
                      {item.weight_volume || item.flavor}
                    </span>
                    <span className="text-xs font-black text-[#D4AF37] mt-1 block">
                      {formatPrice(item.price)} {t("currency")}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center border border-zinc-700 rounded-lg bg-zinc-900">
                      <button
                        aria-label="Decrease"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1 hover:bg-zinc-800 text-zinc-300 cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="px-2 text-xs font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        aria-label="Increase"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1 hover:bg-zinc-800 text-zinc-300 cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <button
                      aria-label="Remove item"
                      onClick={() => removeItem(item.id)}
                      className="text-zinc-500 hover:text-red-500 p-1 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))
            )}

            {upsellItems.length > 0 && (
              <div className="pt-3 border-t border-[#e3e6eb]">
                <h3 className="text-xs font-bold text-[#15171b] mb-2.5">
                  {t("cartUpsellTitle")}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {upsellItems.map((prod) => (
                    <div
                      key={prod.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-[#e3e6eb] bg-[#f8f9fb] p-2.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-white border border-[#e3e6eb] p-1 flex items-center justify-center shrink-0">
                          <img
                            src={prod.image_url || "/product-placeholder.svg"}
                            alt=""
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = "/product-placeholder.svg";
                            }}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[#15171b] leading-tight line-clamp-2">
                            {prod.title}
                          </p>
                          <p className="text-[11px] font-bold text-[#565e69] mt-0.5">
                            {formatPrice(prod.price)} {t("currency")}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addItem(prod)}
                        className="w-full rounded-lg bg-[#fff7d6] hover:bg-[#f2c928] border border-[#f0d788] text-[#15171b] text-xs font-semibold py-1.5 px-2 flex items-center justify-center gap-1 transition cursor-pointer"
                      >
                        <Plus size={13} />
                        <span>{t("cartUpsellAdd")}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="p-4 border-t border-zinc-800 bg-black">
              <div className="mb-3 rounded-lg bg-[#eaf6ee] border border-[#cde8d6] px-3 py-2 flex items-center gap-2 text-[11px] font-semibold text-[#187a45]">
                <Tag size={14} className="shrink-0" />
                <span>{t("onlineDiscountBanner")}</span>
              </div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-zinc-400 text-xs font-bold uppercase tracking-wider">
                  {t("totalSum")}
                </span>
                <span className="text-xl font-black text-white">
                  {formatPrice(subtotal)}{" "}
                  <span className="text-xs font-bold text-[#D4AF37]">
                    {t("currency")}
                  </span>
                </span>
              </div>
              <button
                onClick={onCheckout}
                className="w-full bg-[#D4AF37] hover:bg-[#C59B27] active:scale-98 text-black py-3 rounded-xl font-black text-xs tracking-wider uppercase transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                {t("proceedToCheckout")} <ArrowRight size={16} />
              </button>
              <button
                onClick={clearCart}
                className="w-full text-center text-[11px] text-zinc-500 hover:text-red-400 mt-2 py-1 cursor-pointer"
              >
                {t("clearCart")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useCartStore } from '@/lib/cartStore';
import { ArrowLeft, ShoppingCart, ShieldCheck, Truck, RotateCcw, Plus, Minus, X } from 'lucide-react';
import { formatPrice } from '@/lib/formatPrice';
import { useI18n } from '@/lib/useI18n';
import { hasProductImage, isProductAvailable, productGoal } from '@/lib/productGoals';
import { brandPath, categoryPath, categoryToSlug } from '@/lib/catalogRoutes';
import { trackProductView, trackViewItem } from '@/lib/analyticsClient';
import { productDisplayName } from '@/lib/productSeo';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import CartButton from '@/components/CartButton';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import ProductCard, { type Product } from '@/components/ProductCard';

const subscribe = () => () => {};

export default function ProductDetail({ initialProduct }: { initialProduct: Product }) {
  const productId = initialProduct.id;
  const [product, setProduct] = useState<Product | null>(initialProduct);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const viewedGaIdRef = useRef<string | null>(null);
  const { lang, t, href, tCategory, tSubcategory, tGoal } = useI18n();

  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  const cartItem = mounted ? items.find((i) => i.id === productId) : null;
  const quantity = cartItem ? cartItem.quantity : 0;

  useEffect(() => {
    let active = true;
    window.scrollTo({ top: 0, behavior: 'auto' });

    async function fetchProduct() {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      if (!active) return;
      if (!data) {
        setProduct(null);
        setSimilarProducts([]);
        return;
      }

      setProduct(data);
      trackProductView(String(data.id), data.title);
      if (viewedGaIdRef.current !== String(data.id)) {
        viewedGaIdRef.current = String(data.id);
        trackViewItem(data);
      }

      const targetGoal = productGoal(data);
      const selectFields =
        'id,title,brand,category,subcategory,goal,price,old_price,image_url,flavor,weight_volume,badge,stock,in_stock';
      const [{ data: byCategory }, { data: byGoal }] = await Promise.all([
        data.category
          ? supabase
              .from('products')
              .select(selectFields)
              .eq('category', data.category)
              .neq('id', data.id)
              .limit(40)
          : Promise.resolve({ data: [] as Product[] }),
        targetGoal
          ? supabase
              .from('products')
              .select(selectFields)
              .eq('goal', targetGoal)
              .neq('id', data.id)
              .limit(40)
          : Promise.resolve({ data: [] as Product[] }),
      ]);

      if (!active) return;

      const deduped = new Map<string, Product>();
      for (const candidate of [...(byCategory || []), ...(byGoal || [])]) {
        if (candidate.id !== data.id && !deduped.has(candidate.id)) {
          deduped.set(candidate.id, candidate);
        }
      }

      const rank = (item: Product) => {
        const available = isProductAvailable(item) ? 100 : 0;
        const withImage = hasProductImage(item.image_url) ? 30 : 0;
        const sameSub = data.subcategory && item.subcategory === data.subcategory ? 40 : 0;
        const sameCat = data.category && item.category === data.category ? 25 : 0;
        const sameGoal = targetGoal && productGoal(item) === targetGoal ? 15 : 0;
        const sameBrand = data.brand && item.brand === data.brand ? 5 : 0;
        const priceDiff = Math.abs(Number(item.price || 0) - Number(data.price || 0)) / 10_000_000;
        return available + withImage + sameSub + sameCat + sameGoal + sameBrand - priceDiff;
      };

      setSimilarProducts(
        Array.from(deduped.values())
          .sort((a, b) => rank(b) - rank(a))
          .slice(0, 8),
      );
    }

    if (productId) {
      fetchProduct();
      fetch('/api/products/refresh', { method: 'POST' })
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (active && res?.changed) fetchProduct();
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [productId]);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-700">
        <h2 className="text-2xl font-bold mb-2">{t("productNotFound")}</h2>
        <Link href={href("/")} className="text-blue-600 hover:underline flex items-center gap-1 text-sm font-semibold">
          <ArrowLeft size={16} /> {t("backToHome")}
        </Link>
      </div>
    );
  }

  const isUnavailable = product.stock === 0 || product.in_stock === false;
  const resolvedGoal = productGoal(product);
  const categoryHref = categoryToSlug(product.category) ? categoryPath(product.category) : null;
  const descriptionText =
    lang === 'ru'
      ? product.description_ru || product.description
      : product.description || product.description_ru;

  return (
    <div className="detail-page min-h-screen bg-gray-50 text-gray-800">
      <header className="detail-header bg-white border-b sticky top-0 z-20">
        <div className="detail-header-row max-w-6xl mx-auto">
          <Link href={href("/")} scroll={false} aria-label={t("back")} className="detail-back">
            <ArrowLeft size={20} /> <span>{t("back")}</span>
          </Link>
          <span className="text-xl font-black text-blue-600">
            FITCORE<span className="text-orange-500">SHOP</span>
          </span>
          <LanguageSwitcher />
          <CartButton onOpen={() => setCartOpen(true)} />
        </div>
      </header>

      <main className="detail-content max-w-6xl mx-auto px-4 py-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500 mb-4">
          <Link href={href("/")} className="hover:underline">{t("home")}</Link>
          <span aria-hidden="true">/</span>
          <Link href={href("/katalog")} className="hover:underline">{t("catalog")}</Link>
          {categoryHref && product.category && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={href(categoryHref)} className="hover:underline">{tCategory(product.category)}</Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-gray-700 font-medium">{productDisplayName(product)}</span>
        </nav>
        <div className="detail-card relative bg-white rounded-2xl border border-gray-200 p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-10 shadow-xs">
          <Link
            href={href("/")}
            scroll={false}
            aria-label={t("closeProduct")}
            title={t("closeProduct")}
            className="detail-close absolute top-3 right-3 md:top-5 md:right-5 z-10 w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 flex items-center justify-center transition"
          >
            <X size={20} />
          </Link>
          {/* Rasm qismi */}
          <div className="detail-image flex items-center justify-center bg-gray-50 rounded-xl p-8 border border-gray-100">
            <img
              src={product.image_url || '/product-placeholder.svg'}
              onError={e=>{e.currentTarget.src='/product-placeholder.svg'}}
              alt={productDisplayName(product)}
              className="max-h-96 object-contain hover:scale-105 transition duration-300"
            />
          </div>

          {/* Ma'lumot qismi */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2 pr-12">
                {product.brand && (
                  <Link
                    href={href(brandPath(product.brand))}
                    className="bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-0.5 rounded-full hover:underline"
                  >
                    {product.brand}
                  </Link>
                )}
                {product.badge && (
                  <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                    {product.badge}
                  </span>
                )}
                {product.category && (
                  categoryHref ? (
                    <Link
                      href={href(categoryHref)}
                      className="bg-zinc-100 text-zinc-700 text-xs font-bold px-2.5 py-0.5 rounded-full hover:underline"
                    >
                      {tCategory(product.category)}
                    </Link>
                  ) : (
                    <span className="bg-zinc-100 text-zinc-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {tCategory(product.category)}
                    </span>
                  )
                )}
                {product.subcategory && (
                  <span className="bg-zinc-100 text-zinc-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                    {tSubcategory(product.subcategory)}
                  </span>
                )}
                {resolvedGoal && (
                  <span className="bg-emerald-50 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                    {tGoal(resolvedGoal)}
                  </span>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-4">
                {productDisplayName(product)}
              </h1>

              {/* Narx */}
              <div className="detail-price mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                {Number(product.old_price) > Number(product.price) && (
                  <span className="text-sm text-gray-400 line-through block">
                    {formatPrice(product.old_price)} {t("currency")}
                  </span>
                )}
                <span className="text-3xl font-black text-blue-700">
                  {formatPrice(product.price)} {t("currency")}
                </span>
              </div>

              {/* Xususiyatlari */}
              <div className="space-y-3 mb-8">
                <div className="flex justify-between border-b pb-2 text-sm">
                  <span className="text-gray-500">{t("flavorLabel")}</span>
                  <span className="font-semibold text-gray-800">{product.flavor || t("standard")}</span>
                </div>
                <div className="flex justify-between border-b pb-2 text-sm">
                  <span className="text-gray-500">{t("weightLabel")}</span>
                  <span className="font-semibold text-gray-800">{product.weight_volume || t("standard")}</span>
                </div>
                <div className="flex justify-between border-b pb-2 text-sm">
                  <span className="text-gray-500">{t("availabilityLabel")}</span>
                  <span className={`font-semibold ${isUnavailable ? 'text-amber-700' : 'text-green-600'}`}>
                    {isUnavailable ? t("outOfStockStatus") : t("availableToOrder")}
                  </span>
                </div>
              </div>
              {descriptionText && (
                <div className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
                  <h2 className="font-bold text-gray-900 mb-2">
                    {t("descriptionTitle")}
                  </h2>
                  <p className="whitespace-pre-line leading-relaxed">
                    {descriptionText}
                  </p>
                </div>
              )}
              {isUnavailable && (
                <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-900">
                  {t("outOfStockMarketing")}
                </div>
              )}
            </div>

            {/* Savatchaga qo'shish yoki [-] soni [+] */}
            <div className="detail-purchase">
              <strong className="detail-mobile-price">{formatPrice(product.price)} {t("currency")}</strong>
              {quantity > 0 ? (
                <div className="w-full flex items-center justify-between bg-blue-50 border-2 border-blue-600 rounded-xl p-2 shadow-xs">
                  <button
                    onClick={() => updateQuantity(product.id, -1)}
                    aria-label="Decrease"
                    className="w-12 h-10 rounded-lg bg-white border border-blue-200 hover:bg-blue-600 hover:text-white flex items-center justify-center transition-colors font-black cursor-pointer shadow-2xs text-blue-700 active:scale-95"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="font-extrabold text-base text-blue-900 px-4">
                    {quantity} {t("inCart")}
                  </span>
                  <button
                    onClick={() => updateQuantity(product.id, 1)}
                    aria-label="Increase"
                    disabled={isUnavailable}
                    className="w-12 h-10 rounded-lg bg-white border border-blue-200 hover:bg-blue-600 hover:text-white flex items-center justify-center transition-colors font-black cursor-pointer shadow-2xs text-blue-700 active:scale-95"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              ) : isUnavailable ? (
                <button
                  disabled
                  className="w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border border-amber-200 bg-amber-50 text-amber-900 cursor-not-allowed"
                >
                  {t("outOfStock")}
                </button>
              ) : (
                <button
                  onClick={() => addItem(product)}
                  className="w-full py-4 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-md bg-blue-600 hover:bg-blue-700 text-white active:scale-98"
                >
                  <ShoppingCart size={20} /> {t("addToCart")}
                </button>
              )}

              {/* Kafolat bloklari */}
              <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t text-center text-xs text-gray-500">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="text-green-600" size={20} />
                  <span>{t("originalGuarantee")}</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Truck className="text-blue-600" size={20} />
                  <span>{t("fastDelivery")}</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <RotateCcw className="text-orange-500" size={20} />
                  <span>{t("qualityGuarantee")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {similarProducts.length > 0 && (
          <section className="mt-10" aria-labelledby="similar-products-heading">
            <h2
              id="similar-products-heading"
              className="text-xl md:text-2xl font-extrabold text-gray-900 mb-5"
            >
              {t("similarProducts")}
            </h2>
            <div className="product-grid">
              {similarProducts.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}
      </main>
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />
      <CheckoutModal isOpen={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </div>
  );
}

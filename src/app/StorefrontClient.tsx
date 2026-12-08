"use client";
import { useEffect, useLayoutEffect, useMemo, useState, useRef } from "react";
import { ArrowRight, Dumbbell, Package, Pill, SlidersHorizontal, X, Zap } from "lucide-react";
import { useDialog } from "@/lib/useDialog";
import {
  PRODUCT_GOALS,
  catalogSortTier,
  hasProductImage,
  isProductAvailable,
  productGoal,
  subcategoriesForCategory,
} from "@/lib/productGoals";
import { supabase } from "@/lib/supabase";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import BrandLogo from "@/components/BrandLogo";
import ProductCard, { Product } from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";
import CheckoutModal from "@/components/CheckoutModal";
import { useI18n } from "@/lib/useI18n";
import { catalogMatches } from "@/lib/catalogSearch";
import { trackPageView, trackSearch } from "@/lib/analyticsClient";

const goals = [
  ["Mushak o‘stirish", "Proteinlar"],
  ["Vazn yig‘ish", "Geynerlar"],
  ["Vazn tashlash", "Yog‘ erituvchilar"],
  ["Mashq va tiklanish", "Kreatin"],
  ["Kundalik salomatlik", "Vitaminlar"],
];

const quickCategories = [
  { name: "Proteinlar", Icon: Package },
  { name: "Kreatin", Icon: Zap },
  { name: "Vitaminlar", Icon: Pill },
  { name: "Geynerlar", Icon: Dumbbell },
];
const catalogPositionKey = "fitcore-catalog-position-v1";

type CatalogPosition = {
  selectedCategory: string;
  selectedSubcategory: string;
  selectedGoal: string;
  searchQuery: string;
  visibleCount: number;
  brand: string;
  min: string;
  max: string;
  sort: string;
  sales: boolean;
  available: boolean;
  scrollY: number;
};

function readCatalogPosition(): CatalogPosition | null {
  try {
    const saved = sessionStorage.getItem(catalogPositionKey);
    if (!saved) return null;
    sessionStorage.removeItem(catalogPositionKey);
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export default function StorefrontClient({
  initialProducts,
}: {
  initialProducts: Product[] | null;
}) {
  const { t, tCategory, tSubcategory, tGoal } = useI18n();

  const [products, setProducts] = useState<Product[]>(initialProducts ?? []),
    [loading, setLoading] = useState(initialProducts === null),
    [error, setError] = useState(false),
    [retry, setRetry] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false),
    [isCheckoutOpen, setIsCheckoutOpen] = useState(false),
    [selectedCategory, setSelectedCategory] = useState("Barchasi"),
    [selectedSubcategory, setSelectedSubcategory] = useState(""),
    [searchQuery, setSearchQuery] = useState(""),
    [visibleCount, setVisibleCount] = useState(8),
    [brand, setBrand] = useState(""),
    [min, setMin] = useState(""),
    [max, setMax] = useState(""),
    [sort, setSort] = useState("default"),
    [sales, setSales] = useState(false),
    [available, setAvailable] = useState(false),
    [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  useDialog(filterOpen, () => setFilterOpen(false), filterRef);
  const [selectedGoal, setSelectedGoal] = useState("");
  const [restoreScroll, setRestoreScroll] = useState<number | null>(null);
  const [showBrands, setShowBrands] = useState(false);
  const [draft, setDraft] = useState({
    category: "Barchasi",
    subcategory: "",
    goal: "",
    brand: "",
    min: "",
    max: "",
    available: false,
  });

  useEffect(() => {
    let active = true;
    const restoreSavedPosition = () => {
      const saved = readCatalogPosition();
      if (!saved) return;
      setSelectedCategory(saved.selectedCategory);
      setSelectedSubcategory(saved.selectedSubcategory || "");
      setSelectedGoal(saved.selectedGoal);
      setSearchQuery(saved.searchQuery);
      setVisibleCount(saved.visibleCount);
      setBrand(saved.brand);
      setMin(saved.min);
      setMax(saved.max);
      setSort(saved.sort);
      setSales(saved.sales);
      setAvailable(saved.available);
      setRestoreScroll(saved.scrollY);
    };

    if (retry === 0 && initialProducts !== null) {
      Promise.resolve().then(() => {
        if (active) restoreSavedPosition();
      });
    } else {
      supabase
        .from("products")
        .select("*")
        .then(({ data, error }) => {
          if (!active) return;
          if (error) {
            setError(true);
          } else {
            restoreSavedPosition();
            setProducts(data || []);
          }
          setLoading(false);
        });
    }
    fetch("/api/products/refresh", { method: "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (!active || !res?.changed) return;
        supabase
          .from("products")
          .select("*")
          .then(({ data }) => {
            if (active && data) setProducts(data);
          });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [retry, initialProducts]);

  useLayoutEffect(() => {
    if (restoreScroll !== null) window.scrollTo({ top: restoreScroll, behavior: "instant" });
  }, [restoreScroll]);

  const rememberCatalog = () => {
    const position: CatalogPosition = {
      selectedCategory,
      selectedSubcategory,
      selectedGoal,
      searchQuery,
      visibleCount,
      brand,
      min,
      max,
      sort,
      sales,
      available,
      scrollY: window.scrollY,
    };
    try {
      sessionStorage.setItem(catalogPositionKey, JSON.stringify(position));
    } catch {
      // Navigation still works when storage is disabled.
    }
  };

  useEffect(() => {
    trackPageView("/");
  }, []);

  useEffect(() => {
    const show = () => setSales(true);
    window.addEventListener("show-sales", show);
    return () => window.removeEventListener("show-sales", show);
  }, []);

  const categories = [
    ...new Set(products.map((p) => p.category).filter(Boolean)),
  ] as string[];

  const availableSubcategories = useMemo(() => {
    const activeCat = filterOpen ? draft.category : selectedCategory;
    const allowed = new Set(subcategoriesForCategory(activeCat));
    const fromProducts = new Set(
      products
        .filter((p) => activeCat === "Barchasi" || p.category === activeCat)
        .map((p) => p.subcategory)
        .filter(Boolean) as string[],
    );
    return [...allowed].filter((s) => fromProducts.has(s)).concat(
      [...fromProducts].filter((s) => !allowed.has(s)),
    );
  }, [products, selectedCategory, filterOpen, draft.category]);

  const brands = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const p of products) {
      if (!p.brand) continue;
      const trimmed = p.brand.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      const entry = counts.get(key);
      if (entry) {
        entry.count += 1;
      } else {
        counts.set(key, { name: trimmed, count: 1 });
      }
    }
    return [...counts.values()]
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .map((entry) => entry.name);
  }, [products]);

  const filtered = useMemo(() => {
    const list = products.filter(
      (p) =>
        (selectedCategory === "Barchasi" || p.category === selectedCategory) &&
        (!selectedSubcategory || p.subcategory === selectedSubcategory) &&
        (!selectedGoal || productGoal(p) === selectedGoal) &&
        (!brand ||
          p.brand?.toLowerCase().trim() === brand.toLowerCase().trim()) &&
        (!min || Number(p.price) >= Number(min)) &&
        (!max || Number(p.price) <= Number(max)) &&
        (!sales || Number(p.old_price) > Number(p.price)) &&
        (!available || (p.stock !== 0 && p.in_stock !== false)) &&
        catalogMatches(
          [
            p.title,
            p.brand,
            p.category,
            p.subcategory,
            p.flavor,
            productGoal(p),
          ]
            .filter(Boolean)
            .join(" "),
          searchQuery,
        ),
    );
    return sort === "asc"
      ? list.sort((a, b) => a.price - b.price)
      : sort === "desc"
        ? list.sort((a, b) => b.price - a.price)
        : list.sort((a, b) => catalogSortTier(a) - catalogSortTier(b));
  }, [
    products,
    selectedCategory,
    selectedSubcategory,
    selectedGoal,
    brand,
    min,
    max,
    sales,
    available,
    searchQuery,
    sort,
  ]);

  useEffect(() => {
    if (loading || searchQuery.trim().length < 2) return;
    const timer = setTimeout(() => {
      trackSearch(searchQuery, filtered.length);
    }, 900);
    return () => clearTimeout(timer);
  }, [loading, searchQuery, filtered.length]);

  const heroFeaturedProducts = useMemo(() => {
    const picked: Product[] = [];
    const seenBrands = new Set<string>();
    for (const p of products) {
      if (!isProductAvailable(p) || !hasProductImage(p.image_url)) continue;
      const bKey = (p.brand || "").toLowerCase().trim();
      if (bKey && seenBrands.has(bKey)) continue;
      if (bKey) seenBrands.add(bKey);
      picked.push(p);
      if (picked.length === 3) break;
    }
    return picked;
  }, [products]);

  const scroll = () =>
    document
      .getElementById("catalog-section")
      ?.scrollIntoView();

  const scrollToBrands = () =>
    document
      .getElementById("brands")
      ?.scrollIntoView();

  const reset = () => {
    setSelectedCategory("Barchasi");
    setSelectedSubcategory("");
    setSelectedGoal("");
    setBrand("");
    setMin("");
    setMax("");
    setAvailable(false);
    setSales(false);
    setSearchQuery("");
    setVisibleCount(8);
  };

  const selectCategory = (c: string) => {
    setSelectedCategory(c);
    setSelectedSubcategory("");
    setSelectedGoal("");
    setSales(false);
    setVisibleCount(8);
  };

  const filters = (mobile = false) => (
    <>
      <label>
        {t("filterGoal")}
        <select
          value={mobile ? draft.goal : selectedGoal}
          onChange={(e) => {
            if (mobile) setDraft({ ...draft, goal: e.target.value });
            else {
              setSelectedGoal(e.target.value);
              setVisibleCount(8);
            }
          }}
        >
          <option value="">{t("filterAllGoals")}</option>
          {PRODUCT_GOALS.map((g) => (
            <option key={g} value={g}>
              {tGoal(g)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("filterCategory")}
        <select
          value={mobile ? draft.category : selectedCategory}
          onChange={(e) => {
            if (mobile)
              setDraft({
                ...draft,
                category: e.target.value,
                subcategory: "",
              });
            else selectCategory(e.target.value);
          }}
        >
          <option value="Barchasi">{t("all")}</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {tCategory(c)}
            </option>
          ))}
        </select>
      </label>
      {availableSubcategories.length > 0 && (
        <label>
          {t("filterSubcategory")}
          <select
            value={mobile ? draft.subcategory : selectedSubcategory}
            onChange={(e) => {
              if (mobile) setDraft({ ...draft, subcategory: e.target.value });
              else {
                setSelectedSubcategory(e.target.value);
                setVisibleCount(8);
              }
            }}
          >
            <option value="">{t("filterAllSubcategories")}</option>
            {availableSubcategories.map((sub) => (
              <option key={sub} value={sub}>
                {tSubcategory(sub)}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        {t("filterBrand")}
        <select
          value={mobile ? draft.brand : brand}
          onChange={(e) => {
            if (mobile) setDraft({ ...draft, brand: e.target.value });
            else {
              setBrand(e.target.value);
              setVisibleCount(8);
            }
          }}
        >
          <option value="">{t("filterAllBrands")}</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend>{t("filterPriceRange")}</legend>
        <div className="price-inputs">
          <input
            aria-label={t("priceFrom")}
            type="number"
            min="0"
            placeholder={t("priceFrom")}
            value={mobile ? draft.min : min}
            onChange={(e) => {
              if (mobile) setDraft({ ...draft, min: e.target.value });
              else {
                setMin(e.target.value);
                setVisibleCount(8);
              }
            }}
          />
          <input
            aria-label={t("priceTo")}
            type="number"
            min="0"
            placeholder={t("priceTo")}
            value={mobile ? draft.max : max}
            onChange={(e) => {
              if (mobile) setDraft({ ...draft, max: e.target.value });
              else {
                setMax(e.target.value);
                setVisibleCount(8);
              }
            }}
          />
        </div>
      </fieldset>
      <label className="check-label">
        <input
          type="checkbox"
          checked={mobile ? draft.available : available}
          onChange={(e) =>
            mobile
              ? setDraft({ ...draft, available: e.target.checked })
              : setAvailable(e.target.checked)
          }
        />{" "}
        {t("filterAvailable")}
      </label>
    </>
  );

  const isSearching = searchQuery.trim().length > 0;

  return (
    <main className="storefront">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={(s) => {
          const wasSearching = Boolean(searchQuery.trim());
          const nowSearching = Boolean(s.trim());
          if (!wasSearching || !nowSearching) reset();
          setSearchQuery(s);
          setVisibleCount(8);
          if (nowSearching && !wasSearching) {
            requestAnimationFrame(() =>
              window.scrollTo({ top: 0, behavior: "auto" }),
            );
          }
        }}
        setSelectedCategory={selectCategory}
        onOpenCart={() => setIsCartOpen(true)}
      />
      {!isSearching && (
        <>
          <Hero
            onScrollToCatalog={scroll}
            onScrollToBrands={scrollToBrands}
            featuredProducts={heroFeaturedProducts}
            brandCount={brands.length}
          />
          <nav className="container quick-categories" aria-label={t("catalog")}>
            {quickCategories.map(({ name, Icon }) => (
              <button
                key={name}
                type="button"
                aria-pressed={selectedCategory === name}
                onClick={() => {
                  reset();
                  if (selectedCategory !== name) setSelectedCategory(name);
                  scroll();
                }}
              >
                <Icon size={20} aria-hidden="true" />
                {tCategory(name)}
              </button>
            ))}
          </nav>
        </>
      )}
      <section className="container catalog-section" id="catalog-section">
        <div className="section-heading">
          <div>
            <h2>
              {selectedCategory === "Barchasi"
                ? t("sportsNutrition")
                : tCategory(selectedCategory)}
            </h2>
            <p>
              {loading
                ? t("loadingCatalog")
                : `${filtered.length} ${t("productsCount")}`}
            </p>
          </div>
          <button
            className="filter-toggle"
            onClick={() => {
              setDraft({
                category: selectedCategory,
                subcategory: selectedSubcategory,
                goal: selectedGoal,
                brand,
                min,
                max,
                available,
              });
              setFilterOpen(true);
            }}
          >
            <SlidersHorizontal size={18} /> {t("filterBtn")}
          </button>
          <label className="sort-control">
            <span className="sr-only">{t("sortLabel")}</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setVisibleCount(8);
              }}
            >
              <option value="default">{t("sortDefault")}</option>
              <option value="asc">{t("sortAsc")}</option>
              <option value="desc">{t("sortDesc")}</option>
            </select>
          </label>
        </div>
        {(selectedCategory !== "Barchasi" ||
          selectedSubcategory ||
          selectedGoal ||
          brand ||
          min ||
          max ||
          sales ||
          available ||
          searchQuery) && (
          <div className="active-filters">
            <span>
              {[
                selectedCategory !== "Barchasi" ? tCategory(selectedCategory) : "",
                selectedSubcategory ? tSubcategory(selectedSubcategory) : "",
                selectedGoal ? tGoal(selectedGoal) : "",
                brand,
                min && `${min} ${t("priceFrom").toLowerCase()}`,
                max && `${max} ${t("priceTo").toLowerCase()}`,
                sales ? t("sales") : "",
                available ? t("filterAvailable") : "",
                searchQuery && `“${searchQuery}”`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
            <button onClick={reset}>
              {t("clearFilters")} <X size={15} />
            </button>
          </div>
        )}
        <div className="catalog-layout">
          <aside className="filter-panel">
            <h3>{t("filtersTitle")}</h3>
            {filters()}
            <button className="reset-button" onClick={reset}>
              {t("resetFilters")}
            </button>
          </aside>
          <div>
            {loading ? (
              <div className="product-grid" aria-label="Yuklanmoqda">
                {Array.from({ length: 8 }, (_, i) => (
                  <div className="product-skeleton" key={i} />
                ))}
              </div>
            ) : error ? (
              <div className="empty-state" role="alert">
                <h3>{t("loadFailedTitle")}</h3>
                <p>{t("loadFailedDesc")}</p>
                <button
                  className="primary-action"
                  onClick={() => {
                    setLoading(true);
                    setError(false);
                    setRetry(retry + 1);
                  }}
                >
                  {t("retryBtn")}
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <h3>{t("notFoundTitle")}</h3>
                <p>{t("notFoundDesc")}</p>
                <button className="primary-action" onClick={reset}>
                  {t("resetFilters")}
                </button>
              </div>
            ) : (
              <>
                <div className="product-grid">
                  {filtered.slice(0, visibleCount).map((p) => (
                    <ProductCard key={p.id} item={p} onOpen={rememberCatalog} />
                  ))}
                </div>
                {visibleCount < filtered.length && (
                  <button
                    className="load-more"
                    onClick={() => setVisibleCount(visibleCount + 8)}
                  >
                    {t("loadMore")} <ArrowRight size={17} />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </section>
      {!isSearching && (
        <>
          <Features />
          <section className="container goals-section" id="goals">
            <div className="section-heading">
              <h2>{t("chooseByGoal")}</h2>
              <button onClick={scroll}>
                {t("allProducts")} <ArrowRight size={17} />
              </button>
            </div>
            <div className="goal-grid">
              {goals.map(([title, cat]) => {
                const p = products.find(
                  (p) => p.category === cat && hasProductImage(p.image_url),
                );
                return (
                  <button
                    className="goal-card"
                    key={cat}
                    onClick={() => {
                      selectCategory("Barchasi");
                      setSelectedGoal(title);
                      scroll();
                    }}
                  >
                    <span>{tGoal(title)}</span>
                    <ArrowRight size={20} />
                    {p && (
                      <img
                        src={p.image_url}
                        alt=""
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.visibility = "hidden";
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
          {brands.length > 0 && (
            <section className="container brands-section" id="brands">
              <h2>{t("brands")}</h2>
              <div className="brands-grid">
                {(showBrands ? brands : brands.slice(0, 12)).map((b) => (
                  <button
                    key={b}
                    type="button"
                    className="brand-card"
                    onClick={() => {
                      reset();
                      setBrand(b);
                      scroll();
                    }}
                  >
                    <div className="brand-logo-box">
                      <BrandLogo brand={b} />
                    </div>
                    <div className="brand-card-foot">
                      <span className="brand-card-name">{b}</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </div>
                  </button>
                ))}
              </div>
              {brands.length > 12 && (
                <button
                  type="button"
                  className="load-more"
                  onClick={() => setShowBrands(!showBrands)}
                >
                  {showBrands ? t("showLess") : t("filterAllBrands")}
                </button>
              )}
            </section>
          )}
          <section className="container delivery-section" id="delivery">
            <div>
              <h2>
                {t("deliveryTitle1")}
                <br />
                {t("deliveryTitle2")}
              </h2>
              <p>{t("deliveryDesc1")}</p>
            </div>
            <div>
              <h3>{t("deliveryHeading")}</h3>
              <p>{t("deliveryDesc2")}</p>
              <button onClick={scroll}>
                {t("backToCatalog")} <ArrowRight size={17} />
              </button>
            </div>
          </section>
        </>
      )}
      <footer className="shop-footer">
        <div className="container">
          <div>
            <a href="#" className="brand">
              FITCORE<span>SHOP</span>
            </a>
            <p>{t("footerSlogan")}</p>
          </div>
          <div>
            <h3>{t("footerCatalog")}</h3>
            {goals.map(([, c]) => (
              <button
                key={c}
                onClick={() => {
                  selectCategory(c);
                  scroll();
                }}
              >
                {tCategory(c)}
              </button>
            ))}
          </div>
          <div>
            <h3>{t("footerCustomers")}</h3>
            <a href="#delivery">{t("delivery")}</a>
            <button onClick={() => setIsCartOpen(true)}>{t("cart")}</button>
            <a href="#brands">{t("brands")}</a>
          </div>
        </div>
        <div className="container footer-bottom">
          {t("footerCopyright")}
        </div>
      </footer>
      {filterOpen && (
        <div className="filter-backdrop" onClick={() => setFilterOpen(false)}>
          <div
            ref={filterRef}
            className="mobile-filter"
            role="dialog"
            aria-modal="true"
            aria-label={t("mobileFiltersTitle")}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="section-heading">
              <h2>{t("mobileFiltersTitle")}</h2>
              <button
                aria-label="Close"
                onClick={() => setFilterOpen(false)}
              >
                <X />
              </button>
            </div>
            {filters(true)}
            <div className="filter-actions">
              <button
                onClick={() =>
                  setDraft({
                    category: "Barchasi",
                    subcategory: "",
                    goal: "",
                    brand: "",
                    min: "",
                    max: "",
                    available: false,
                  })
                }
              >
                {t("clearFilters")}
              </button>
              <button
                className="primary-action"
                onClick={() => {
                  setSelectedCategory(draft.category);
                  setSelectedSubcategory(draft.subcategory);
                  setSelectedGoal(draft.goal);
                  setBrand(draft.brand);
                  setMin(draft.min);
                  setMax(draft.max);
                  setAvailable(draft.available);
                  setVisibleCount(8);
                  setFilterOpen(false);
                }}
              >
                {t("applyFilters")}
              </button>
            </div>
          </div>
        </div>
      )}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        catalogProducts={products}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </main>
  );
}

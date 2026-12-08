"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/components/ProductCard";
import { useI18n } from "@/lib/useI18n";

const SLIDE_COUNT = 3;
const AUTO_ROTATE_MS = 3000;

const SHOWCASE_BRANDS = [
  { name: "Optimum Nutrition", logo: "/brands/optimum-nutrition.png" },
  { name: "NOW Foods", logo: "/brands/now-foods.jpg" },
  { name: "Olimp Sport Nutrition", logo: "/brands/olimp-sport-nutrition.svg" },
  { name: "Rule 1", logo: "/brands/rule-1.svg" },
  { name: "Kevin Levrone", logo: "/brands/kevin-levrone.jpg" },
  { name: "PrimeKraft", logo: "/brands/primekraft.svg" },
  { name: "BioTechUSA", logo: "/brands/biotechusa.svg" },
  { name: "MuscleTech", logo: "/brands/muscletech.png" },
  { name: "BSN", logo: "/brands/bsn.png" },
] as const;

export default function Hero({
  onScrollToCatalog,
  onScrollToBrands,
  featuredProducts,
  brandCount,
}: {
  onScrollToCatalog: () => void;
  onScrollToBrands: () => void;
  featuredProducts: Product[];
  brandCount: number;
}) {
  const { t } = useI18n();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const goTo = useCallback((index: number) => {
    setActiveIndex(((index % SLIDE_COUNT) + SLIDE_COUNT) % SLIDE_COUNT);
  }, []);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % SLIDE_COUNT);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + SLIDE_COUNT) % SLIDE_COUNT);
  }, []);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % SLIDE_COUNT);
    }, AUTO_ROTATE_MS);

    return () => clearInterval(timer);
  }, [paused, activeIndex]);

  const brandHeadline =
    brandCount > 0
      ? `${brandCount} ${t("heroSlide3Title1Suffix")}`
      : t("heroSlide3Title1Fallback");

  return (
    <section
      className="container hero-wrap"
      aria-roledescription="carousel"
      aria-label={t("heroCarouselLabel")}
    >
      <div
        className="sport-hero hero-carousel"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setPaused(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setPaused(false);
        }}
        onFocusCapture={(e) => {
          if (e.target instanceof Element && e.target.matches(":focus-visible")) {
            setPaused(true);
          }
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setPaused(false);
          }
        }}
        onTouchStart={(e) => {
          const touch = e.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
          setPaused(true);
        }}
        onTouchCancel={() => {
          touchStart.current = null;
          setPaused(false);
        }}
        onTouchEnd={(e) => {
          const start = touchStart.current;
          touchStart.current = null;
          setPaused(false);
          if (!start) return;
          const touch = e.changedTouches[0];
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0) nextSlide();
            else prevSlide();
          }
        }}
      >
        <div
          className="hero-track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {/* Slide 1: Campaign training banner */}
          <div
            className="hero-slide campaign-hero"
            aria-hidden={activeIndex !== 0}
          >
            <img
              className="campaign-art"
              src="/fitcore-training-banner.webp"
              alt=""
              width={2172}
              height={724}
              fetchPriority="high"
            />
            <div className="hero-copy">
              <span className="hero-eyebrow">{t("heroSlide1Badge")}</span>
              <h1>
                {t("heroTitleLine1")}
                <br />
                <span>{t("heroTitleLine2")}</span>
              </h1>
              <p>{t("heroSubtitle")}</p>
              <button
                type="button"
                className="primary-action"
                tabIndex={activeIndex === 0 ? 0 : -1}
                onClick={onScrollToCatalog}
              >
                {t("viewCatalog")} <ArrowRight size={19} />
              </button>
            </div>
          </div>

          {/* Slide 2: Online -2% & Free delivery 500k+ showcase */}
          <div
            className="hero-slide hero-slide-split"
            aria-hidden={activeIndex !== 1}
          >
            <div className="hero-copy">
              <span className="hero-eyebrow">{t("heroSlide2Badge")}</span>
              <h2 className="hero-slide-heading">
                {t("heroSlide2Title1")}
                <br />
                <span>{t("heroSlide2Title2")}</span>
              </h2>
              <p>{t("heroSlide2Subtitle")}</p>
              <button
                type="button"
                className="primary-action"
                tabIndex={activeIndex === 1 ? 0 : -1}
                onClick={onScrollToCatalog}
              >
                {t("heroSlide2Cta")} <ArrowRight size={19} />
              </button>
            </div>
            <div className="hero-products" aria-hidden="true">
              <div className="hero-arc" />
              {featuredProducts.slice(0, 3).map((item, idx) => (
                <div
                  key={item.id}
                  className={`hero-product hero-product-${idx}`}
                >
                  <img
                    src={item.image_url || "/product-placeholder.svg"}
                    alt=""
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Slide 3: World brands showcase */}
          <div
            className="hero-slide hero-slide-split"
            aria-hidden={activeIndex !== 2}
          >
            <div className="hero-copy">
              <span className="hero-eyebrow">{t("heroSlide3Badge")}</span>
              <h2 className="hero-slide-heading">
                {brandHeadline}
                <br />
                <span>{t("heroSlide3Title2")}</span>
              </h2>
              <p>{t("heroSlide3Subtitle")}</p>
              <button
                type="button"
                className="primary-action"
                tabIndex={activeIndex === 2 ? 0 : -1}
                onClick={onScrollToBrands}
              >
                {t("heroSlide3Cta")} <ArrowRight size={19} />
              </button>
            </div>
            <div className="hero-brands-stage" aria-hidden="true">
              <div className="hero-brands-glow" />
              <div className="hero-brands-mosaic">
                {SHOWCASE_BRANDS.map((b) => (
                  <div className="hero-brand-tile" key={b.name}>
                    <img src={b.logo} alt="" loading="lazy" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="hero-arrow hero-arrow-prev"
          aria-label={t("heroPrevSlide")}
          onClick={prevSlide}
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          className="hero-arrow hero-arrow-next"
          aria-label={t("heroNextSlide")}
          onClick={nextSlide}
        >
          <ChevronRight size={20} />
        </button>

        <div className="hero-dots" role="tablist" aria-label={t("heroCarouselLabel")}>
          {Array.from({ length: SLIDE_COUNT }, (_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              aria-label={`${t("heroSlidePrefix")} ${idx + 1}`}
              className={`hero-dot${activeIndex === idx ? " is-active" : ""}`}
              onClick={() => goTo(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

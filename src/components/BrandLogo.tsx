"use client";

import { useState } from "react";
import { getBrandLogoSrc, getBrandMonogram } from "@/lib/brandLogos";

/** Renders a brand logo image with a clean monogram fallback if missing or broken. */
export default function BrandLogo({ brand }: { brand: string }) {
  const src = getBrandLogoSrc(brand);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="brand-monogram" aria-hidden="true">
        {getBrandMonogram(brand)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      className="brand-logo-img"
      onError={() => setFailed(true)}
    />
  );
}

"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { isStorefrontAnalyticsEnabled } from "@/lib/analyticsClient";

const subscribe = () => () => {};

/** Loads the GA4 gtag.js script strictly on public storefront routes (never on /admin). */
export default function StorefrontGa4({ gaId }: { gaId?: string }) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  if (!gaId || !mounted) return null;
  if (pathname?.startsWith("/admin") || !isStorefrontAnalyticsEnabled()) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
        strategy="afterInteractive"
      />
      <Script id="fitcore-ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
          window.gtag('js', new Date());
          window.gtag('config', ${JSON.stringify(gaId)});
        `}
      </Script>
    </>
  );
}

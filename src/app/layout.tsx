import "./globals.css";
import type { Metadata } from "next";
import StorefrontGa4 from "@/components/StorefrontGa4";
import StorefrontPageTracker from "@/components/StorefrontPageTracker";
import {
  buildSocialMetadata,
  storefrontDescription,
  storefrontOrigin,
  storefrontTitle,
} from "@/lib/productSeo";

export const metadata: Metadata = {
  metadataBase: new URL(storefrontOrigin),
  title: storefrontTitle,
  description: storefrontDescription,
  ...buildSocialMetadata({
    title: storefrontTitle,
    description: storefrontDescription,
    url: "/",
  }),
  verification: {
    google: "QTdrxqwfXZ-3dYAQv7D8tz9Hkqk3LLohIWF22rgQfMw",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  return (
    <html lang="uz">
      <body className="antialiased">
        {children}
        <StorefrontPageTracker />
        <StorefrontGa4 gaId={gaId} />
      </body>
    </html>
  );
}

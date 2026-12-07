import "./globals.css";
import type { Metadata } from "next";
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
  return (
    <html lang="uz">
      <body className="antialiased">{children}</body>
    </html>
  );
}

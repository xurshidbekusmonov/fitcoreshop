import type { MetadataRoute } from "next";
import { storefrontOrigin } from "@/lib/productSeo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: `${storefrontOrigin}/sitemap.xml`,
  };
}

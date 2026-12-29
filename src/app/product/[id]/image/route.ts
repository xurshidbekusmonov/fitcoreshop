import { NextResponse } from "next/server";
import { parseDataImageUri, validProductImageUrl } from "@/lib/productSeo";
import { readStoreId } from "@/lib/storeInput";
import { supabase } from "@/lib/supabase";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const productId = readStoreId((await params).id);
  if (!productId) {
    return new Response(null, { status: 404 });
  }

  const { data, error } = await supabase
    .from("products")
    .select("image_url")
    .eq("id", productId)
    .maybeSingle();

  if (error) {
    return new Response(null, { status: 502 });
  }
  if (!data) {
    return new Response(null, { status: 404 });
  }

  const parsed = parseDataImageUri(data.image_url);
  // Versioned URLs change with the image, so they can be cached for long.
  const versioned = new URL(request.url).searchParams.has("v");
  if (parsed) {
    return new Response(new Uint8Array(parsed.bytes), {
      status: 200,
      headers: {
        "Content-Type": parsed.mimeType,
        "Content-Length": String(parsed.bytes.byteLength),
        "Cache-Control": versioned
          ? "public, max-age=2592000, s-maxage=2592000, immutable"
          : "public, max-age=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const httpUrl = validProductImageUrl(data.image_url);
  if (httpUrl) {
    return NextResponse.redirect(httpUrl, 307);
  }

  return new Response(null, { status: 404 });
}

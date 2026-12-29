import { NextRequest, NextResponse } from "next/server";
import { requireCronOrAdmin } from "@/lib/cronAuth";
import { syncBillzCatalog } from "@/lib/billzSync";
import { expireStoreProducts } from "@/lib/storeCatalogServer";

async function handleSync(request: NextRequest) {
  const guard = requireCronOrAdmin(request);
  if (!guard.ok) return guard.response;

  const full = request.nextUrl.searchParams.get("full") === "1";
  const result = await syncBillzCatalog({ full });
  if (result.updated + result.inserted > 0) expireStoreProducts();
  return NextResponse.json(result, {
    status: result.ok ? 200 : 502,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET(request: NextRequest) {
  return handleSync(request);
}

export async function POST(request: NextRequest) {
  return handleSync(request);
}

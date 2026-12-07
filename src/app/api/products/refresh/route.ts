import { NextRequest, NextResponse } from "next/server";
import { ensureFreshBillzSync } from "@/lib/billzSync";
import { isSameOrigin } from "@/lib/sameOrigin";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Ruxsat berilmadi." }, { status: 403 });
  }

  const result = await ensureFreshBillzSync(60);
  return NextResponse.json(
    {
      ok: result.ok,
      skipped: Boolean(result.skipped),
      changed: result.updated + result.inserted > 0,
      syncedAt: result.syncedAt,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

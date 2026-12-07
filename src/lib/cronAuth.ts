import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { hasAdminSession, secretsEqual } from "@/lib/adminSession";
import { isSameOrigin } from "@/lib/sameOrigin";

export function hasValidCronBearer(request: NextRequest) {
  const secret = process.env.BILLZ_CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || !auth || !auth.startsWith("Bearer ")) return false;
  return secretsEqual(auth.slice(7).trim(), secret);
}

export function requireCronOrAdmin(request: NextRequest) {
  if (hasValidCronBearer(request)) return { ok: true as const };

  if (hasAdminSession(request) && isSameOrigin(request)) {
    return { ok: true as const };
  }

  if (!process.env.BILLZ_CRON_SECRET && !process.env.ADMIN_PASSWORD) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Sinxronizatsiya xavfsizlik kaliti sozlanmagan." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }

  return {
    ok: false as const,
    response: NextResponse.json(
      { error: "Ruxsat berilmadi." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    ),
  };
}

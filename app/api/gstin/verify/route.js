import { NextResponse } from "next/server";
import { verifyGstin } from "@/lib/gstinApi";
import { validateGstin } from "@/lib/gstQuote";

export const runtime = "nodejs";

// Rate limiting: 10 requests per minute per IP to protect API credits
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10;

export async function POST(req) {
  try {
    // 1. Parse request payload first so format check can run even if rate-limited
    let body = null;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { ok: false, soft: false, code: "INVALID_FORMAT", message: "Please check your GSTIN." },
        { status: 400 }
      );
    }

    const rawGstin = body?.gstin;
    if (!rawGstin) {
      return NextResponse.json(
        { ok: false, soft: false, code: "INVALID_FORMAT", message: "Please check your GSTIN." },
        { status: 400 }
      );
    }

    // 2. Rate limiting by client IP (never expose limit errors to users)
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";
    const now = Date.now();

    const clientHits = (rateLimitMap.get(ip) || []).filter(
      (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
    );

    if (clientHits.length >= MAX_REQUESTS_PER_WINDOW) {
      const local = validateGstin(rawGstin);
      if (!local.valid) {
        return NextResponse.json({
          ok: false,
          soft: false,
          code: "INVALID_FORMAT",
          message: "Please check your GSTIN.",
        });
      }
      return NextResponse.json({
        ok: false,
        soft: true,
        code: "RATE_LIMITED",
        message: "Format looks valid. We'll confirm it before invoicing.",
      });
    }

    rateLimitMap.set(ip, [...clientHits, now]);

    // 3. Perform live verification via server lib
    const result = await verifyGstin(rawGstin);
    return NextResponse.json(result);
  } catch (err) {
    console.error("GSTIN Verify Route Error:", err.message);
    return NextResponse.json({
      ok: false,
      soft: true,
      code: "UPSTREAM",
      message: "Format looks valid. We'll confirm it before invoicing.",
    });
  }
}


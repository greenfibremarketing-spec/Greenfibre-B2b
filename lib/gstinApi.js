/**
 * Server-only GSTIN verification library for Green Fibre B2B
 * Integrates with https://www.gstinapi.in
 *
 * NOTE: The API key and upstream credentials must NEVER reach the client.
 */

import { validateGstin, GST_STATE_MAP } from "./gstQuote.js";
import { getMailTransporter } from "./email.js";

// In-memory cache: 24h per GSTIN.
const gstinCache = new Map();
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// Deduplicated admin alert when API limit/credits are exhausted (at most once per 6h)
let lastLimitAlertAt = 0;
const LIMIT_ALERT_COOLDOWN_MS = 6 * 60 * 60 * 1000;

async function alertAdminGstinLimit({ code, gstin, reason }) {
  const now = Date.now();
  if (now - lastLimitAlertAt < LIMIT_ALERT_COOLDOWN_MS) return;
  lastLimitAlertAt = now;

  try {
    const transporter = getMailTransporter();
    const adminTo = (process.env.ADMIN_EMAIL || process.env.SMTP_USER || "").trim();
    if (!transporter || !adminTo) {
      console.warn(`[GSTIN LIMIT ALERT] ${code}: ${reason} (GSTIN: ${gstin})`);
      return;
    }
    await transporter.sendMail({
      from: `"Green Fibre B2B System" <${process.env.SMTP_USER}>`,
      to: adminTo,
      subject: `[Action Required] GSTIN API Limit Reached (${code})`,
      text:
        `The live GSTIN verification API reached its limit or returned ${code}.\n\n` +
        `Reason: ${reason}\n` +
        `Triggered on GSTIN: ${gstin}\n` +
        `Time: ${new Date().toISOString()}\n\n` +
        `Quotes are falling back to local format + check-digit validation ("format_only"). Please confirm format-only GSTINs on the GST portal before invoicing and top up/check API credits.`,
    });
  } catch (err) {
    console.warn("[GSTIN LIMIT ALERT] Failed to send admin email:", err?.message || err);
  }
}

export function __resetGstinTestState() {
  gstinCache.clear();
  lastLimitAlertAt = 0;
}

/**
 * Normalizes raw GSTIN input.
 * Strips whitespace, hyphens, and converts to uppercase.
 *
 * @param {string} raw
 * @returns {string}
 */
export function normalizeGstin(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "");
}

/**
 * Verifies a GSTIN via local format validation and gstinapi.in live lookup.
 *
 * @param {string} rawGstin
 * @param {Object} [options]
 * @param {boolean} [options.bypassCache=false]
 * @returns {Promise<{
 *   ok: boolean,
 *   code?: string,
 *   message?: string,
 *   soft?: boolean,
 *   data?: {
 *     gstin: string,
 *     pan: string,
 *     legalName: string,
 *     tradeName: string,
 *     status: string,
 *     isActive: boolean,
 *     constitution: string,
 *     registrationDate: string,
 *     stateCode: string,
 *     stateName: string,
 *     address: {
 *       line: string,
 *       city: string,
 *       state: string,
 *       pincode: string
 *     }
 *   }
 * }>}
 */
export async function verifyGstin(rawGstin, options = {}) {
  const clean = normalizeGstin(rawGstin);
  if (!clean) {
    return {
      ok: false,
      code: "INVALID_FORMAT",
      message: "GSTIN is required"
    };
  }

  const allowTestNumber =
    process.env.GSTIN_ALLOW_TEST_NUMBER === "true" &&
    process.env.NODE_ENV !== "production";
  const isTestNumber = clean === "00AAAAA0000A1ZT";

  // Check in-memory cache first (unless bypassed)
  if (!options.bypassCache) {
    const cached = gstinCache.get(clean);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.result;
    }
  }

  // 1. Local pre-check BEFORE calling the API, to save credits
  // EXCEPTION: if GSTIN_ALLOW_TEST_NUMBER === "true" and clean === "00AAAAA0000A1ZT", skip local pre-check.
  let localValidation = null;
  if (isTestNumber && allowTestNumber) {
    // Permitted sandbox exception
    localValidation = {
      valid: true,
      gstin: clean,
      stateCode: "00",
      stateName: "Test Sandbox State",
      pan: "AAAAA0000A"
    };
  } else {
    localValidation = validateGstin(clean);
    if (!localValidation.valid) {
      return {
        ok: false,
        soft: false,
        code: "INVALID_FORMAT",
        message: "Please check your GSTIN."
      };
    }
  }

  // 2. Upstream API configuration
  const apiKey = process.env.GSTIN_API_KEY || "";
  const baseUrl = (process.env.GSTIN_API_BASE_URL || "https://www.gstinapi.in").replace(/\/+$/, "");

  if (!apiKey) {
    // API key not configured: soft failure (checkout must NOT break)
    return {
      ok: false,
      soft: true,
      code: "BAD_KEY",
      message: "Format looks valid. We'll confirm it before invoicing."
    };
  }

  // 3. Perform Live Verification Call
  const endpoint = `${baseUrl}/v1/gstin/${encodeURIComponent(clean)}?include=profile`;
  const fetchFn = options.fetchImpl || fetch;
  const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 10000;

  try {
    const response = await fetchFn(endpoint, {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "Accept": "application/json"
      },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs)
    });

    const status = response.status;
    let json = null;
    try {
      json = await response.json();
    } catch {
      json = null;
    }

    // 4. Handle HTTP & Business Status Codes
    if (status === 401 || status === 403) {
      return {
        ok: false,
        soft: true,
        code: "BAD_KEY",
        message: "Format looks valid. We'll confirm it before invoicing."
      };
    }

    if (status === 402 || (json && typeof json.error === "string" && /credits?|limit|quota|exhaust/i.test(json.error))) {
      void alertAdminGstinLimit({
        code: "NO_CREDITS",
        gstin: clean,
        reason: json?.error || `HTTP ${status}`,
      });
      return {
        ok: false,
        soft: true,
        code: "NO_CREDITS",
        message: "Format looks valid. We'll confirm it before invoicing."
      };
    }

    if (status === 429) {
      void alertAdminGstinLimit({
        code: "RATE_LIMITED",
        gstin: clean,
        reason: json?.error || "HTTP 429 Too Many Requests",
      });
      return {
        ok: false,
        soft: true,
        code: "RATE_LIMITED",
        message: "Format looks valid. We'll confirm it before invoicing."
      };
    }

    if (status >= 500) {
      return {
        ok: false,
        soft: true,
        code: "UPSTREAM",
        message: "Format looks valid. We'll confirm it before invoicing."
      };
    }

    if (status === 404 || status === 400 || (json && json.success === false)) {
      const notFoundResult = {
        ok: false,
        soft: false,
        code: "NOT_FOUND",
        message: "Please check your GSTIN."
      };
      gstinCache.set(clean, { result: notFoundResult, expiresAt: Date.now() + 60 * 60 * 1000 });
      return notFoundResult;
    }

    // 5. Parse Successful 200 Response
    if (status === 200 && json) {
      const rec = json.data || json;
      const rawStatus = rec.status || "Active";
      const isActive = String(rawStatus).trim().toLowerCase() === "active";
      if (!isActive) {
        // Cancelled / Suspended GSTIN -> hard reject, never show fallback tick
        return {
          ok: false,
          soft: false,
          code: "CANCELLED",
          message: "Please check your GSTIN.",
          data: { gstin: clean, status: rawStatus, isActive: false },
        };
      }
      const pan = isTestNumber ? "AAAAA0000A" : clean.slice(2, 12);
      const stateCode = isTestNumber ? "00" : (rec.state_code || clean.slice(0, 2));
      const stateName = isTestNumber
        ? "Test Sandbox State"
        : (GST_STATE_MAP[stateCode] || rec.address_details?.state || "Unknown State");

      const addrDetails = rec.address_details || {};
      const streetLine = [
        addrDetails.building_number,
        addrDetails.building_name,
        addrDetails.floor,
        addrDetails.street,
        addrDetails.locality
      ]
        .filter(Boolean)
        .join(", ");

      const line = rec.address || streetLine || "";
      const city =
        addrDetails.city ||
        addrDetails.district ||
        (rec.city ? String(rec.city).split(",")[0].trim() : "") ||
        "";
      const state = addrDetails.state || stateName || "";
      const pincode = rec.pincode || addrDetails.pincode || "";

      const mapped = {
        ok: true,
        data: {
          gstin: clean,
          pan,
          legalName: rec.legal_name || rec.trade_name || "",
          tradeName: rec.trade_name || rec.legal_name || "",
          status: rawStatus,
          isActive,
          constitution: rec.business_constitution || rec.taxpayer_type || "",
          registrationDate: rec.registration_date || "",
          stateCode,
          stateName,
          address: {
            line,
            city,
            state,
            pincode
          }
        }
      };

      // Cache successful response for 24 hours
      gstinCache.set(clean, { result: mapped, expiresAt: Date.now() + CACHE_TTL_MS });
      return mapped;
    }

    // Fallback for unhandled response
    return {
      ok: false,
      soft: true,
      code: "UPSTREAM",
      message: "Format looks valid. We'll confirm it before invoicing."
    };
  } catch (fetchErr) {
    return {
      ok: false,
      soft: true,
      code: "UPSTREAM",
      message: "Format looks valid. We'll confirm it before invoicing."
    };
  }
}

import { NextResponse } from "next/server";

const getBackendBaseUrl = () => {
  const raw =
    process.env.B2B_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5500";
  return raw.replace(/\/+$/, "");
};

const ROUTE_MAP = {
  "otp/request": { method: "POST", path: "/api/users/otp/request" },
  "otp/verify": { method: "POST", path: "/api/users/otp/verify" },
  "google": { method: "POST", path: "/api/users/google" },
  "refresh-token": { method: "POST", path: "/api/users/refresh-token" },
  "logout": { method: "POST", path: "/api/users/logout" },
  "me": { method: "GET", path: "/api/users/me" },
  "b2b/profile": { method: "PUT", path: "/api/b2b/profile" },
};

function setSessionCookies(response, token) {
  const isProd = process.env.NODE_ENV === "production";
  const opts = {
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
  };
  response.cookies.set("token", token, opts);
  response.cookies.set("b2b_token", token, opts);
}

function clearSessionCookies(response) {
  const isProd = process.env.NODE_ENV === "production";
  const opts = {
    path: "/",
    maxAge: 0,
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
  };
  response.cookies.set("token", "", opts);
  response.cookies.set("b2b_token", "", opts);
}

async function handleProxy(req, context) {
  const params = await context.params;
  const slug = Array.isArray(params?.slug) ? params.slug.join("/") : "";
  const target = ROUTE_MAP[slug];

  if (!target || target.method !== req.method) {
    return NextResponse.json(
      { success: false, message: "Auth endpoint not found" },
      { status: 404 }
    );
  }

  const proxySecret = (process.env.B2B_PROXY_SECRET || "").trim();
  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "";

  const cookieToken =
    req.cookies.get("token")?.value || req.cookies.get("b2b_token")?.value || "";

  const headers = {
    "Content-Type": "application/json",
    ...(proxySecret ? { "x-b2b-proxy-secret": proxySecret } : {}),
    ...(clientIp ? { "x-b2b-client-ip": clientIp } : {}),
    ...(cookieToken ? { Authorization: `Bearer ${cookieToken}` } : {}),
  };

  let bodyText;
  if (req.method !== "GET" && req.method !== "HEAD") {
    bodyText = await req.text();
  }

  const backendUrl = `${getBackendBaseUrl()}${target.path}`;

  try {
    const backendRes = await fetch(backendUrl, {
      method: target.method,
      headers,
      ...(bodyText !== undefined ? { body: bodyText } : {}),
      cache: "no-store",
    });

    const data = await backendRes.json().catch(() => ({}));
    const tokenFromBackend = data?.token;

    // Strip raw JWT from JSON body so tokens never enter localStorage or JS memory
    const safePayload = { ...data };
    if ("token" in safePayload) {
      delete safePayload.token;
    }

    const response = NextResponse.json(safePayload, {
      status: backendRes.status,
    });

    if (slug === "logout" || backendRes.status === 401) {
      clearSessionCookies(response);
    } else if (backendRes.ok && tokenFromBackend) {
      setSessionCookies(response, tokenFromBackend);
    }

    return response;
  } catch (err) {
    console.error(`[B2B Auth Proxy] ${slug} error:`, err);
    return NextResponse.json(
      { success: false, message: "Authentication service unavailable. Please try again." },
      { status: 502 }
    );
  }
}

export async function GET(req, context) {
  return handleProxy(req, context);
}

export async function POST(req, context) {
  return handleProxy(req, context);
}

export async function PUT(req, context) {
  return handleProxy(req, context);
}

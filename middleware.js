import { NextResponse } from "next/server";
import { resolveCategorySlug } from "@/lib/categories";

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Recover links created by the old customer signup redirect.
  const destination = request.nextUrl.searchParams.get("redirect") || "";
  if ((pathname === "/signup" || pathname === "/login") && /^\/status(?:\/|$)/.test(destination)) {
    return NextResponse.redirect(new URL("/status/login", request.url));
  }

  // SEO routes perform JWT and administrator checks on the server. Let them
  // handle missing/expired sessions before the customer registration redirect.
  if (pathname === "/status" || pathname.startsWith("/status/")) {
    const statusToken = request.cookies.get("token")?.value || request.cookies.get("b2b_token")?.value;
    if (pathname !== "/status/login" && !statusToken) {
      return NextResponse.redirect(new URL("/status/login", request.url));
    }
    return NextResponse.next();
  }

  // Redirect legacy password/signup routes to unified /login
  if (
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password"
  ) {
    const loginUrl = new URL("/login", request.url);
    if (destination && destination.startsWith("/") && !destination.startsWith("//")) {
      loginUrl.searchParams.set("redirect", destination);
    }
    return NextResponse.redirect(loginUrl);
  }
  const isAuthPage = pathname.startsWith("/login");
  const isPublicAsset =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/robots.txt") ||
    pathname.startsWith("/sitemap.xml") ||
    pathname.endsWith(".html");

  if (isPublicAsset) {
    return NextResponse.next();
  }

  // 301 Permanent redirects for retired footer landing pages
  const retiredRedirects = {
    "/wholesale-kitchenware": "/category/kitchen-dining",
    "/bulk-tableware": "/category/tableware",
    "/eco-lunch-boxes": "/products",
    "/wholesale-drinkware": "/category/drinkware",
    "/custom-branded-water-bottles": "/category/drinkware",
    "/diwali-corporate-gifts": "/category/gift-boxes-hampers",
  };
  if (retiredRedirects[pathname]) {
    return NextResponse.redirect(new URL(retiredRedirects[pathname], request.url), { status: 301 });
  }

  // 301 Permanent redirect from alias /our-story to canonical /story
  if (pathname === "/our-story") {
    const dest = new URL("/story", request.url);
    return NextResponse.redirect(dest, { status: 301 });
  }

  // 301 Permanent redirect from legacy /products?category=<Name> to clean /category/<slug>
  if (pathname === "/products" && request.nextUrl.searchParams.has("category")) {
    const categoryParam = request.nextUrl.searchParams.get("category");
    if (
      categoryParam &&
      categoryParam.trim() &&
      categoryParam !== "All Products" &&
      categoryParam.toLowerCase() !== "all"
    ) {
      const slug = resolveCategorySlug(categoryParam);
      if (slug) {
        const dest = new URL(`/category/${slug}`, request.url);
        return NextResponse.redirect(dest, { status: 301 });
      }
    }
  }

  // Check for HttpOnly session cookie
  const token = request.cookies.get("token")?.value || request.cookies.get("b2b_token")?.value;
  const isAuthenticated = Boolean(token && token.trim().length > 0);

  // Public pages that do not require authentication for browsing
  const isPublicPage =
    pathname === "/" ||
    pathname.startsWith("/products") ||
    pathname.startsWith("/category") ||
    pathname.startsWith("/corporate-gifting") ||
    pathname.startsWith("/story") ||
    pathname.startsWith("/our-story") ||
    pathname.startsWith("/terms") ||
    pathname.startsWith("/privacy") ||
    pathname.startsWith("/quote") ||
    pathname.startsWith("/contact") ||
    isAuthPage;

  // If user is NOT authenticated and trying to access strictly protected routes
  if (!isAuthenticated && !isPublicPage) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|images|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|webp|svg|gif|ico|txt|xml|woff2?|html)$).*)"
  ]
};

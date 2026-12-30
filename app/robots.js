export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/products",
          "/products/",
          "/category/",
          "/story",
          "/contact",
          "/terms",
          "/privacy",
          "/corporate-gifting",
          "/api/seo/image/"
        ],
        disallow: [
          "/api/",
          "/login",
          "/signup",
          "/forgot-password",
          "/quote",
          "/admin",
          "/status"
        ]
      }
    ],
    sitemap: "https://trade.greenfibre.org/sitemap.xml",
    host: "https://trade.greenfibre.org"
  };
}

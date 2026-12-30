/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  compress: true,
  async redirects() {
    return [
      {
        source: "/our-story",
        destination: "/story",
        permanent: true
      }
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" }
        ]
      },
      {
        source: "/images/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" }
        ]
      }
    ];
  },
  experimental: {
    cpus: 1,
    workerThreads: false,
    optimizePackageImports: ["lucide-react", "swiper"],
    // PDFKit loads standard fonts using Node package imports. Keep the package
    // intact and explicitly include those dynamically loaded files on Vercel.
    serverComponentsExternalPackages: ["pdfkit"],
    outputFileTracingIncludes: {
      "/api/enquiry": ["./node_modules/pdfkit/**/*"],
      "/api/quote/pdf": ["./node_modules/pdfkit/**/*"]
    }
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com"
      },
      {
        protocol: "https",
        hostname: "api.greenfibre.org"
      }
    ]
  }
};

module.exports = nextConfig;

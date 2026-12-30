import { applySeoSettings } from "@/lib/seo";
import { staticSeoDefaults } from "@/lib/seo-defaults";
import Link from "next/link";
import Card from "@/components/Card";
import OccasionGifting from "@/components/OccasionGifting";
import Hero from "@/components/Hero";
import BottleModelViewer from "@/components/BottleModelViewer";
import JsonLd from "@/components/JsonLd";
import { categories, getProducts } from "@/lib/products";
import { ArrowRight } from "lucide-react";

export const revalidate = 300; // Background revalidation every 5 minutes

export async function generateMetadata() {
  return applySeoSettings("/", staticSeoDefaults["/"]);
}

export default async function Home() {
  const allProducts = await getProducts();
  const featuredProducts = allProducts.slice(0, 8);

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Featured Sustainable B2B Products",
    itemListElement: featuredProducts.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `https://trade.greenfibre.org/products/${p.slug}`,
      name: p.name
    }))
  };

  return (
    <>
      <JsonLd data={itemListSchema} />
      <div className="bg-[#F5EDDC] space-y-8 sm:space-y-10 pb-12 overflow-x-hidden w-full max-w-full">
        {/* Full Width Redesigned Hero */}
        <section className="w-full max-w-full overflow-hidden">
          <Hero />
        </section>

        {/* Featured Products Catalog */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-3 mb-4 sm:mb-6">
            <div>
              <div className="badge-green mb-1.5 sm:mb-2">
                Wholesale Catalog
              </div>
              <h1 className="text-lg sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Featured Products for Bulk Orders
              </h1>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold text-[#F5EDDC] bg-[#23452F] hover:bg-[#2F5A3E] border border-[#23452F] shadow-2xs transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 flex-shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#F5EDDC]" />
            </Link>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 sm:mb-6 no-scrollbar touch-pan-x">
            <Link
              href="/products"
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#23452F] text-[#F5EDDC] hover:bg-[#2F5A3E] whitespace-nowrap shadow-2xs transition-all duration-300 ease-out active:scale-95 flex-shrink-0"
            >
              All Products
            </Link>
            {categories
              .filter((c) => c !== "All Products")
              .map((c) => (
                <Link
                  key={c}
                  href={`/products?category=${encodeURIComponent(c)}`}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#FCF8EF] border border-[rgba(35,69,47,0.12)] text-[#23452F] hover:border-[#23452F]/40 hover:bg-[#F5EDDC] whitespace-nowrap shadow-2xs transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 flex-shrink-0"
                >
                  {c}
                </Link>
              ))}
          </div>

          {/* Products Grid */}
          {featuredProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
                {featuredProducts.map((p) => (
                  <Card key={p.slug} p={p} />
                ))}
              </div>

              {/* Bottom View All Button */}
              <div className="mt-6 sm:mt-8 flex justify-center">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-brand-500 text-slate-900 hover:text-brand-800 text-xs sm:text-sm font-bold shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-98"
                >
                  <span>Explore Full Catalog ({allProducts.length} Products)</span>
                  <ArrowRight className="w-4 h-4 text-brand-700" />
                </Link>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3 flex flex-col items-center">
              <p className="text-sm font-semibold text-slate-700">No products in catalog yet</p>
              <p className="text-xs text-slate-500 max-w-sm">
                Products added to your inventory or database will appear here automatically.
              </p>
            </div>
          )}
        </section>

        {/* Occasion-Based Gifting Section */}
        <OccasionGifting />

        {/* 3D Interactive Bottle & Laser Workshop Showcase - 3-Column Centerpiece Layout */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10" id="branding">
          {/* Section Header */}
          <div className="text-left max-w-3xl mb-8 sm:mb-10 space-y-1.5 sm:space-y-2">
            <h2 className="section-title">
              Custom Bottles With Your Logo
            </h2>
            <p className="section-desc">
              Look at our rice husk and bamboo fibre bottle in 3D. We do the laser engraving ourselves, so your logo or name comes out sharp.
            </p>
          </div>

          {/* 3-Column Grid: Points Left - Center 3D Model - Points Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column: Material & Insulation Specs */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-[#FCF8EF] p-5 rounded-2xl border border-[rgba(35,69,47,0.12)] shadow-sm hover:shadow-md hover:border-[#23452F]/35 transition-all duration-300 ease-out">
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-7 h-7 rounded-lg bg-[#F5EDDC] text-[#23452F] font-bold text-xs flex items-center justify-center border border-[rgba(35,69,47,0.12)]">
                    01
                  </span>
                  <h3 className="text-sm font-bold text-[#23452F]">Rice Husk and Bamboo Fibre</h3>
                </div>
                <p className="text-xs text-[#23452F]/80 leading-relaxed">
                  Natural fibre shell with a soft, speckled finish.
                </p>
              </div>

              <div className="bg-[#FCF8EF] p-5 rounded-2xl border border-[rgba(35,69,47,0.12)] shadow-sm hover:shadow-md hover:border-[#23452F]/35 transition-all duration-300 ease-out">
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-7 h-7 rounded-lg bg-[#F5EDDC] text-[#23452F] font-bold text-xs flex items-center justify-center border border-[rgba(35,69,47,0.12)]">
                    02
                  </span>
                  <h3 className="text-sm font-bold text-[#23452F]">Double-Wall Body</h3>
                </div>
                <p className="text-xs text-[#23452F]/80 leading-relaxed">
                  Built to keep drinks hot or cold for longer.
                </p>
              </div>

              <div className="bg-[#FCF8EF] p-5 rounded-2xl border border-[rgba(35,69,47,0.12)] shadow-sm hover:shadow-md hover:border-[#23452F]/35 transition-all duration-300 ease-out">
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-7 h-7 rounded-lg bg-[#F5EDDC] text-[#23452F] font-bold text-xs flex items-center justify-center border border-[rgba(35,69,47,0.12)]">
                    03
                  </span>
                  <h3 className="text-sm font-bold text-[#23452F]">Made for Daily Drinks</h3>
                </div>
                <p className="text-xs text-[#23452F]/80 leading-relaxed">
                  Suits tea, coffee and water at home, in the office or on the move.
                </p>
              </div>
            </div>

            {/* Center Column: Interactive 3D GLB Model Viewer */}
            <div className="lg:col-span-4 flex items-center justify-center">
              <BottleModelViewer
                src="https://res.cloudinary.com/dsebrpcyz/image/upload/v1789734715/bottle_xg3utw.glb"
                poster="https://res.cloudinary.com/dsebrpcyz/image/upload/v1789543040/06_last_pic_gqoc0e.png"
              />
            </div>

            {/* Right Column: Laser Branding & Packaging */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-[#FCF8EF] p-5 rounded-2xl border border-[rgba(35,69,47,0.12)] shadow-sm hover:shadow-md hover:border-[#23452F]/35 transition-all duration-300 ease-out">
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-7 h-7 rounded-lg bg-[#F5EDDC] text-[#23452F] font-bold text-xs flex items-center justify-center border border-[rgba(35,69,47,0.12)]">
                    04
                  </span>
                  <h3 className="text-sm font-bold text-[#23452F]">Laser Engraving</h3>
                </div>
                <p className="text-xs text-[#23452F]/80 leading-relaxed">
                  Your logo or employee names engraved on the bottle.
                </p>
              </div>

              <div className="bg-[#FCF8EF] p-5 rounded-2xl border border-[rgba(35,69,47,0.12)] shadow-sm hover:shadow-md hover:border-[#23452F]/35 transition-all duration-300 ease-out">
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-7 h-7 rounded-lg bg-[#F5EDDC] text-[#23452F] font-bold text-xs flex items-center justify-center border border-[rgba(35,69,47,0.12)]">
                    05
                  </span>
                  <h3 className="text-sm font-bold text-[#23452F]">Silicone-Sealed Cap</h3>
                </div>
                <p className="text-xs text-[#23452F]/80 leading-relaxed">
                  A screw cap with a silicone seal and a carry loop.
                </p>
              </div>

              <div className="bg-[#FCF8EF] p-5 rounded-2xl border border-[rgba(35,69,47,0.12)] shadow-sm hover:shadow-md hover:border-[#23452F]/35 transition-all duration-300 ease-out">
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-7 h-7 rounded-lg bg-[#F5EDDC] text-[#23452F] font-bold text-xs flex items-center justify-center border border-[rgba(35,69,47,0.12)]">
                    06
                  </span>
                  <h3 className="text-sm font-bold text-[#23452F]">Gift Box and Bulk Orders</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Packed in a gift box for corporate orders. Send us your quantity and logo on WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </section>


      </div>
    </>
  );
}

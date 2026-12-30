"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AddToQuote } from "./Quote";
import { getProductTier1Discount } from "@/lib/cartModel";
import { optimizeImageUrl, getImageSrcSet, IMAGE_SIZES } from "@/lib/imageOptimization";

export default function Card({ p, context }) {
  const [imgError, setImgError] = useState(false);

  // Always use the clean canonical URL for internal links (no ?context= query param)
  const productHref = `/products/${p.slug}`;

  // Descriptive alt text: "<product name> - <short material descriptor>"
  const materialDescriptor =
    p.material ||
    "Upcycled Rice-Husk Biocomposite Tableware";
  const imageAlt = `${p.name} - ${materialDescriptor}`;
  const showImage = Boolean(p.image && !imgError);

  const optimizedImgSrc = p.image ? optimizeImageUrl(p.image, { width: 500, quality: "auto" }) : "";
  const srcSet = p.image ? getImageSrcSet(p.image, [280, 420, 600, 800]) : "";

  // MRP and Tier 1 per piece discount from backend
  const mrp = Number(p.mrp || p.retailPrice || p.originalPrice || 0);
  const basePrice = mrp > 0 ? mrp : Number(p.wholesalePrice || p.price || 0);
  const tier1Discount = getProductTier1Discount(p);
  const offerPrice = p.offerPrice || (basePrice > 0 ? Math.round(basePrice * (1 - tier1Discount / 100)) : 0);
  const discountPct = tier1Discount || (mrp > 0 && offerPrice > 0 ? Math.round(((mrp - offerPrice) / mrp) * 100) : 0);

  return (
    <article className="group bg-[#FCF8EF] rounded-xl sm:rounded-2xl border border-[rgba(35,69,47,0.12)] hover:border-[#23452F]/35 shadow-2xs hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col overflow-hidden">
      {/* Media & Badges */}
      <div className="relative aspect-square w-full bg-[#F5EDDC]/60 overflow-hidden flex items-center justify-center">
        {/* Category Badge - floating top-left */}
        {p.category && (
          <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FCF8EF]/95 text-[#23452F] border border-[rgba(35,69,47,0.12)] shadow-2xs">
              {p.category}
            </span>
          </div>
        )}


        <Link href={productHref} className="block w-full h-full relative" aria-label={`View ${p.name}`}>
          {p.image ? (
            <img
              src={optimizedImgSrc}
              srcSet={srcSet || undefined}
              sizes={IMAGE_SIZES.card}
              alt={p.name}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.style.display = "none";
                const fallback = e.currentTarget.parentElement?.querySelector(".img-fallback-badge");
                if (fallback) fallback.style.display = "flex";
              }}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300 ease-out"
            />
          ) : (
            <div className="img-fallback-badge w-full h-full flex flex-col items-center justify-center bg-slate-50 text-emerald-800 p-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-200 flex items-center justify-center text-xl font-black shadow-2xs">
                {p.name ? p.name[0].toUpperCase() : "G"}
              </div>
            </div>
          )}
        </Link>
      </div>

      {/* Body Content */}
      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <h3 className="text-xs sm:text-sm font-bold text-[#23452F] group-hover:text-[#2F5A3E] transition-colors duration-300 line-clamp-1">
            <Link href={productHref}>
              {p.name}
            </Link>
          </h3>

          <p className="mt-0.5 text-[11px] text-[#23452F]/70 line-clamp-1 leading-snug">
            {p.tagline || p.desc}
          </p>

          {/* Pricing with MRP & Tier 1 Discount */}
          <div className="space-y-0.5 mt-2">
            {mrp > offerPrice && (
              <div className="flex items-center gap-1.5 text-[11px] text-[#23452F]/60">
                <span>MRP:</span>
                <span className="line-through font-medium">₹{mrp}</span>
              </div>
            )}
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-sm sm:text-base font-extrabold text-[#23452F] tracking-tight">
                {offerPrice > 0 ? `₹${offerPrice}` : "₹0"}
              </span>
              <span className="text-[10px] text-[#23452F]/65 font-medium">
                /{p.unit || "unit"}
              </span>
              {discountPct > 0 && (
                <span className="text-[9.5px] font-bold text-[#23452F] bg-[#F5EDDC] border border-[rgba(35,69,47,0.12)] px-1.5 py-0.2 rounded">
                  -{Math.round(discountPct)}% OFF
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 border-t border-[rgba(35,69,47,0.12)]">
          <AddToQuote p={{ ...p, price: offerPrice, wholesalePrice: basePrice, basePrice, mrp, retailMrp: mrp, offerPrice, tier1Discount, discountPct: tier1Discount }} />
        </div>
      </div>
    </article>
  );
}

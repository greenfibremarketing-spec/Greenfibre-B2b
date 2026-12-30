"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { optimizeImageUrl } from "@/lib/imageOptimization";
import styles from "./CategoriesShowcase.module.css";

export default function CategoriesShowcase({ products = [] }) {
  const [searchQuery, setSearchQuery] = useState("");

  const galleryProducts = useMemo(() => {
    const withImages = (Array.isArray(products) ? products : []).filter(
      (p) => p && p.slug && p.image
    );
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? withImages.filter(
          (p) =>
            (p.name || "").toLowerCase().includes(q) ||
            (p.category || "").toLowerCase().includes(q)
        )
      : withImages;

    // Show 8 products (4 up, 4 down)
    return filtered.slice(0, 8).map((p, idx) => ({
      ...p,
      indexLabel: String(idx + 1).padStart(2, "0"),
      optimizedImage: optimizeImageUrl(p.image, {
        width: 500,
        quality: "auto",
        format: "auto"
      })
    }));
  }, [products, searchQuery]);

  return (
    <section className={styles.section} aria-label="Product Gallery">
      <div className={styles.container}>
        {/* Header — matching Featured Products layout & site typography */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-300/80 mb-7">
          <div>
            <div className="badge-green mb-1.5 sm:mb-2">
              Product Gallery
            </div>
            <h2 className="text-lg sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Explore Our Products
            </h2>
          </div>

          <div className={styles.headerRight}>
            <div className={styles.searchWrap}>
              <Search size={15} className={styles.searchIcon} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className={styles.searchInput}
              />
            </div>

            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 active:scale-95 flex-shrink-0"
            >
              <span>View All</span>
              <span aria-hidden="true" className="text-emerald-700">→</span>
            </Link>
          </div>
        </header>

        {/* 4x2 Product Gallery Grid */}
        {galleryProducts.length === 0 ? (
          <div className={styles.emptyState}>No products found.</div>
        ) : (
          <div className={styles.grid}>
            {galleryProducts.map((p) => (
              <Link
                key={p.slug}
                href={`/products/${p.slug}`}
                aria-label={`View ${p.name}`}
                className={styles.card}
              >
                <div className={styles.imageFrame}>
                  <img
                    src={p.optimizedImage}
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    className={styles.image}
                  />
                  {p.category && (
                    <span className={styles.countBadge}>{p.category}</span>
                  )}
                </div>

                <div className={styles.metaRow}>
                  <span className={styles.indexNum}>{p.indexLabel}</span>
                  <span className={`${styles.catName} line-clamp-1`}>{p.name}</span>
                  <span className={styles.catCount}>
                    {p.offerPrice > 0 ? `₹${p.offerPrice}` : ""}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

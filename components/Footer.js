"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ShieldCheck, Mail, Phone, MapPin, FileText, CheckCircle2 } from "lucide-react";
import { categories, matchesProductCategory } from "@/lib/categories";

export default function Footer() {
  const pathname = usePathname();
  const [activeCategories, setActiveCategories] = useState(categories);

  useEffect(() => {
    let mounted = true;
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (!mounted || !Array.isArray(data?.products)) return;
        const prods = data.products;
        const withProducts = categories.filter((cat) =>
          prods.some((p) => matchesProductCategory(p, cat.name))
        );
        if (withProducts.length > 0) {
          setActiveCategories(withProducts);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // Hide footer on auth pages
  if (pathname === "/status/login" || pathname === "/login" || pathname === "/signup" || pathname === "/forgot-password") {
    return null;
  }

  return (
    <footer className="bg-[#23452F] border-t border-[#F5EDDC]/15 text-[#F5EDDC]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Column 1: Brand info */}
          <div className="space-y-3.5">
            <Link href="/" className="flex items-center">
              <Image
                src="/images/logo.png"
                alt="Green Fibre Logo"
                width={190}
                height={56}
                className="h-12 sm:h-14 w-auto max-w-[190px] object-contain flex-shrink-0"
              />
            </Link>
            <p className="text-xs text-[#F5EDDC]/85 leading-relaxed max-w-sm">
              Converting agricultural rice-husk crop stubble into durable, certified food-safe tableware and premium custom-branded corporate gifts.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-medium bg-[#FCF8EF]/10 text-[#F5EDDC] border border-[#F5EDDC]/20">
                100% BPA-Free
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-medium bg-[#FCF8EF]/10 text-[#F5EDDC] border border-[#F5EDDC]/20">
                Made in India
              </span>
            </div>
          </div>

          {/* Column 2: Product Collections */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold text-[#F5EDDC] uppercase tracking-wider">
              Product Collections
            </h3>
            <ul className="space-y-2.5 text-xs text-[#F5EDDC]/85">
              {activeCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="hover:text-white transition-colors duration-300"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Wholesale & Bulk Supply */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold text-[#F5EDDC] uppercase tracking-wider">
              Wholesale &amp; Bulk Supply
            </h3>
            <ul className="space-y-2.5 text-xs text-[#F5EDDC]/85">
              {activeCategories.map((cat) => (
                <li key={`wholesale-${cat.slug}`}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="hover:text-white transition-colors duration-300 font-medium"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/story" className="hover:text-white transition-colors duration-300">
                  Our Story
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Direct B2B Sales Desk */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold text-[#F5EDDC] uppercase tracking-wider">
              Direct B2B Sales Desk
            </h3>
            <div className="space-y-2.5 text-xs text-[#F5EDDC]/85 leading-relaxed">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#F5EDDC]/70 flex-shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#F5EDDC] block">Office Address:</strong>
                  Plot no: 334, Udyog Kendra 2, Ecotech III, Greater Noida, Uttar Pradesh 201306
                </span>
              </div>
              <div className="pt-1.5 text-[#F5EDDC]/90 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#F5EDDC]/70 flex-shrink-0" />
                  <span>
                    Email:{" "}
                    <a
                      href="mailto:info@greenfibre.org"
                      className="font-bold text-[#F5EDDC] hover:text-white underline transition-colors duration-300"
                    >
                      info@greenfibre.org
                    </a>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#F5EDDC]/70 flex-shrink-0" />
                  <span>
                    Direct Phone:{" "}
                    <a
                      href="tel:+919217328777"
                      className="font-bold text-[#F5EDDC] hover:text-white underline transition-colors duration-300"
                    >
                      +91 92173 28777
                    </a>
                  </span>
                </div>
                <div>
                  WhatsApp:{" "}
                  <a
                    href="https://wa.me/919217988874"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#F5EDDC] hover:text-white underline transition-colors duration-300"
                  >
                    +91 92179 88874
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} Green Fibre &bull; Powered by Charvik Moulds and Product Private Limited.
          </div>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-slate-800 hover:underline">
              Terms &amp; Conditions
            </Link>
            <span>&bull;</span>
            <Link href="/privacy" className="hover:text-slate-800 hover:underline">
              Privacy &amp; Replacements
            </Link>
            <span>&bull;</span>
            <span>Made in India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

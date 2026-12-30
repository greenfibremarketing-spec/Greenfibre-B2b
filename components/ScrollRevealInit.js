"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollRevealInit() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const targets = Array.from(document.querySelectorAll("main section"));
    if (targets.length === 0) return;

    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("gf-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("gf-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );

    targets.forEach((el, idx) => {
      if (idx === 0) {
        // Keep above-the-fold hero immediately visible
        el.classList.add("gf-visible");
        return;
      }
      el.classList.add("gf-fade-section");
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}

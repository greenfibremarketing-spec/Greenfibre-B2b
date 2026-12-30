"use client";

import { useState } from "react";
import { ArrowRight, Leaf } from "lucide-react";
import { optimizeImageUrl, getImageSrcSet } from "@/lib/imageOptimization";

const DINING_SET_IMAGE =
  "https://res.cloudinary.com/dsebrpcyz/image/upload/v1790683973/Eco-Dining_set-8_v0ygzy.webp";
const PLANTER_CUPS_IMAGE =
  "https://res.cloudinary.com/dsebrpcyz/image/upload/v1790857481/Eco-Friendly_Ribbed_Pots_with_Plants_and_Peat_Discs_eci3q7.webp";

const USE_CASES = [
  {
    id: "offices",
    title: "Offices",
    description: "Plates, bowls, cups and cutlery for the pantry, lunch room and meetings.",
    chips: ["Pantry", "Lunch room", "Meetings"]
  },
  {
    id: "cafes-restaurants",
    title: "Cafes and restaurants",
    description: "Serveware for dine-in and takeaway orders.",
    chips: ["Dine-in", "Takeaway"]
  },
  {
    id: "hotels-catering",
    title: "Hotels and catering",
    description: "Tableware for buffets, banquets and events with large guest counts.",
    chips: ["Buffets", "Banquets", "Events"]
  },
  {
    id: "homes",
    title: "Homes",
    description: "Everyday meals, family gatherings and parties.",
    chips: ["Daily meals", "Gatherings", "Parties"]
  },
  {
    id: "gifting",
    title: "Gifting",
    description: "Branded sets for corporate gifts and festival hampers.",
    chips: ["Corporate gifts", "Festival hampers"]
  }
];

export default function GreeneryShowcase() {
  const [activeTabId, setActiveTabId] = useState("offices");

  const activeTab = USE_CASES.find((tab) => tab.id === activeTabId) || USE_CASES[0];

  const handleKeyDown = (e, index) => {
    let nextIndex = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      nextIndex = (index + 1) % USE_CASES.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      nextIndex = (index - 1 + USE_CASES.length) % USE_CASES.length;
    }

    if (nextIndex !== null) {
      const nextTab = USE_CASES[nextIndex];
      setActiveTabId(nextTab.id);
      const nextBtn = document.getElementById(`tab-${nextTab.id}`);
      if (nextBtn) nextBtn.focus();
    }
  };

  return (
    <div className="w-full py-6 sm:py-10">
      {/* 1) Top Area: 2 Columns */}
      <div className="grid grid-cols-1 min-[860px]:grid-cols-[1fr_1.15fr] gap-8 lg:gap-12 items-center">
        {/* LEFT COLUMN */}
        <div className="space-y-6">
          <div className="space-y-3.5">
            <h2 className="text-[clamp(1.85rem,3.6vw,3rem)] font-extrabold text-slate-900 tracking-[-0.025em] leading-[1.1]">
              Tableware for everyday use
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-[46ch] leading-relaxed">
              Plain, natural tableware for the places you eat every day. Plates, bowls, cups and cutlery with a soft, earthy finish that suits any table.
            </p>
          </div>

          {/* Row of 4 small rounded pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {["Plates", "Bowls", "Cups", "Cutlery"].map((item) => (
              <span
                key={item}
                className="px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200/70"
              >
                {item}
              </span>
            ))}
          </div>

          {/* Short list of 3 points */}
          <div className="space-y-4 pt-1">
            <div className="flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-700 mt-1.5 flex-shrink-0" />
              <div className="space-y-0.5">
                <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                  Rice husk and bamboo fibre
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  A natural fibre material, simple and light for daily use.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-700 mt-1.5 flex-shrink-0" />
              <div className="space-y-0.5">
                <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                  Natural look
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Soft, earthy finish that sits well on any table.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-700 mt-1.5 flex-shrink-0" />
              <div className="space-y-0.5">
                <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                  Light to carry
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Easy to use at home, office and events.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN ("Premium Editorial Bento Gallery") */}
        <div className="w-full">
          <div className="bg-white p-2.5 sm:p-3.5 rounded-[28px] shadow-[0_20px_50px_-12px_rgba(15,23,42,0.10)] border border-slate-200/80">
            <div className="grid grid-cols-[1.55fr_1fr] gap-2.5 sm:gap-3.5 items-stretch">
              {/* Left: Full 1:1 Dining Set Box Image (zero cropping) */}
              <div className="relative aspect-square rounded-[20px] overflow-hidden bg-slate-50 group">
                <img
                  src={optimizeImageUrl(DINING_SET_IMAGE, { width: 640, quality: "auto", format: "auto" })}
                  srcSet={getImageSrcSet(DINING_SET_IMAGE, [320, 480, 640, 840])}
                  sizes="(max-width: 640px) 60vw, 380px"
                  alt="Natural fibre tableware box set"
                  width={380}
                  height={380}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 via-black/10 to-transparent pointer-events-none" />
                <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 bg-white/92 backdrop-blur-md text-slate-900 text-[10px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1 rounded-full shadow-sm border border-white/70">
                  Natural fibre tableware
                </div>
              </div>

              {/* Right: Stacked Planter/Cups 1:1 Image + Sleek Emerald Accent Card */}
              <div className="flex flex-col gap-2.5 sm:gap-3.5">
                <div className="relative aspect-square rounded-[20px] overflow-hidden bg-slate-50 group">
                  <img
                    src={optimizeImageUrl(PLANTER_CUPS_IMAGE, { width: 360, quality: "auto", format: "auto" })}
                    srcSet={getImageSrcSet(PLANTER_CUPS_IMAGE, [180, 280, 380])}
                    sizes="(max-width: 640px) 35vw, 240px"
                    alt="Rice husk and bamboo fibre cups and planters"
                    width={240}
                    height={240}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>

                <div className="flex-1 rounded-[20px] bg-brand-50 border border-brand-200/80 text-slate-900 p-3 sm:p-4 flex flex-col justify-between">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center">
                    <Leaf className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-700" />
                  </div>
                  <div className="space-y-0.5 pt-2">
                    <div className="text-[11px] sm:text-xs font-bold tracking-tight text-slate-900 leading-snug">
                      Rice Husk &amp; Bamboo
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-slate-600 leading-tight">
                      Soft, earthy finish
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2) "Where you can use it" interactive block (margin-top 72px) */}
      <div className="mt-12 sm:mt-[72px]">
        <div className="bg-white border border-slate-200/90 rounded-[28px] overflow-hidden shadow-sm grid grid-cols-1 min-[860px]:grid-cols-[1fr_1.3fr]">
          {/* LEFT: Tabs List */}
          <div
            role="tablist"
            aria-label="Where you can use it categories"
            className="p-3 border-b min-[860px]:border-b-0 min-[860px]:border-r border-slate-200 flex flex-row min-[860px]:flex-col gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap min-[860px]:whitespace-normal"
          >
            {USE_CASES.map((tab, idx) => {
              const isActive = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTabId(tab.id)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className={`px-5 py-3.5 sm:py-4 rounded-2xl text-left text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 flex-shrink-0 min-[860px]:w-full ${
                    isActive
                      ? "bg-emerald-50 text-emerald-900 font-bold border border-emerald-200/70"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent"
                  }`}
                >
                  {tab.title}
                </button>
              );
            })}
          </div>

          {/* RIGHT: Content Panel */}
          <div
            id={`panel-${activeTab.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab.id}`}
            className="p-6 sm:p-9 min-[860px]:p-[44px] flex flex-col justify-center space-y-5"
          >
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {activeTab.title}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                {activeTab.description}
              </p>
            </div>

            {/* Outlined chips (1px border, radius 10px) */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {activeTab.chips.map((chip) => (
                <span
                  key={chip}
                  className="border border-slate-300 rounded-[10px] px-3 py-1 text-xs sm:text-sm font-medium text-slate-700 bg-slate-50/70"
                >
                  {chip}
                </span>
              ))}
            </div>

            {/* Green "Request a quote" button */}
            <div className="pt-2">
              <a
                href={`https://wa.me/919217988874?text=${encodeURIComponent(
                  `Hi Green Fibre Team, I would like to request a quote for tableware (${activeTab.title}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-[22px] py-3 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-xs sm:text-sm rounded-[12px] shadow-sm hover:shadow transition-all duration-200 cursor-pointer"
              >
                <span>Request a quote</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

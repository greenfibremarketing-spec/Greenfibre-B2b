"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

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
    <div className="max-w-[1180px] mx-auto py-[44px] px-[18px] min-[860px]:py-[64px] min-[860px]:px-[24px]">
      {/* 1) Top Area: 2 Columns */}
      <div className="grid grid-cols-1 min-[860px]:grid-cols-[1fr_1.15fr] gap-10 items-center">
        {/* LEFT COLUMN */}
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="section-title text-slate-900">
              Tableware for everyday use
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-[44ch] leading-relaxed">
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

        {/* RIGHT COLUMN ("stage") */}
        <div className="relative pt-4 min-[860px]:pt-0">
          <div className="relative rounded-[32px] p-5 sm:p-[28px] min-h-[380px] sm:min-h-[440px] min-[860px]:min-h-[480px] bg-[#0f5132] flex items-center justify-center shadow-md">
            {/* White pill tag at top-right inside stage */}
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 bg-white text-slate-800 text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full shadow-sm z-10">
              Natural fibre tableware
            </div>

            {/* Main tableware box-set image, full width, square, object-fit cover, border-radius 22px */}
            <div className="relative w-full aspect-square rounded-[22px] overflow-hidden shadow-inner">
              <Image
                src="https://res.cloudinary.com/dsebrpcyz/image/upload/v1790683973/Eco-Dining_set-8_v0ygzy.webp"
                alt="Natural fibre tableware box set"
                fill
                sizes="(max-width: 860px) 100vw, 550px"
                className="object-cover"
                loading="lazy"
              />
            </div>

            {/* Rice husk planter/cups smaller square tile overlapping bottom-left corner */}
            <div className="absolute -left-2 -bottom-2 min-[860px]:-left-7 min-[860px]:-bottom-7 w-[34%] aspect-square rounded-[20px] overflow-hidden border-[6px] border-slate-100 shadow-xl z-20">
              <Image
                src="https://res.cloudinary.com/dsebrpcyz/image/upload/v1790857481/Eco-Friendly_Ribbed_Pots_with_Plants_and_Peat_Discs_eci3q7.webp"
                alt="Rice husk and bamboo fibre cups and planters"
                fill
                sizes="(max-width: 860px) 130px, 200px"
                className="object-cover"
                loading="lazy"
              />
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

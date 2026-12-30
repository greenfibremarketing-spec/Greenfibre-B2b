import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { optimizeImageUrl, getImageSrcSet } from "@/lib/imageOptimization";
import styles from "./OccasionGifting.module.css";

const OCCASIONS = [
  {
    id: "welcome-kits",
    name: "Welcome Kits",
    tag: "For new joiners",
    description: "Make day one memorable with a branded onboarding kit that new hires keep using.",
    inclusions: ["Wheat-Straw Bottle", "Coffee Mug", "Welcome Card", "Branded Sleeve"],
    image: "https://res.cloudinary.com/dsebrpcyz/image/upload/v1798545121/Corporate_welcome_kit_with_bottle_and_mug_yewpmk.webp"
  },
  {
    id: "festive-gifting",
    name: "Festive Gifting",
    tag: "Diwali, Christmas & New Year",
    description: "Seasonal hampers in festive, plastic-free packaging, ready for bulk dispatch.",
    inclusions: ["Mug & Coaster Set", "Festive Gift Box", "Thank-You Card", "Printed Sleeve"],
    image: "https://res.cloudinary.com/dsebrpcyz/image/upload/v1798545129/Festive_Green_Fibre_Gift_Box_fkpwfg.webp"
  },
  {
    id: "appreciation-milestones",
    name: "Appreciation & Milestones",
    tag: "Recognise great work",
    description: "Everyday gifts and keepsakes that celebrate great work and years of service.",
    inclusions: ["Travel Tumbler", "Name-Engraved Mug", "Planter Pot", "Congratulations Card"],
    image: "https://res.cloudinary.com/dsebrpcyz/image/upload/v1798545121/Large_Tulsi_Planter_and_Milestone_Mug_yeu2ol.webp"
  },
  {
    id: "client-corporate",
    name: "Client & Corporate Gifting",
    tag: "Leave a lasting impression",
    description: "Premium sets that carry your brand into your clients' offices and homes.",
    inclusions: ["Executive Hamper", "Insulated Flask", "Premium Box", "Thank-You Card"],
    image: "https://res.cloudinary.com/dsebrpcyz/image/upload/v1798545210/Premium_executive_gift_hamper_menp4x.png"
  },
  {
    id: "events-conferences",
    name: "Events & Conferences",
    tag: "Delegate kits in bulk",
    description: "Co-branded kits for large audiences, packed and delivered to your venue.",
    inclusions: ["Sipper Cup", "Coaster Set", "Event Printed Sleeve", "Welcome Card"],
    image: "https://res.cloudinary.com/dsebrpcyz/image/upload/v1798545206/Conference_delegate_kit_with_classic_mug_z0nngo.webp"
  },
  {
    id: "weddings-return-gifts",
    name: "Weddings & Return Gifts",
    tag: "Eco-friendly favours",
    description: "Elegant, useful favours that guests will keep long after the celebration.",
    inclusions: ["Fluted Cup Planter", "Coaster Set", "Personalised Tag", "Mini Gift Box"],
    image: "https://res.cloudinary.com/dsebrpcyz/image/upload/v1798545213/Elegant_Wedding_Favour_Set_with_Planter_sbolzu.webp"
  }
];

export default function OccasionGifting() {
  return (
    <section className={styles.section} aria-label="Occasion-Based Gifting">
      <div className={styles.container}>
        {/* Header — matching Featured Products for Bulk Orders */}
        <header className="flex items-end justify-between gap-3 mb-4 sm:mb-7">
          <div className="min-w-0">
            <div className="badge-green mb-1.5 sm:mb-2">
              Curated Gifting
            </div>
            <h2 className="text-[clamp(18px,5.3vw,22px)] sm:text-2xl md:text-3xl font-extrabold text-[#23452F] tracking-tight leading-tight whitespace-nowrap">
              Occasion-Based Gifting
            </h2>
          </div>

          <Link
            href="/contact"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold text-[#F5EDDC] bg-[#23452F] hover:bg-[#2F5A3E] border border-[#23452F] shadow-2xs transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 flex-shrink-0"
          >
            <span>Request Custom Quote</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F5EDDC]" />
          </Link>
        </header>

        {/* 6-Card Full-Width Grid */}
        <div className={styles.grid}>
          {OCCASIONS.map((occ, idx) => {
            const numLabel = String(idx + 1).padStart(2, "0");
            const whatsappHref = `https://wa.me/919217988874?text=${encodeURIComponent(
              `Hi Green Fibre Team, I would like to request a quote for ${occ.name}.`
            )}`;

            return (
              <a
                key={occ.id}
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={occ.name}
                className={styles.card}
              >
                <div className={styles.imageFrame}>
                  {occ.image ? (
                    <img
                      src={optimizeImageUrl(occ.image, { width: 720, quality: "auto", format: "auto" })}
                      srcSet={getImageSrcSet(occ.image, [360, 540, 720, 960])}
                      sizes="(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 33vw"
                      alt={occ.name}
                      loading="lazy"
                      decoding="async"
                      className={styles.image}
                    />
                  ) : null}
                  <span className={styles.cardTag}>{occ.tag}</span>
                </div>

                <div className={styles.cardContent}>
                  <div className={styles.titleRow}>
                    <span className={styles.cardNum}>{numLabel}</span>
                    <span className={styles.cardName}>{occ.name}</span>
                    <span className={styles.cardArrow} aria-hidden="true">→</span>
                  </div>

                  <div className={styles.cardDetails}>
                    <p className={styles.cardDesc}>{occ.description}</p>
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* Mobile-only full-width CTA below cards */}
        <div className="sm:hidden mt-4">
          <Link
            href="/contact"
            className="flex w-full items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-[#F5EDDC] bg-[#23452F] hover:bg-[#2F5A3E] border border-[#23452F] shadow-2xs transition-all duration-300 ease-out active:scale-[0.99]"
          >
            <span>Request Custom Quote</span>
            <ArrowRight className="w-4 h-4 text-[#F5EDDC]" />
          </Link>
        </div>
      </div>
    </section>
  );
}

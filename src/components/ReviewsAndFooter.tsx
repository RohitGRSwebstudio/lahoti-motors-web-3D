import { ExternalLink, MapPin, Phone, Clock, Star } from 'lucide-react';
import { CUSTOMER_REVIEWS, DEALERSHIP_INFO } from '../data/arenaCatalog';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface Props {
  onBookTestDrive: () => void;
}

export function ReviewsAndFooter({ onBookTestDrive }: Props) {
  const reviewsReveal = useScrollReveal<HTMLElement>(0.1);
  const visitReveal = useScrollReveal<HTMLDivElement>(0.1);

  return (
    <>
      {/* Verified Bidar Customer Stories */}
      <section
        ref={reviewsReveal.ref}
        id="reviews"
        className={`reveal mx-auto max-w-[1440px] px-6 pb-20 lg:px-10 lg:pb-28 ${reviewsReveal.visible ? 'is-visible' : ''}`}
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#0B0D11]/10 pb-7 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#C5A47E]">
              VERIFIED OWNERS <span className="mx-2 text-[#0B0D11]/20">·</span> BIDAR
            </p>
            <h2 className="font-display mt-3 text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold tracking-[-0.03em] text-[#0B0D11]">
              Stories from the Showroom
            </h2>
          </div>
          <p className="text-[13px] text-[#0B0D11]/55">Serving families across Bidar, Gulbarga &amp; Yadgir</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {CUSTOMER_REVIEWS.map((rev, idx) => (
            <article
              key={rev.id}
              className="flex flex-col justify-between border border-[#0B0D11]/[0.08] bg-white p-7 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#0B0D11]/20 hover:shadow-museum"
              style={{
                opacity: reviewsReveal.visible ? 1 : 0,
                transform: reviewsReveal.visible ? 'translateY(0)' : 'translateY(18px)',
                transitionDelay: `${idx * 70}ms`,
              }}
            >
              <div>
                <div className="flex items-center gap-0.5 text-[#C5A47E]" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-5 text-[14px] leading-[1.68] text-[#0B0D11]/70">
                  “{rev.quote}”
                </p>
              </div>
              <div className="mt-7 border-t border-[#0B0D11]/[0.06] pt-4">
                <p className="font-display text-[15px] font-semibold text-[#0B0D11]">{rev.name}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[#0B0D11]/50">
                  {rev.carBought} · {rev.locality}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Deep Obsidian Landmark Section & Refined Footer */}
      <footer id="visit" className="no-print bg-[#0B0D11] text-[#F9F8F6]">
        <div
          ref={visitReveal.ref}
          className={`reveal mx-auto max-w-[1440px] px-6 py-20 lg:px-10 lg:py-24 ${visitReveal.visible ? 'is-visible' : ''}`}
        >
          <div className="grid grid-cols-1 items-end gap-12 border-b border-white/10 pb-16 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#C5A47E]">
                FLAGSHIP SHOWROOM <span className="mx-2 text-white/25">·</span> NAUBAD ROAD, BIDAR
              </p>
              <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F9F8F6]">
                Lahoti Motors ARENA
              </h2>

              <div className="mt-8 grid grid-cols-1 gap-7 text-[14px] text-white/75 sm:grid-cols-3">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A47E]" />
                  <div>
                    <p className="font-medium text-[#F9F8F6]">{DEALERSHIP_INFO.addressLine1}</p>
                    <p>{DEALERSHIP_INFO.addressLine2}</p>
                    <p>{DEALERSHIP_INFO.city}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A47E]" />
                  <div>
                    <p className="font-medium text-[#F9F8F6]">{DEALERSHIP_INFO.salesPhone}</p>
                    <p>Enquiry: {DEALERSHIP_INFO.enquiryPhone}</p>
                    <p>Service: {DEALERSHIP_INFO.servicePhone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A47E]" />
                  <div>
                    <p className="font-medium text-[#F9F8F6]">Open Daily</p>
                    <p>{DEALERSHIP_INFO.hours}</p>
                    <p className="text-white/50">{DEALERSHIP_INFO.serviceHours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:flex-col lg:items-end">
              <a
                href={DEALERSHIP_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 bg-[#F9F8F6] px-7 py-4 text-[13px] font-semibold tracking-[0.02em] text-[#0B0D11] transition-colors hover:bg-[#C5A47E] lg:w-72"
              >
                Google Maps Directions
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={onBookTestDrive}
                className="inline-flex w-full items-center justify-center border border-white/25 bg-transparent px-7 py-4 text-[13px] font-semibold tracking-[0.02em] text-[#F9F8F6] transition-colors hover:border-[#C5A47E] hover:text-[#C5A47E] lg:w-72"
              >
                Book Doorstep Test Drive
              </button>
            </div>
          </div>

          {/* Quiet Legal & Studio Credit */}
          <div className="flex flex-col items-center justify-between gap-4 pt-8 text-center sm:flex-row sm:text-left">
            <div className="text-[12px] text-white/50">
              <span className="font-display font-bold tracking-[0.12em] text-[#F9F8F6]">LAHOTI MOTORS</span>
              <span className="mx-2 text-white/20">·</span>
              <span>Bidar, Gulbarga &amp; Yadgir</span>
            </div>
            <p className="text-[12px] text-white/55">
              Designed &amp; Engineered by{' '}
              <a
                href="https://rohitgrs.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#F9F8F6] underline decoration-[#C5A47E] underline-offset-4 transition-colors hover:text-[#C5A47E]"
              >
                ROHIT GRS Web Studio
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

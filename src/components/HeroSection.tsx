import { ArrowRight, PackageCheck } from 'lucide-react';
import { HERO_IMAGE, STORE_INFO } from '../data/frames';

interface HeroSectionProps {
  onOpenTracker: () => void;
}

export function HeroSection({ onOpenTracker }: HeroSectionProps) {
  return (
    <section id="top" className="border-b border-[#E5E7EB] bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left editorial column */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#4B5563]">
                D.H.A Phase 6, Karachi · Optical &amp; Sun Atelier
              </p>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#111315] leading-[1.12] [text-wrap:balance]">
                Architectural eyewear, precision fitted in Karachi.
              </h1>

              <p className="text-[15px] sm:text-base text-[#4B5563] leading-relaxed max-w-md">
                Explore Italian acetate and Japanese titanium frames curated at
                Specs Studio. Filter effortlessly by silhouette and material,
                and follow every prescription order live from bench to doorstep.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <a
                  href="#frames"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162D4A] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Frames</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onOpenTracker}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-[#111315] bg-[#F4F5F6] border border-[#E5E7EB] rounded-lg hover:bg-[#E5E7EB]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PackageCheck
                    className="w-4 h-4 text-[#1E3A5F]"
                    aria-hidden="true"
                  />
                  <span>Track Live Order</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 text-xs text-[#4B5563]">
              <span>{STORE_INFO.shortAddress}</span>
              <a
                href={STORE_INFO.phoneHref}
                className="font-mono font-medium text-[#1E3A5F] hover:underline underline-offset-4 whitespace-nowrap"
              >
                {STORE_INFO.phoneDisplay}
              </a>
            </div>
          </div>

          {/* Right studio photograph */}
          <div className="lg:col-span-7">
            <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] rounded-xl overflow-hidden bg-[#F4F5F6] border border-[#E5E7EB]">
              <img
                src={HERO_IMAGE}
                alt="Minimalist black titanium and crystal acetate optical frames on travertine and brushed steel at Specs Studio"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column service strip below hero split */}
        <div className="mt-10 pt-8 border-t border-[#E5E7EB] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-sm font-semibold text-[#111315]">
              Custom Optical Lab
            </p>
            <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">
              Single vision anti-glare, 420nm blue-light shield, and polarized
              sun lenses edged in-house.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#111315]">
              Free Nationwide Courier
            </p>
            <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">
              Complimentary insured delivery across Pakistan on orders above PKR
              12,000.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#111315]">
              Cash on Delivery &amp; Studio Pickup
            </p>
            <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">
              Pay at your doorstep or collect with custom nose-pad fitting in
              D.H.A Phase 6.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#111315]">
              Real-Time Bench Tracking
            </p>
            <p className="mt-1 text-xs text-[#4B5563] leading-relaxed">
              Live status updates from prescription edging to Karachi &amp;
              national dispatch.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

import { Clock, MapPin, Phone } from 'lucide-react';
import { STORE_INFO } from '../data/frames';

interface StudioVisitSectionProps {
  onOpenTracker: () => void;
}

export function StudioVisitSection({ onOpenTracker }: StudioVisitSectionProps) {
  return (
    <section
      id="studio"
      className="py-12 sm:py-16 bg-[#F4F5F6] border-t border-[#E5E7EB]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-medium text-[#1E3A5F]">
              Flagship Optical Atelier
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111315] [text-wrap:balance]">
              Visit Specs Studio in D.H.A Phase 6, Karachi.
            </h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Every online frame is backed by in-person optician support at
              Shahbaz Commercial Area—from digital pupillary distance checks to
              custom nose-pad calibration and same-day lens edging.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white p-6 sm:p-8 rounded-xl border border-[#E5E7EB]">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
                <MapPin className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />
                <span>Studio Address</span>
              </div>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                {STORE_INFO.address}
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
                  <Phone className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />
                  <span>Direct Optician Line</span>
                </div>
                <a
                  href={STORE_INFO.phoneHref}
                  className="inline-block font-mono text-base font-semibold text-[#111315] hover:text-[#1E3A5F] hover:underline underline-offset-4"
                >
                  {STORE_INFO.phoneDisplay}
                </a>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
                  <Clock className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />
                  <span>Studio Hours</span>
                </div>
                <p className="text-xs text-[#4B5563]">{STORE_INFO.hours}</p>
              </div>
            </div>

            <div className="sm:col-span-2 pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#4B5563]">
                Placed an order online or in-store?
              </span>
              <button
                type="button"
                onClick={onOpenTracker}
                className="min-h-[40px] px-4 py-2 text-xs font-medium text-[#111315] bg-[#F4F5F6] border border-[#E5E7EB] rounded-lg hover:bg-[#E5E7EB] transition-colors cursor-pointer"
              >
                Open Real-Time Order Tracker
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

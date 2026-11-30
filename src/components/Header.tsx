import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  bagCount: number;
  activePage: 'store' | 'reviews';
  onNavigateStore: (hash?: string) => void;
  onNavigateReviews: () => void;
  onOpenBag: () => void;
  onOpenTracker: () => void;
}

export function Header({
  bagCount,
  activePage,
  onNavigateStore,
  onNavigateReviews,
  onOpenBag,
  onOpenTracker,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            if (activePage !== 'store') {
              e.preventDefault();
              onNavigateStore('#top');
            }
          }}
          className="font-display text-lg font-bold tracking-tight text-[#111315] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
        >
          Specs Studio
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5563]"
        >
          <a
            href="#frames"
            onClick={(e) => {
              if (activePage !== 'store') {
                e.preventDefault();
                onNavigateStore('#frames');
              }
            }}
            className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Frames
          </a>
          <a
            href="#reviews"
            onClick={(e) => {
              e.preventDefault();
              onNavigateReviews();
            }}
            aria-current={activePage === 'reviews' ? 'page' : undefined}
            className={`hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
              activePage === 'reviews' ? 'text-[#111315] font-semibold underline' : ''
            }`}
          >
            Reviews
          </a>
          <button
            type="button"
            onClick={onOpenTracker}
            className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Track Order
          </button>
          <a
            href="#studio"
            onClick={(e) => {
              if (activePage !== 'store') {
                e.preventDefault();
                onNavigateStore('#studio');
              }
            }}
            className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Karachi Studio
          </a>
        </nav>

        {/* Zone 3: Primary action + mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#111315] hover:bg-[#F4F5F6] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag (${bagCount} items)`}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-[38px] px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162D4A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#E5E7EB] bg-white px-4 py-3 flex flex-col gap-1"
        >
          <a
            href="#frames"
            onClick={(e) => {
              setMobileMenuOpen(false);
              if (activePage !== 'store') {
                e.preventDefault();
                onNavigateStore('#frames');
              }
            }}
            className="min-h-[44px] flex items-center text-sm font-medium text-[#111315] px-2 rounded-md hover:bg-[#F4F5F6]"
          >
            Browse Frames
          </a>
          <a
            href="#reviews"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              onNavigateReviews();
            }}
            className="min-h-[44px] flex items-center text-sm font-medium text-[#111315] px-2 rounded-md hover:bg-[#F4F5F6]"
          >
            Customer Reviews
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenTracker();
            }}
            className="min-h-[44px] flex items-center text-left text-sm font-medium text-[#111315] px-2 rounded-md hover:bg-[#F4F5F6] cursor-pointer"
          >
            Track Live Order
          </button>
          <a
            href="#studio"
            onClick={(e) => {
              setMobileMenuOpen(false);
              if (activePage !== 'store') {
                e.preventDefault();
                onNavigateStore('#studio');
              }
            }}
            className="min-h-[44px] flex items-center text-sm font-medium text-[#111315] px-2 rounded-md hover:bg-[#F4F5F6]"
          >
            D.H.A Phase 6 Studio
          </a>
        </nav>
      )}
    </header>
  );
}

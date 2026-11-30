import { STORE_INFO } from '../data/frames';

interface FooterProps {
  onNavigateStore: (hash?: string) => void;
  onNavigateReviews: () => void;
  onOpenTracker: () => void;
}

export function Footer({
  onNavigateStore,
  onNavigateReviews,
  onOpenTracker,
}: FooterProps) {
  return (
    <footer className="bg-white border-t border-[#E5E7EB] py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="font-display text-sm font-bold text-[#111315]">
            {STORE_INFO.name}
          </p>
          <p className="text-xs text-[#4B5563] max-w-md">
            {STORE_INFO.address} ·{' '}
            <a
              href={STORE_INFO.phoneHref}
              className="font-mono hover:text-[#111315] underline-offset-4 hover:underline"
            >
              {STORE_INFO.phoneDisplay}
            </a>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#4B5563]">
          <a
            href="#frames"
            onClick={(e) => {
              e.preventDefault();
              onNavigateStore('#frames');
            }}
            className="hover:text-[#111315]"
          >
            Frames
          </a>
          <a
            href="#reviews"
            onClick={(e) => {
              e.preventDefault();
              onNavigateReviews();
            }}
            className="hover:text-[#111315]"
          >
            Reviews
          </a>
          <button
            type="button"
            onClick={onOpenTracker}
            className="hover:text-[#111315] cursor-pointer"
          >
            Track Order
          </button>
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              onNavigateStore('#studio');
            }}
            className="hover:text-[#111315]"
          >
            Karachi Studio
          </a>
        </div>
      </div>
    </footer>
  );
}

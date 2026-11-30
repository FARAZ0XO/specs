import { useEffect, useState } from 'react';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ReviewsPage } from './components/ReviewsPage';
import { StudioVisitSection } from './components/StudioVisitSection';
import { LENS_OPTIONS } from './data/frames';
import type {
  CartItem,
  FrameProduct,
  LensOptionId,
  OrderRecord,
} from './types/eyewear';
import { calculateCartTotals } from './utils/pricing';

const CART_STORAGE_KEY = 'specs-studio-cart-v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [bagOpen, setBagOpen] = useState(false);

  const [detailState, setDetailState] = useState<{
    frame: FrameProduct | null;
    colorwayId?: string;
  }>({ frame: null });

  const [trackerState, setTrackerState] = useState<{
    open: boolean;
    order: OrderRecord | null;
  }>({
    open: false,
    order: null,
  });

  const [addedBanner, setAddedBanner] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<'store' | 'reviews'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#reviews'
      ? 'reviews'
      : 'store',
  );

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(window.location.hash === '#reviews' ? 'reviews' : 'store');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToReviews = () => {
    setActivePage('reviews');
    window.location.hash = 'reviews';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToStore = (hash = '#top') => {
    setActivePage('store');
    if (window.location.hash === '#reviews') {
      window.history.replaceState(null, '', hash);
    }
    requestAnimationFrame(() => {
      if (hash === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.querySelector(hash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      /* Ignore storage quota issues */
    }
  }, [cartItems]);

  useEffect(() => {
    if (!addedBanner) return;
    const timer = setTimeout(() => setAddedBanner(null), 3600);
    return () => clearTimeout(timer);
  }, [addedBanner]);

  const addFrameToBag = (
    frame: FrameProduct,
    colorwayId: string,
    lensOptionId: LensOptionId,
  ) => {
    const colorway =
      frame.colorways.find((c) => c.id === colorwayId) ?? frame.colorways[0];
    const lens =
      LENS_OPTIONS.find((l) => l.id === lensOptionId) ?? LENS_OPTIONS[0];
    const key = `${frame.id}__${colorway.id}__${lens.id}`;
    const unitPrice = frame.price + lens.priceAdd;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          key,
          frameId: frame.id,
          name: frame.name,
          sku: frame.sku,
          style: frame.style,
          material: frame.material,
          colorwayName: colorway.name,
          colorwayHex: colorway.hex,
          lensOptionId: lens.id,
          lensLabel: lens.label,
          unitPrice,
          quantity: 1,
          image: frame.image,
        },
      ];
    });

    setAddedBanner(`${frame.name} (${colorway.name}) added to bag.`);
  };

  const handleQuickAdd = (frame: FrameProduct, colorwayId: string) => {
    const defaultLens: LensOptionId =
      frame.category === 'Sunglasses'
        ? 'polarized-sun'
        : frame.category === 'Blue-Light'
          ? 'blue-light'
          : 'single-vision';
    addFrameToBag(frame, colorwayId, defaultLens);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleOrderCreated = (order: OrderRecord) => {
    setAddedBanner(null);
    setCartItems([]);
    setBagOpen(false);
    setTrackerState({ open: true, order });
  };

  const { itemCount } = calculateCartTotals(cartItems);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111315]">
      <Header
        bagCount={itemCount}
        activePage={activePage}
        onNavigateStore={navigateToStore}
        onNavigateReviews={navigateToReviews}
        onOpenBag={() => {
          setAddedBanner(null);
          setBagOpen(true);
        }}
        onOpenTracker={() => setTrackerState({ open: true, order: null })}
      />

      <main className="flex-1">
        {activePage === 'reviews' ? (
          <ReviewsPage
            onBackToStore={() => navigateToStore('#frames')}
            onInspectFrame={(frame) => setDetailState({ frame })}
          />
        ) : (
          <>
            <HeroSection
              onOpenTracker={() =>
                setTrackerState({ open: true, order: null })
              }
            />

            <CatalogSection
              onSelectFrame={(frame, colorwayId) =>
                setDetailState({ frame, colorwayId })
              }
              onQuickAdd={handleQuickAdd}
            />

            <StudioVisitSection
              onOpenTracker={() =>
                setTrackerState({ open: true, order: null })
              }
            />
          </>
        )}
      </main>

      <Footer
        onNavigateStore={navigateToStore}
        onNavigateReviews={navigateToReviews}
        onOpenTracker={() => setTrackerState({ open: true, order: null })}
      />

      {/* Non-intrusive bottom toast on Quick Add */}
      {addedBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-40 max-w-sm bg-[#111315] text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-4 text-xs"
        >
          <span>{addedBanner}</span>
          <button
            type="button"
            onClick={() => {
              setAddedBanner(null);
              setBagOpen(true);
            }}
            className="font-semibold text-[#93C5FD] hover:underline whitespace-nowrap cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}

      <ProductDetailModal
        frame={detailState.frame}
        initialColorwayId={detailState.colorwayId}
        onClose={() => setDetailState({ frame: null })}
        onAddToBag={addFrameToBag}
      />

      <CartCheckoutDrawer
        isOpen={bagOpen}
        items={cartItems}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onOrderCreated={handleOrderCreated}
      />

      <OrderTrackerModal
        isOpen={trackerState.open}
        initialOrder={trackerState.order}
        onClose={() =>
          setTrackerState((prev) => ({ ...prev, open: false }))
        }
      />
    </div>
  );
}

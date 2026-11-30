import { Check, MapPin, Phone, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STORE_INFO } from '../data/frames';
import type { DeliveryMode, OrderRecord } from '../types/eyewear';
import { getStageIndex, ORDER_STAGES } from '../utils/orderTracking';
import { formatPKR } from '../utils/pricing';

interface OrderTrackerModalProps {
  isOpen: boolean;
  initialOrder: OrderRecord | null;
  onClose: () => void;
}

export function OrderTrackerModal({
  isOpen,
  initialOrder,
  onClose,
}: OrderTrackerModalProps) {
  const [lookupInput, setLookupInput] = useState('');
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(
    initialOrder,
  );
  const [recentOrders, setRecentOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [streamConnected, setStreamConnected] = useState(false);
  const [updatingMode, setUpdatingMode] = useState(false);

  // Fetch recent orders whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (initialOrder) {
      setActiveOrder(initialOrder);
      setLookupInput(initialOrder.orderCode);
    }

    let cancelled = false;
    fetch('/api/orders')
      .then((res) => (res.ok ? res.json() : []))
      .then((data: OrderRecord[]) => {
        if (cancelled || !Array.isArray(data)) return;
        setRecentOrders(data);
        if (!initialOrder && data.length > 0) {
          setActiveOrder((prev) => {
            if (prev) return prev;
            setLookupInput(data[0].orderCode);
            return data[0];
          });
        }
      })
      .catch(() => {
        /* Handled cleanly by lookup UI */
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, initialOrder]);

  // Subscribe to real-time SSE stream for the currently tracked order
  useEffect(() => {
    if (!isOpen || !activeOrder?.orderCode) {
      setStreamConnected(false);
      return;
    }

    const code = activeOrder.orderCode;
    const source = new EventSource(
      `/api/orders/${encodeURIComponent(code)}/stream`,
    );

    source.onopen = () => {
      setStreamConnected(true);
    };

    source.addEventListener('order-update', (event) => {
      try {
        const updated = JSON.parse((event as MessageEvent).data) as OrderRecord;
        setActiveOrder(updated);
        setRecentOrders((prev) =>
          prev.map((o) => (o.orderCode === updated.orderCode ? updated : o)),
        );
      } catch {
        /* Ignore malformed event */
      }
    });

    source.onerror = () => {
      setStreamConnected(false);
    };

    return () => {
      source.close();
      setStreamConnected(false);
    };
  }, [isOpen, activeOrder?.orderCode]);

  if (!isOpen) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = lookupInput.trim();
    if (!query) return;

    setLoading(true);
    setLookupError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(query)}`);
      if (!res.ok) {
        setLookupError(
          `No order found matching "${query}". Try SS-1042, SS-1041, or your mobile number.`,
        );
        return;
      }
      const found = (await res.json()) as OrderRecord;
      setActiveOrder(found);
    } catch {
      setLookupError('Unable to reach order tracking service.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDeliveryMode = async (mode: DeliveryMode) => {
    if (!activeOrder || activeOrder.deliveryMode === mode) return;
    setUpdatingMode(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(activeOrder.orderCode)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deliveryMode: mode }),
        },
      );
      if (res.ok) {
        const updated = (await res.json()) as OrderRecord;
        setActiveOrder(updated);
      }
    } finally {
      setUpdatingMode(false);
    }
  };

  const currentStageIndex = activeOrder ? getStageIndex(activeOrder.stage) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracker-heading"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
    >
      <div className="bg-white w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-[#E5E7EB] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
          <div>
            <h2
              id="tracker-heading"
              className="font-display text-lg font-bold text-[#111315]"
            >
              Real-Time Order Tracking
            </h2>
            <p className="text-xs text-[#4B5563]">
              {streamConnected
                ? 'Live stream active · Updates appear automatically'
                : 'Enter your Specs Studio Order ID or phone number'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order tracker"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F4F5F6] hover:text-[#111315] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Lookup Form */}
          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="order-lookup-input" className="sr-only">
                Order ID or Phone Number
              </label>
              <input
                id="order-lookup-input"
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Order ID (e.g. SS-1042) or phone (0332 8454333)"
                className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm bg-[#F4F5F6] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] px-5 py-2 text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162D4A] cursor-pointer whitespace-nowrap"
            >
              {loading ? 'Checking...' : 'Track Order'}
            </button>
          </form>

          {/* Quick-switch recent orders */}
          {recentOrders.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#6B7280]">Recent orders:</span>
              {recentOrders.slice(0, 4).map((o) => {
                const selected = activeOrder?.orderCode === o.orderCode;
                return (
                  <button
                    key={o.orderCode}
                    type="button"
                    onClick={() => {
                      setActiveOrder(o);
                      setLookupInput(o.orderCode);
                      setLookupError(null);
                    }}
                    className={`min-h-[34px] px-3 py-1 font-mono rounded-md border cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                        : 'border-[#E5E7EB] bg-[#F4F5F6] text-[#111315] hover:border-[#9CA3AF]'
                    }`}
                  >
                    {o.orderCode}
                  </button>
                );
              })}
            </div>
          )}

          {lookupError && (
            <p className="text-xs font-medium text-red-600">{lookupError}</p>
          )}

          {/* Active Order Live Detail */}
          {activeOrder && (
            <div
              data-testid="active-order-panel"
              className="space-y-6 pt-2 border-t border-[#E5E7EB]"
            >
              {/* Summary Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#F4F5F6]">
                <div>
                  <div className="flex items-center gap-2.5 text-xs text-[#4B5563]">
                    <span className="font-mono font-semibold text-[#111315]">
                      {activeOrder.orderCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeOrder.customerName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#1E3A5F]">
                      {ORDER_STAGES[currentStageIndex]?.label}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#111315]">
                    Estimated Arrival: {activeOrder.estimatedArrival}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4B5563]">
                    {activeOrder.address}
                  </p>
                </div>

                {/* Live Delivery Preference Switcher (only before delivered) */}
                {activeOrder.stage !== 'delivered' && (
                  <div className="flex flex-col gap-1 shrink-0">
                    <span className="text-[11px] font-medium text-[#4B5563]">
                      Fulfillment Preference
                    </span>
                    <div className="inline-flex p-1 bg-white border border-[#E5E7EB] rounded-lg">
                      <button
                        type="button"
                        disabled={updatingMode}
                        onClick={() => handleToggleDeliveryMode('courier')}
                        className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
                          activeOrder.deliveryMode === 'courier'
                            ? 'bg-[#1E3A5F] text-white'
                            : 'text-[#4B5563]'
                        }`}
                      >
                        Courier
                      </button>
                      <button
                        type="button"
                        disabled={updatingMode}
                        onClick={() => handleToggleDeliveryMode('studio_pickup')}
                        className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
                          activeOrder.deliveryMode === 'studio_pickup'
                            ? 'bg-[#1E3A5F] text-white'
                            : 'text-[#4B5563]'
                        }`}
                      >
                        Studio Pickup
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 5-Stage Progress Stepper */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-[#111315]">
                  Live Optical Lab &amp; Dispatch Progress
                </h3>
                <ol className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {ORDER_STAGES.map((stageMeta, index) => {
                    const completed = index <= currentStageIndex;
                    const current = index === currentStageIndex;
                    return (
                      <li
                        key={stageMeta.stage}
                        className={`p-3 rounded-xl border transition-colors ${
                          current
                            ? 'border-[#1E3A5F] bg-[#1E3A5F]/[0.05]'
                            : completed
                              ? 'border-[#E5E7EB] bg-white'
                              : 'border-[#E5E7EB] bg-[#F9FAFB] opacity-65'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-[#6B7280] tabular-nums">
                            0{index + 1}
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center ${
                              completed
                                ? 'bg-[#1E3A5F] text-white'
                                : 'border border-[#D1D5DB] bg-white'
                            }`}
                          >
                            {completed && <Check className="w-3 h-3" />}
                          </span>
                        </div>
                        <p className="mt-2 text-xs font-semibold text-[#111315]">
                          {stageMeta.shortLabel}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Timeline Events & Order Items */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7 space-y-3">
                  <h3 className="text-xs font-semibold text-[#111315]">
                    Activity Log
                  </h3>
                  <ul className="space-y-3">
                    {[...activeOrder.events].reverse().map((ev, i) => (
                      <li
                        key={`${ev.stage}-${ev.timestamp}-${i}`}
                        className="pb-3 border-b border-[#E5E7EB] last:border-b-0"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-semibold text-[#111315]">
                            {ev.title}
                          </span>
                          <time className="font-mono text-[11px] text-[#6B7280] tabular-nums shrink-0">
                            {new Date(ev.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </time>
                        </div>
                        <p className="mt-0.5 text-xs text-[#4B5563]">
                          {ev.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5 space-y-3">
                  <h3 className="text-xs font-semibold text-[#111315]">
                    Order Summary
                  </h3>
                  <div className="p-4 rounded-xl border border-[#E5E7EB] space-y-2.5 text-xs">
                    {activeOrder.items.map((item, idx) => (
                      <div
                        key={`${item.sku}-${idx}`}
                        className="flex justify-between gap-2"
                      >
                        <div>
                          <p className="font-medium text-[#111315]">
                            {item.name} &times; {item.quantity}
                          </p>
                          <p className="text-[#4B5563]">
                            {item.colorwayName} · {item.lensLabel}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums text-[#111315] shrink-0">
                          {formatPKR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-[#E5E7EB] flex justify-between font-semibold text-[#111315]">
                      <span>Total</span>
                      <span className="font-mono tabular-nums">
                        {formatPKR(activeOrder.total)}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F4F5F6] space-y-1.5 text-xs text-[#4B5563]">
                    <p className="font-semibold text-[#111315]">
                      Need an urgent adjustment?
                    </p>
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#1E3A5F]" />
                      <span>{STORE_INFO.shortAddress}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 shrink-0 text-[#1E3A5F]" />
                      <a
                        href={STORE_INFO.phoneHref}
                        className="font-mono font-medium text-[#111315] hover:underline"
                      >
                        {STORE_INFO.phoneDisplay}
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

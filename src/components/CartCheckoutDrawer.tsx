import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { STORE_INFO } from '../data/frames';
import type {
  CartItem,
  DeliveryMode,
  OrderRecord,
  PaymentMethod,
} from '../types/eyewear';
import { validateCheckoutForm } from '../utils/orderTracking';
import { calculateCartTotals, formatPKR } from '../utils/pricing';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onOrderCreated: (order: OrderRecord) => void;
}

export function CartCheckoutDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onOrderCreated,
}: CartCheckoutDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Karachi');
  const [address, setAddress] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('courier');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (!isOpen) return null;

  const totals = calculateCartTotals(items, deliveryMode);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateCheckoutForm({
      customerName,
      phone,
      city,
      address,
      deliveryMode,
      paymentMethod,
    });

    if (!validation.valid) {
      setErrors(validation.errors as Record<string, string>);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          city,
          address,
          deliveryMode,
          paymentMethod,
          items: items.map((item) => ({
            name: item.name,
            sku: item.sku,
            colorwayName: item.colorwayName,
            lensLabel: item.lensLabel,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
          subtotal: totals.subtotal,
          shippingFee: totals.shippingFee,
          total: totals.total,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(data.error || 'Could not place order.');
      }

      const createdOrder = (await response.json()) as OrderRecord;
      setCustomerName('');
      setPhone('');
      setAddress('');
      onOrderCreated(createdOrder);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit order right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-heading"
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col border-l border-[#E5E7EB] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
          <div>
            <h2
              id="bag-heading"
              className="font-display text-lg font-bold text-[#111315]"
            >
              Shopping Bag
            </h2>
            <p className="text-xs text-[#4B5563] tabular-nums">
              {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F4F5F6] hover:text-[#111315] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-base font-semibold text-[#111315]">
                Your bag is currently empty
              </p>
              <p className="text-sm text-[#4B5563]">
                Select any frame from our catalog to begin.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 py-2 text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162D4A] cursor-pointer"
              >
                Browse Frames
              </button>
            </div>
          ) : (
            <>
              {/* Free Delivery Notice */}
              <div className="p-3 rounded-lg bg-[#F4F5F6] text-xs text-[#111315]">
                {totals.qualifiesForFreeShipping ? (
                  <span>
                    Complimentary insured courier delivery unlocked across
                    Pakistan.
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="font-mono tabular-nums">
                      {formatPKR(totals.amountToFreeShipping)}
                    </strong>{' '}
                    more for free nationwide courier delivery.
                  </span>
                )}
              </div>

              {/* Line Items */}
              <ul className="divide-y divide-[#E5E7EB]">
                {items.map((item) => (
                  <li key={item.key} className="py-4 flex gap-3.5">
                    <div className="w-12 h-12 rounded-lg bg-[#F4F5F6] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                      <span
                        className="w-5 h-5 rounded-full border border-black/15"
                        style={{ backgroundColor: item.colorwayHex }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#111315]">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#4B5563]">
                            {item.colorwayName} · {item.lensLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.name} from bag`}
                          className="p-1.5 text-[#6B7280] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#E5E7EB] rounded-lg">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.name}`}
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            className="w-9 h-9 inline-flex items-center justify-center text-[#4B5563] hover:text-[#111315] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.name}`}
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            className="w-9 h-9 inline-flex items-center justify-center text-[#4B5563] hover:text-[#111315] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-semibold text-[#111315] tabular-nums">
                          {formatPKR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Checkout Form */}
              <form
                id="checkout-form"
                onSubmit={handleSubmitOrder}
                noValidate
                className="pt-4 border-t border-[#E5E7EB] space-y-4"
              >
                <h3 className="font-display text-base font-semibold text-[#111315]">
                  Delivery &amp; Order Details
                </h3>

                {/* Delivery Mode */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDeliveryMode('courier');
                      if (paymentMethod === 'studio_pay') {
                        setPaymentMethod('cod');
                      }
                    }}
                    className={`min-h-[42px] px-3 py-2 text-xs font-medium rounded-lg border text-left cursor-pointer ${
                      deliveryMode === 'courier'
                        ? 'border-[#1E3A5F] bg-[#1E3A5F]/[0.05] text-[#111315]'
                        : 'border-[#E5E7EB] text-[#4B5563]'
                    }`}
                  >
                    Express Courier
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeliveryMode('studio_pickup');
                      setPaymentMethod('studio_pay');
                    }}
                    className={`min-h-[42px] px-3 py-2 text-xs font-medium rounded-lg border text-left cursor-pointer ${
                      deliveryMode === 'studio_pickup'
                        ? 'border-[#1E3A5F] bg-[#1E3A5F]/[0.05] text-[#111315]'
                        : 'border-[#E5E7EB] text-[#4B5563]'
                    }`}
                  >
                    DHA Phase 6 Pickup
                  </button>
                </div>

                {deliveryMode === 'studio_pickup' && (
                  <p className="text-xs text-[#4B5563] p-3 rounded-lg bg-[#F4F5F6]">
                    Pickup at: {STORE_INFO.address}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-medium text-[#111315] mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Omar Qureshi"
                    className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F]"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-medium text-[#111315] mb-1"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0332 8454333"
                    className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F]"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                  )}
                </div>

                {deliveryMode === 'courier' && (
                  <>
                    <div>
                      <label
                        htmlFor="checkout-city"
                        className="block text-xs font-medium text-[#111315] mb-1"
                      >
                        City
                      </label>
                      <input
                        id="checkout-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Karachi"
                        className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F]"
                      />
                      {errors.city && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.city}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-address"
                        className="block text-xs font-medium text-[#111315] mb-1"
                      >
                        Street Address
                      </label>
                      <input
                        id="checkout-address"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House / Apt, Street, Phase or Area"
                        className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F]"
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.address}
                        </p>
                      )}
                    </div>
                  </>
                )}

                <div>
                  <label
                    htmlFor="checkout-payment"
                    className="block text-xs font-medium text-[#111315] mb-1"
                  >
                    Payment Method
                  </label>
                  <select
                    id="checkout-payment"
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as PaymentMethod)
                    }
                    className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white focus:outline-none focus:border-[#1E3A5F]"
                  >
                    <option value="cod">Cash on Delivery (COD)</option>
                    <option value="card_on_delivery">
                      POS Card on Delivery (Karachi)
                    </option>
                    <option value="studio_pay">
                      Pay at D.H.A Phase 6 Studio
                    </option>
                  </select>
                </div>

                {submitError && (
                  <p className="text-xs text-red-600 font-medium">
                    {submitError}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {/* Footer Totals & Place Order CTA */}
        {items.length > 0 && (
          <div className="px-5 py-4 border-t border-[#E5E7EB] bg-white space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#4B5563]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatPKR(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Courier Shipping</span>
                <span className="font-mono tabular-nums">
                  {totals.shippingFee === 0
                    ? 'Free'
                    : formatPKR(totals.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#111315] pt-1">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatPKR(totals.total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full min-h-[46px] px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162D4A] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Confirming Order...' : 'Place Order & Track Live'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

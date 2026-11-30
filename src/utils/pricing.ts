import { STORE_INFO } from '../data/frames';
import type { CartItem, DeliveryMode } from '../types/eyewear';

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  amountToFreeShipping: number;
  qualifiesForFreeShipping: boolean;
}

export function formatPKR(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function calculateCartTotals(
  items: CartItem[],
  deliveryMode: DeliveryMode = 'courier',
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  if (items.length === 0) {
    return {
      itemCount: 0,
      subtotal: 0,
      shippingFee: 0,
      total: 0,
      amountToFreeShipping: STORE_INFO.freeShippingThreshold,
      qualifiesForFreeShipping: false,
    };
  }

  const qualifiesForFreeShipping =
    deliveryMode === 'studio_pickup' ||
    subtotal >= STORE_INFO.freeShippingThreshold;

  const shippingFee = qualifiesForFreeShipping
    ? 0
    : STORE_INFO.standardShippingFee;

  const amountToFreeShipping = Math.max(
    0,
    STORE_INFO.freeShippingThreshold - subtotal,
  );

  return {
    itemCount,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    amountToFreeShipping,
    qualifiesForFreeShipping,
  };
}

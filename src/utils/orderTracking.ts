import type {
  DeliveryMode,
  OrderRecord,
  OrderStage,
  PaymentMethod,
} from '../types/eyewear';

export interface OrderStageMeta {
  stage: OrderStage;
  label: string;
  shortLabel: string;
  description: (mode: DeliveryMode) => string;
}

export const ORDER_STAGES: OrderStageMeta[] = [
  {
    stage: 'confirmed',
    label: 'Order Confirmed',
    shortLabel: 'Confirmed',
    description: () =>
      'Order logged at Specs Studio DHA Phase 6 and queued for frame inspection.',
  },
  {
    stage: 'crafting',
    label: 'Lens Crafting & Edging',
    shortLabel: 'Lab Crafting',
    description: () =>
      'Digital edging, UV400 treatment, and ultrasonic frame alignment in our Karachi lab.',
  },
  {
    stage: 'quality_check',
    label: 'Optician Quality Check',
    shortLabel: 'QA Verified',
    description: () =>
      'PD centering, hinge tension, and anti-glare coat verification completed.',
  },
  {
    stage: 'out_for_delivery',
    label: 'Out for Delivery / Ready',
    shortLabel: 'In Transit',
    description: (mode) =>
      mode === 'studio_pickup'
        ? 'Ready for fitting & collection at Shop #3, 37-C Shahbaz Commercial, DHA Phase 6.'
        : 'Dispatched via express courier from DHA Phase 6 Karachi.',
  },
  {
    stage: 'delivered',
    label: 'Delivered',
    shortLabel: 'Delivered',
    description: (mode) =>
      mode === 'studio_pickup'
        ? 'Collected in person at Specs Studio DHA Phase 6.'
        : 'Delivered and signed at destination.',
  },
];

export function getStageIndex(stage: OrderStage): number {
  const index = ORDER_STAGES.findIndex((s) => s.stage === stage);
  return index === -1 ? 0 : index;
}

export function getNextOrderStage(stage: OrderStage): OrderStage | null {
  const idx = getStageIndex(stage);
  if (idx < 0 || idx >= ORDER_STAGES.length - 1) {
    return null;
  }
  return ORDER_STAGES[idx + 1].stage;
}

export interface CheckoutFormInput {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  deliveryMode: DeliveryMode;
  paymentMethod: PaymentMethod;
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormInput, string>>;
}

export function normalizePakistaniPhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, '');
}

export function validateCheckoutForm(
  input: CheckoutFormInput,
): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutFormInput, string>> = {};

  if (input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  }

  const digits = normalizePakistaniPhone(input.phone);
  if (!/^(\+92|0)?3\d{9}$/.test(digits)) {
    errors.phone = 'Enter a valid mobile number (e.g. 0332 8454333).';
  }

  if (input.deliveryMode === 'courier') {
    if (input.city.trim().length < 2) {
      errors.city = 'Enter your delivery city.';
    }
    if (input.address.trim().length < 8) {
      errors.address = 'Enter a complete street address for courier dispatch.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterOrdersByLookup(
  orders: OrderRecord[],
  query: string,
): OrderRecord | undefined {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return undefined;

  const normalizedPhone = normalizePakistaniPhone(trimmed);

  return orders.find((order) => {
    if (order.orderCode.toLowerCase() === trimmed) return true;
    const orderPhone = normalizePakistaniPhone(order.phone.toLowerCase());
    if (normalizedPhone.length >= 7 && orderPhone.includes(normalizedPhone)) {
      return true;
    }
    return false;
  });
}

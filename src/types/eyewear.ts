export type FrameCategory = 'Optical' | 'Sunglasses' | 'Blue-Light' | 'Kids';

export type FrameStyle =
  | 'Round'
  | 'Square'
  | 'Aviator'
  | 'Cat-Eye'
  | 'Geometric'
  | 'Rimless';

export type FrameMaterial =
  | 'Italian Acetate'
  | 'Japanese Titanium'
  | 'Stainless Steel'
  | 'TR-90 Ultralight'
  | 'Mixed Horn & Metal';

export type LensOptionId =
  | 'frame-only'
  | 'single-vision'
  | 'blue-light'
  | 'polarized-sun';

export interface LensOption {
  id: LensOptionId;
  label: string;
  description: string;
  priceAdd: number;
  defaultTint: LensTint;
}

export interface FrameColorway {
  id: string;
  name: string;
  hex: string;
  secondaryHex?: string;
  rimStyle: 'solid' | 'translucent' | 'tortoise' | 'brushed';
}

export interface FrameMeasurements {
  lensWidth: number;
  bridgeWidth: number;
  templeLength: number;
}

export interface FrameProduct {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: FrameCategory;
  style: FrameStyle;
  material: FrameMaterial;
  price: number;
  image?: string;
  tag?: string;
  faceShapes: string[];
  weightGrams: number;
  measurements: FrameMeasurements;
  description: string;
  colorways: FrameColorway[];
  inStock: boolean;
}

export interface CartItem {
  key: string;
  frameId: string;
  name: string;
  sku: string;
  style: FrameStyle;
  material: FrameMaterial;
  colorwayName: string;
  colorwayHex: string;
  lensOptionId: LensOptionId;
  lensLabel: string;
  unitPrice: number;
  quantity: number;
  image?: string;
}

export type LensTint = 'clear' | 'blue-light' | 'amber' | 'smoke';

export type OrderStage =
  | 'confirmed'
  | 'crafting'
  | 'quality_check'
  | 'out_for_delivery'
  | 'delivered';

export type DeliveryMode = 'courier' | 'studio_pickup';

export type PaymentMethod = 'cod' | 'card_on_delivery' | 'studio_pay';

export interface OrderTimelineEvent {
  stage: OrderStage;
  title: string;
  detail: string;
  timestamp: string;
}

export interface OrderItemSummary {
  name: string;
  sku: string;
  colorwayName: string;
  lensLabel: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderRecord {
  orderCode: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  deliveryMode: DeliveryMode;
  paymentMethod: PaymentMethod;
  items: OrderItemSummary[];
  subtotal: number;
  shippingFee: number;
  total: number;
  stage: OrderStage;
  estimatedArrival: string;
  createdAt: string;
  updatedAt: string;
  events: OrderTimelineEvent[];
}

export interface ReviewRecord {
  id: string;
  authorName: string;
  city: string;
  frameId: string;
  frameName: string;
  lensLabel: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
}


import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAME_CATALOG } from '../data/frames';
import { filterAndSortFrames, hasActiveFilters } from './catalogFilter';
import { calculateCartTotals, formatPKR } from './pricing';
import {
  filterOrdersByLookup,
  getNextOrderStage,
  getStageIndex,
  validateCheckoutForm,
} from './orderTracking';
import type { CartItem, OrderRecord } from '../types/eyewear';

test('catalogFilter filters by style, material, category, and search query', () => {
  const titaniumFrames = filterAndSortFrames(FRAME_CATALOG, {
    query: '',
    category: 'All',
    style: 'All',
    material: 'Japanese Titanium',
    sort: 'featured',
  });
  assert.ok(titaniumFrames.length >= 2);
  assert.ok(titaniumFrames.every((f) => f.material === 'Japanese Titanium'));

  const roundAcetate = filterAndSortFrames(FRAME_CATALOG, {
    query: '',
    category: 'All',
    style: 'Round',
    material: 'Italian Acetate',
    sort: 'featured',
  });
  assert.equal(roundAcetate.length, 1);
  assert.equal(roundAcetate[0].id, 'clifton-round');

  const queryMatch = filterAndSortFrames(FRAME_CATALOG, {
    query: 'aviator steel',
    category: 'All',
    style: 'All',
    material: 'All',
    sort: 'featured',
  });
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].id, 'shahbaz-aviator');

  const sortedAsc = filterAndSortFrames(FRAME_CATALOG, {
    query: '',
    category: 'All',
    style: 'All',
    material: 'All',
    sort: 'price-asc',
  });
  assert.ok(sortedAsc[0].price <= sortedAsc[sortedAsc.length - 1].price);

  assert.equal(
    hasActiveFilters({
      query: '',
      category: 'All',
      style: 'All',
      material: 'All',
      sort: 'featured',
    }),
    false,
  );
  assert.equal(
    hasActiveFilters({
      query: 'round',
      category: 'All',
      style: 'All',
      material: 'All',
      sort: 'featured',
    }),
    true,
  );
});

test('pricing calculates PKR formatting, shipping threshold, and studio pickup', () => {
  assert.equal(formatPKR(14500), 'PKR 14,500');

  const smallItem: CartItem = {
    key: 'seaview-junior-pebble-frame-only',
    frameId: 'seaview-junior',
    name: 'Seaview Flex Junior',
    sku: 'SS-KD-702',
    style: 'Round',
    material: 'TR-90 Ultralight',
    colorwayName: 'Clear Pebble',
    colorwayHex: '#94A3B8',
    lensOptionId: 'frame-only',
    lensLabel: 'Frame with Demo Lens',
    unitPrice: 9800,
    quantity: 1,
  };

  const courierUnderThreshold = calculateCartTotals([smallItem], 'courier');
  assert.equal(courierUnderThreshold.subtotal, 9800);
  assert.equal(courierUnderThreshold.shippingFee, 350);
  assert.equal(courierUnderThreshold.total, 10150);
  assert.equal(courierUnderThreshold.amountToFreeShipping, 2200);
  assert.equal(courierUnderThreshold.qualifiesForFreeShipping, false);

  const studioPickup = calculateCartTotals([smallItem], 'studio_pickup');
  assert.equal(studioPickup.shippingFee, 0);
  assert.equal(studioPickup.total, 9800);

  const twoItems = calculateCartTotals(
    [{ ...smallItem, quantity: 2 }],
    'courier',
  );
  assert.equal(twoItems.qualifiesForFreeShipping, true);
  assert.equal(twoItems.shippingFee, 0);
  assert.equal(twoItems.total, 19600);
});

test('orderTracking validates Pakistani phone, stage progression, and lookup', () => {
  const invalid = validateCheckoutForm({
    customerName: 'A',
    phone: '123',
    city: '',
    address: 'DHA',
    deliveryMode: 'courier',
    paymentMethod: 'cod',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.city);
  assert.ok(invalid.errors.address);

  const validPickup = validateCheckoutForm({
    customerName: 'Zainab Tariq',
    phone: '0332 8454333',
    city: 'Karachi',
    address: '',
    deliveryMode: 'studio_pickup',
    paymentMethod: 'studio_pay',
  });
  assert.equal(validPickup.valid, true);

  assert.equal(getStageIndex('crafting'), 1);
  assert.equal(getNextOrderStage('confirmed'), 'crafting');
  assert.equal(getNextOrderStage('delivered'), null);

  const sampleOrders: OrderRecord[] = [
    {
      orderCode: 'SS-1042',
      customerName: 'Hamza Siddiqui',
      phone: '0332 8454333',
      city: 'Karachi',
      address: 'Phase 6 DHA, Karachi',
      deliveryMode: 'courier',
      paymentMethod: 'cod',
      items: [],
      subtotal: 19800,
      shippingFee: 0,
      total: 19800,
      stage: 'crafting',
      estimatedArrival: 'Tomorrow, 4:00 PM',
      createdAt: '2026-11-30T08:00:00Z',
      updatedAt: '2026-11-30T08:30:00Z',
      events: [],
    },
  ];

  assert.equal(filterOrdersByLookup(sampleOrders, 'ss-1042')?.orderCode, 'SS-1042');
  assert.equal(filterOrdersByLookup(sampleOrders, '03328454333')?.orderCode, 'SS-1042');
  assert.equal(filterOrdersByLookup(sampleOrders, 'SS-9999'), undefined);
});

import {
  calculateReviewStats,
  filterReviews,
  validateReviewForm,
} from './reviews';
import type { ReviewRecord } from '../types/eyewear';

test('reviews utility calculates stats, filters, and validates submissions', () => {
  const sampleReviews: ReviewRecord[] = [
    {
      id: 'rev-1',
      authorName: 'Ayesha Kamran',
      city: 'DHA Phase 6, Karachi',
      frameId: 'clifton-round',
      frameName: 'Clifton P3 Round',
      lensLabel: '1.61 Single Vision Anti-Glare',
      rating: 5,
      title: 'Perfect bridge balance',
      comment: 'Lightweight acetate and accurate pupillary alignment.',
      verifiedPurchase: true,
      helpfulCount: 4,
      createdAt: '2026-11-28T10:00:00Z',
    },
    {
      id: 'rev-2',
      authorName: 'Daniyal Noor',
      city: 'Lahore',
      frameId: 'zamzama-square',
      frameName: 'Zamzama Feather Square',
      lensLabel: 'Blue-Light Screen Shield',
      rating: 4,
      title: 'Featherweight titanium',
      comment: 'Barely feels like I am wearing glasses during 9-hour coding.',
      verifiedPurchase: true,
      helpfulCount: 2,
      createdAt: '2026-11-29T10:00:00Z',
    },
  ];

  const stats = calculateReviewStats(sampleReviews);
  assert.equal(stats.totalCount, 2);
  assert.equal(stats.averageRating, 4.5);
  assert.equal(stats.distribution[5], 1);
  assert.equal(stats.distribution[4], 1);

  const onlyRound = filterReviews(sampleReviews, 'clifton-round', 'all');
  assert.equal(onlyRound.length, 1);
  assert.equal(onlyRound[0].id, 'rev-1');

  const onlyFiveStars = filterReviews(sampleReviews, 'all', 5);
  assert.equal(onlyFiveStars.length, 1);

  const badInput = validateReviewForm({
    authorName: 'A',
    city: '',
    frameId: '',
    lensLabel: 'Frame with Demo Lens',
    rating: 5,
    title: 'Ok',
    comment: 'Too short',
  });
  assert.equal(badInput.valid, false);
  assert.ok(badInput.errors.authorName);
  assert.ok(badInput.errors.city);
  assert.ok(badInput.errors.frameId);
  assert.ok(badInput.errors.title);
  assert.ok(badInput.errors.comment);

  const goodInput = validateReviewForm({
    authorName: 'Tariq Mahmood',
    city: 'Clifton, Karachi',
    frameId: 'clifton-round',
    lensLabel: 'Blue-Light Screen Shield',
    rating: 5,
    title: 'Seamless checkout to delivery',
    comment: 'Frame measurements matched my prescription fit accurately.',
  });
  assert.equal(goodInput.valid, true);
});


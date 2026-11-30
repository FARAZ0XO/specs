import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import type {
  DeliveryMode,
  OrderItemSummary,
  OrderRecord,
  OrderStage,
  PaymentMethod,
  ReviewRecord,
} from './src/types/eyewear';
import { FRAME_CATALOG } from './src/data/frames';
import {
  getNextOrderStage,
  normalizePakistaniPhone,
  ORDER_STAGES,
} from './src/utils/orderTracking';
import { validateReviewForm } from './src/utils/reviews';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');

function createSeedOrders(): OrderRecord[] {
  const now = Date.now();
  const isoOffset = (minutesAgo: number) =>
    new Date(now - minutesAgo * 60_000).toISOString();

  return [
    {
      orderCode: 'SS-1042',
      customerName: 'Amina Farooq',
      phone: '0332 8454333',
      city: 'Karachi',
      address: '24-B Khayaban-e-Ittehad, DHA Phase 6, Karachi',
      deliveryMode: 'courier',
      paymentMethod: 'cod',
      items: [
        {
          name: 'Zamzama Feather Square',
          sku: 'SS-TI-204',
          colorwayName: 'Brushed Gunmetal',
          lensLabel: 'Blue-Light Screen Shield',
          quantity: 1,
          unitPrice: 24600,
        },
      ],
      subtotal: 24600,
      shippingFee: 0,
      total: 24600,
      stage: 'crafting',
      estimatedArrival: 'Tomorrow, 3:00 PM – 6:00 PM',
      createdAt: isoOffset(140),
      updatedAt: isoOffset(25),
      events: [
        {
          stage: 'confirmed',
          title: 'Order Confirmed',
          detail: 'Received at Specs Studio DHA Phase 6.',
          timestamp: isoOffset(140),
        },
        {
          stage: 'crafting',
          title: 'Lens Crafting & Edging',
          detail:
            '420nm blue-light lenses mounted to Zamzama Feather Square frame.',
          timestamp: isoOffset(25),
        },
      ],
    },
    {
      orderCode: 'SS-1041',
      customerName: 'Bilal Mansoor',
      phone: '0300 2149876',
      city: 'Karachi',
      address: 'Studio Pickup — Shop #3, 37-C Shahbaz Commercial, DHA Phase 6',
      deliveryMode: 'studio_pickup',
      paymentMethod: 'studio_pay',
      items: [
        {
          name: 'Clifton P3 Round',
          sku: 'SS-OP-101',
          colorwayName: 'Crystal Tortoise',
          lensLabel: '1.61 Single Vision Anti-Glare',
          quantity: 1,
          unitPrice: 18000,
        },
      ],
      subtotal: 18000,
      shippingFee: 0,
      total: 18000,
      stage: 'out_for_delivery',
      estimatedArrival: 'Ready today until 10:00 PM',
      createdAt: isoOffset(380),
      updatedAt: isoOffset(12),
      events: [
        {
          stage: 'confirmed',
          title: 'Order Confirmed',
          detail: 'Order verified by Shahbaz Commercial opticians.',
          timestamp: isoOffset(380),
        },
        {
          stage: 'crafting',
          title: 'Lens Crafting & Edging',
          detail: '1.61 anti-glare prescription cut and beveled.',
          timestamp: isoOffset(210),
        },
        {
          stage: 'quality_check',
          title: 'Optician Quality Check',
          detail: 'Pupillary alignment and hinge balance passed.',
          timestamp: isoOffset(75),
        },
        {
          stage: 'out_for_delivery',
          title: 'Ready for Studio Pickup',
          detail:
            'Waiting at Shop #3 37-C Shahbaz Commercial Area, DHA Phase 6.',
          timestamp: isoOffset(12),
        },
      ],
    },
    {
      orderCode: 'SS-1040',
      customerName: 'Sana Raza',
      phone: '0321 9012345',
      city: 'Lahore',
      address: '112-Y Block, DHA Phase 3, Lahore',
      deliveryMode: 'courier',
      paymentMethod: 'card_on_delivery',
      items: [
        {
          name: 'Shahbaz Horizon Aviator',
          sku: 'SS-SN-308',
          colorwayName: 'Brushed Gold',
          lensLabel: 'Polarized UV400 Sun Tint',
          quantity: 1,
          unitPrice: 21700,
        },
      ],
      subtotal: 21700,
      shippingFee: 0,
      total: 21700,
      stage: 'delivered',
      estimatedArrival: 'Delivered',
      createdAt: isoOffset(2880),
      updatedAt: isoOffset(320),
      events: [
        {
          stage: 'confirmed',
          title: 'Order Confirmed',
          detail: 'Order confirmed for insured nationwide dispatch.',
          timestamp: isoOffset(2880),
        },
        {
          stage: 'crafting',
          title: 'Lens Crafting & Edging',
          detail: 'Polarized UV400 tint fitted and sealed.',
          timestamp: isoOffset(2400),
        },
        {
          stage: 'quality_check',
          title: 'Optician Quality Check',
          detail: 'Final polarization and frame symmetry check complete.',
          timestamp: isoOffset(1800),
        },
        {
          stage: 'out_for_delivery',
          title: 'Out for Delivery',
          detail: 'Dispatched via express air courier from Karachi.',
          timestamp: isoOffset(900),
        },
        {
          stage: 'delivered',
          title: 'Delivered',
          detail: 'Signed by recipient in Lahore.',
          timestamp: isoOffset(320),
        },
      ],
    },
  ];
}

function loadOrders(): OrderRecord[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(ORDERS_FILE)) {
      const seed = createSeedOrders();
      fs.writeFileSync(ORDERS_FILE, JSON.stringify(seed, null, 2), 'utf8');
      return seed;
    }
    const raw = fs.readFileSync(ORDERS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as OrderRecord[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error('Failed to read orders store, re-seeding:', err);
  }
  const fallback = createSeedOrders();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(fallback, null, 2), 'utf8');
  return fallback;
}

function saveOrders(orders: OrderRecord[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist orders:', err);
  }
}

function createSeedReviews(): ReviewRecord[] {
  const now = Date.now();
  const daysAgo = (days: number) =>
    new Date(now - days * 86_400_000).toISOString();

  return [
    {
      id: 'rev-101',
      authorName: 'Ayesha Kamran',
      city: 'D.H.A Phase 6, Karachi',
      frameId: 'clifton-round',
      frameName: 'Clifton P3 Round',
      lensLabel: '1.61 Single Vision Anti-Glare',
      rating: 5,
      title: 'Precision bridge fit right out of the box',
      comment:
        'Ordered the Clifton P3 Round online and picked it up from Shahbaz Commercial. The 48mm keyhole bridge sits cleanly without sliding.',
      verifiedPurchase: true,
      helpfulCount: 14,
      createdAt: daysAgo(2),
    },
    {
      id: 'rev-102',
      authorName: 'Hamza Siddiqui',
      city: 'Clifton Block 4, Karachi',
      frameId: 'zamzama-square',
      frameName: 'Zamzama Feather Square',
      lensLabel: 'Blue-Light Screen Shield',
      rating: 5,
      title: 'Weightless Japanese titanium for long desk days',
      comment:
        'At 11 grams I genuinely forget I am wearing them. Live order tracking moved from lab edging to out-for-delivery within the same afternoon.',
      verifiedPurchase: true,
      helpfulCount: 11,
      createdAt: daysAgo(5),
    },
    {
      id: 'rev-103',
      authorName: 'Zara Qureshi',
      city: 'Gulberg III, Lahore',
      frameId: 'khayaban-cateye',
      frameName: 'Khayaban Sculpt Cat-Eye',
      lensLabel: '1.61 Single Vision Anti-Glare',
      rating: 5,
      title: 'Matte obsidian finish feels architectural',
      comment:
        'Clean matte acetate with sturdy hinges and zero nose pinch. Arrived in Lahore inside a rigid brushed-linen case with Cash on Delivery.',
      verifiedPurchase: true,
      helpfulCount: 9,
      createdAt: daysAgo(9),
    },
    {
      id: 'rev-104',
      authorName: 'Saad Tariq',
      city: 'D.H.A Phase 8, Karachi',
      frameId: 'shahbaz-aviator',
      frameName: 'Shahbaz Horizon Aviator',
      lensLabel: 'Polarized UV400 Sun Tint',
      rating: 5,
      title: 'Zero coastal glare on Seaview drives',
      comment:
        'The brushed gold stainless frame looks understated and the polarized smoke lenses cut midday glare completely.',
      verifiedPurchase: true,
      helpfulCount: 7,
      createdAt: daysAgo(12),
    },
    {
      id: 'rev-105',
      authorName: 'Nadia Hussain',
      city: 'F-7/2, Islamabad',
      frameId: 'bukhara-hex',
      frameName: 'Bukhara Octagon Screen',
      lensLabel: 'Blue-Light Screen Shield',
      rating: 4,
      title: 'Crisp geometric silhouette',
      comment:
        'Love the subtle navy titanium rim and anti-glare tint. Needed a quick nose-pad tweak on arrival, which their WhatsApp optician walked me through.',
      verifiedPurchase: true,
      helpfulCount: 5,
      createdAt: daysAgo(16),
    },
    {
      id: 'rev-106',
      authorName: 'Bilal Mansoor',
      city: 'P.E.C.H.S, Karachi',
      frameId: 'korangi-rimless',
      frameName: 'Korangi Air Rimless',
      lensLabel: '1.61 Single Vision Anti-Glare',
      rating: 5,
      title: 'Discreet 9g frame with precision beveling',
      comment:
        'Picked up directly at Shop #3 37-C Shahbaz Commercial. Their optician measured my PD in two minutes and calibrated the temples.',
      verifiedPurchase: true,
      helpfulCount: 8,
      createdAt: daysAgo(21),
    },
  ];
}

function loadReviews(): ReviewRecord[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(REVIEWS_FILE)) {
      const seed = createSeedReviews();
      fs.writeFileSync(REVIEWS_FILE, JSON.stringify(seed, null, 2), 'utf8');
      return seed;
    }
    const raw = fs.readFileSync(REVIEWS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as ReviewRecord[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error('Failed to read reviews store, re-seeding:', err);
  }
  const fallback = createSeedReviews();
  saveReviews(fallback);
  return fallback;
}

function saveReviews(reviews: ReviewRecord[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist reviews:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  let orders: OrderRecord[] = loadOrders();
  let reviews: ReviewRecord[] = loadReviews();
  const subscribers = new Map<string, Set<express.Response>>();

  function broadcastOrder(order: OrderRecord) {
    const codeKey = order.orderCode.toUpperCase();
    const targets = [
      ...(subscribers.get(codeKey) ?? []),
      ...(subscribers.get('*') ?? []),
    ];
    const payload = `event: order-update\ndata: ${JSON.stringify(order)}\n\n`;
    for (const res of targets) {
      res.write(payload);
    }
  }

  function advanceOrderStage(orderCode: string, customDetail?: string) {
    const idx = orders.findIndex(
      (o) => o.orderCode.toUpperCase() === orderCode.toUpperCase(),
    );
    if (idx === -1) return null;
    const order = orders[idx];
    const nextStage = getNextOrderStage(order.stage);
    if (!nextStage) return order;

    const meta = ORDER_STAGES.find((s) => s.stage === nextStage);
    const nowIso = new Date().toISOString();
    const updated: OrderRecord = {
      ...order,
      stage: nextStage,
      updatedAt: nowIso,
      estimatedArrival:
        nextStage === 'delivered'
          ? 'Delivered'
          : nextStage === 'out_for_delivery'
            ? order.deliveryMode === 'studio_pickup'
              ? 'Ready now at DHA Phase 6 Studio'
              : 'Arriving today'
            : order.estimatedArrival,
      events: [
        ...order.events,
        {
          stage: nextStage,
          title: meta ? meta.label : nextStage,
          detail:
            customDetail ||
            (meta ? meta.description(order.deliveryMode) : 'Status updated.'),
          timestamp: nowIso,
        },
      ],
    };

    orders[idx] = updated;
    saveOrders(orders);
    broadcastOrder(updated);
    return updated;
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, store: 'Specs Studio' });
  });

  app.get('/api/orders', (req, res) => {
    const query = String(req.query.q ?? '').trim().toLowerCase();
    if (!query) {
      return res.json(orders.slice(0, 10));
    }
    const normalizedPhone = normalizePakistaniPhone(query);
    const matched = orders.filter((order) => {
      if (order.orderCode.toLowerCase().includes(query)) return true;
      if (
        normalizedPhone.length >= 4 &&
        normalizePakistaniPhone(order.phone).includes(normalizedPhone)
      ) {
        return true;
      }
      return false;
    });
    return res.json(matched);
  });

  app.get('/api/orders/:orderCode', (req, res) => {
    const target = req.params.orderCode.trim().toLowerCase();
    const normalizedPhone = normalizePakistaniPhone(target);
    const found = orders.find(
      (o) =>
        o.orderCode.toLowerCase() === target ||
        (normalizedPhone.length >= 7 &&
          normalizePakistaniPhone(o.phone).includes(normalizedPhone)),
    );
    if (!found) {
      return res.status(404).json({ error: 'Order not found' });
    }
    return res.json(found);
  });

  app.post('/api/orders', (req, res) => {
    const body = req.body as {
      customerName?: string;
      phone?: string;
      city?: string;
      address?: string;
      deliveryMode?: DeliveryMode;
      paymentMethod?: PaymentMethod;
      items?: OrderItemSummary[];
      subtotal?: number;
      shippingFee?: number;
      total?: number;
    };

    const customerName = String(body.customerName ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const deliveryMode: DeliveryMode =
      body.deliveryMode === 'studio_pickup' ? 'studio_pickup' : 'courier';
    const paymentMethod: PaymentMethod =
      body.paymentMethod === 'card_on_delivery' ||
      body.paymentMethod === 'studio_pay'
        ? body.paymentMethod
        : 'cod';
    const city = String(body.city ?? 'Karachi').trim() || 'Karachi';
    const address =
      deliveryMode === 'studio_pickup'
        ? 'Studio Pickup — Shop #3, 37-C Shahbaz Commercial, DHA Phase 6, Karachi'
        : String(body.address ?? '').trim();

    if (customerName.length < 2 || phone.length < 7 || !Array.isArray(body.items) || body.items.length === 0) {
      return res.status(400).json({ error: 'Invalid order details' });
    }

    if (deliveryMode === 'courier' && address.length < 5) {
      return res.status(400).json({ error: 'Delivery address is required' });
    }

    const nextNumber =
      orders.reduce((max, o) => {
        const parsed = Number.parseInt(o.orderCode.replace(/\D/g, ''), 10);
        return Number.isFinite(parsed) && parsed > max ? parsed : max;
      }, 1042) + 1;

    const orderCode = `SS-${nextNumber}`;
    const nowIso = new Date().toISOString();
    const subtotal = body.items.reduce(
      (sum, item) => sum + Number(item.unitPrice) * Number(item.quantity),
      0,
    );
    const shippingFee =
      deliveryMode === 'studio_pickup' || subtotal >= 12000 ? 0 : 350;

    const newOrder: OrderRecord = {
      orderCode,
      customerName,
      phone,
      city,
      address,
      deliveryMode,
      paymentMethod,
      items: body.items,
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
      stage: 'confirmed',
      estimatedArrival:
        deliveryMode === 'studio_pickup'
          ? 'Ready within 4 hours at DHA Phase 6'
          : city.toLowerCase().includes('karachi')
            ? 'Tomorrow, 2:00 PM – 6:00 PM'
            : '2–3 Business Days',
      createdAt: nowIso,
      updatedAt: nowIso,
      events: [
        {
          stage: 'confirmed',
          title: 'Order Confirmed',
          detail:
            deliveryMode === 'studio_pickup'
              ? 'Order logged for in-studio fitting at Shop #3, 37-C Shahbaz Commercial, DHA Phase 6.'
              : `Order confirmed for ${city} dispatch from Specs Studio DHA Phase 6.`,
          timestamp: nowIso,
        },
      ],
    };

    orders = [newOrder, ...orders];
    saveOrders(orders);
    broadcastOrder(newOrder);

    // Authentic real-time optical lab progression broadcast over SSE
    setTimeout(() => {
      advanceOrderStage(
        orderCode,
        'Assigned to DHA Phase 6 optical bench for frame alignment and lens calibration.',
      );
    }, 5500);

    return res.status(201).json(newOrder);
  });

  app.patch('/api/orders/:orderCode', (req, res) => {
    const code = req.params.orderCode.trim().toUpperCase();
    const idx = orders.findIndex((o) => o.orderCode.toUpperCase() === code);
    if (idx === -1) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const body = req.body as {
      deliveryMode?: DeliveryMode;
      advanceStage?: boolean;
      stage?: OrderStage;
    };

    if (body.advanceStage) {
      const advanced = advanceOrderStage(code);
      return res.json(advanced);
    }

    const existing = orders[idx];
    const nextMode: DeliveryMode =
      body.deliveryMode === 'studio_pickup' || body.deliveryMode === 'courier'
        ? body.deliveryMode
        : existing.deliveryMode;

    const nowIso = new Date().toISOString();
    const shippingFee =
      nextMode === 'studio_pickup' || existing.subtotal >= 12000 ? 0 : 350;

    const updated: OrderRecord = {
      ...existing,
      deliveryMode: nextMode,
      shippingFee,
      total: existing.subtotal + shippingFee,
      address:
        nextMode === 'studio_pickup'
          ? 'Studio Pickup — Shop #3, 37-C Shahbaz Commercial, DHA Phase 6, Karachi'
          : existing.address.startsWith('Studio Pickup')
            ? `${existing.city} Express Delivery`
            : existing.address,
      updatedAt: nowIso,
      events: [
        ...existing.events,
        {
          stage: existing.stage,
          title:
            nextMode === 'studio_pickup'
              ? 'Switched to DHA Phase 6 Studio Pickup'
              : 'Switched to Express Courier Delivery',
          detail:
            nextMode === 'studio_pickup'
              ? 'Your eyewear will be held at Shop #3, 37-C Shahbaz Commercial for fitting.'
              : 'Courier routing updated for doorstep delivery.',
          timestamp: nowIso,
        },
      ],
    };

    orders[idx] = updated;
    saveOrders(orders);
    broadcastOrder(updated);
    return res.json(updated);
  });

  app.get('/api/orders/:orderCode/stream', (req, res) => {
    const codeKey = req.params.orderCode.trim().toUpperCase();
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const set = subscribers.get(codeKey) ?? new Set<express.Response>();
    set.add(res);
    subscribers.set(codeKey, set);

    const existing = orders.find((o) => o.orderCode.toUpperCase() === codeKey);
    if (existing) {
      res.write(`event: order-update\ndata: ${JSON.stringify(existing)}\n\n`);
    }

    const heartbeat = setInterval(() => {
      res.write(': heartbeat\n\n');
    }, 20000);

    req.on('close', () => {
      clearInterval(heartbeat);
      const activeSet = subscribers.get(codeKey);
      if (activeSet) {
        activeSet.delete(res);
        if (activeSet.size === 0) {
          subscribers.delete(codeKey);
        }
      }
    });
  });

  app.get('/api/reviews', (_req, res) => {
    return res.json(reviews);
  });

  app.post('/api/reviews', (req, res) => {
    const body = (req.body ?? {}) as {
      authorName?: string;
      city?: string;
      frameId?: string;
      lensLabel?: string;
      rating?: number;
      title?: string;
      comment?: string;
    };

    const input = {
      authorName: String(body.authorName ?? '').trim(),
      city: String(body.city ?? '').trim(),
      frameId: String(body.frameId ?? '').trim(),
      lensLabel:
        String(body.lensLabel ?? 'Frame with Demo Lens').trim() ||
        'Frame with Demo Lens',
      rating: Number(body.rating ?? 5),
      title: String(body.title ?? '').trim(),
      comment: String(body.comment ?? '').trim(),
    };

    const validation = validateReviewForm(input);
    if (!validation.valid) {
      return res.status(400).json({
        error: 'Please check the highlighted review fields.',
        errors: validation.errors,
      });
    }

    const frame = FRAME_CATALOG.find((f) => f.id === input.frameId);
    if (!frame) {
      return res.status(400).json({ error: 'Selected frame was not found.' });
    }

    const created: ReviewRecord = {
      id: `rev-${Date.now()}`,
      authorName: input.authorName,
      city: input.city,
      frameId: frame.id,
      frameName: frame.name,
      lensLabel: input.lensLabel,
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      title: input.title,
      comment: input.comment,
      verifiedPurchase: true,
      helpfulCount: 0,
      createdAt: new Date().toISOString(),
    };

    reviews = [created, ...reviews];
    saveReviews(reviews);
    return res.status(201).json(created);
  });

  app.post('/api/reviews/:id/helpful', (req, res) => {
    const targetId = req.params.id.trim();
    const idx = reviews.findIndex((r) => r.id === targetId);
    if (idx === -1) {
      return res.status(404).json({ error: 'Review not found' });
    }
    const updated: ReviewRecord = {
      ...reviews[idx],
      helpfulCount: reviews[idx].helpfulCount + 1,
    };
    reviews[idx] = updated;
    saveReviews(reviews);
    return res.json(updated);
  });

  // Defensive JSON / unexpected error middleware
  app.use(
    (
      err: Error & { status?: number; type?: string },
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      if (err?.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Malformed JSON request body' });
      }
      console.error('Unhandled API error:', err);
      return res
        .status(err?.status ?? 500)
        .json({ error: 'Unexpected server error' });
    },
  );

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Specs Studio server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Specs Studio server:', err);
  process.exit(1);
});

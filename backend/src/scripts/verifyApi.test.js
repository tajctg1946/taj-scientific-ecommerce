import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../app.js';
import {
  registerSchema,
  productSchema,
  createOrderSchema,
  requestOtpSchema,
  verifyOtpSchema,
  createChatSessionSchema,
  chatMessageSchema,
  stockRequestSchema,
} from '../validators/schemas.js';
import {
  calculateDeliveryCharge,
  DEFAULT_PRODUCT_CATEGORIES,
} from '../services/settingsService.js';
import { sanitizeRequest } from '../middleware/sanitize.js';
import { generateOrderNumber } from '../utils/orderNumber.js';
import { slugify } from '../utils/slugify.js';

function requestJson(server, method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const { port } = server.address();
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(raw);
          } catch {
            json = raw;
          }
          resolve({ status: res.statusCode, body: json });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('Validation: Bangladesh phone number enforcement on customer registration', () => {
  const valid = registerSchema.safeParse({
    name: 'Dr. Mahmud Hasan',
    email: 'mahmud@hospital.bd',
    phone: '+8801737634507',
    password: 'StrongPassword123',
  });
  assert.equal(valid.success, true);

  const invalid = registerSchema.safeParse({
    name: 'Dr. Mahmud Hasan',
    email: 'mahmud@hospital.bd',
    phone: '12345',
    password: 'StrongPassword123',
  });
  assert.equal(invalid.success, false);
});

test('Validation: Product discountPrice must be strictly lower than price', () => {
  const invalid = productSchema.safeParse({
    name: 'Binocular Microscope',
    sku: 'TAJ-MIC-01',
    description: 'Laboratory binocular microscope',
    category: '507f1f77bcf86cd799439011',
    price: 25000,
    discountPrice: 28000,
    stock: 10,
  });
  assert.equal(invalid.success, false);

  const valid = productSchema.safeParse({
    name: 'Binocular Microscope',
    sku: 'TAJ-MIC-01',
    description: 'Laboratory binocular microscope',
    category: '507f1f77bcf86cd799439011',
    price: 25000,
    discountPrice: 22500,
    stock: 10,
    specifications: [{ group: 'Optics', label: 'Magnification', value: '40x–1000x' }],
  });
  assert.equal(valid.success, true);
  assert.equal(valid.data.discountPrice, 22500);

  // Blank, null, or 0 discountPrice must normalize to null (never 0 / 100% off)
  for (const blankVal of ['', null, 0, undefined]) {
    const noDiscount = productSchema.safeParse({
      name: 'Aneroid BP Machine',
      sku: 'SMB01ZJA',
      description: 'Manual aneroid blood pressure monitor',
      category: '507f1f77bcf86cd799439011',
      price: 2400,
      discountPrice: blankVal,
      stock: 100,
    });
    assert.equal(noDiscount.success, true);
    assert.equal(noDiscount.data.discountPrice ?? null, null);
  }
});

test('Validation: Order schema accepts all 3 payment methods and rejects unknown methods', () => {
  const baseShipping = {
    customerName: 'Nusrat Jahan',
    phone: '01712345678',
    email: 'nusrat@clinic.bd',
    fullAddress: 'House 12, Road 4, Agrabad',
    district: 'Chattogram',
    cityArea: 'Agrabad',
  };

  for (const method of ['bank_transfer', 'bkash', 'cash_on_delivery']) {
    const ok = createOrderSchema.safeParse({
      shippingAddress: baseShipping,
      paymentMethod: method,
    });
    assert.equal(ok.success, true);
  }

  const bad = createOrderSchema.safeParse({
    shippingAddress: baseShipping,
    paymentMethod: 'crypto',
  });
  assert.equal(bad.success, false);
});

test('Security: NoSQL injection sanitizer strips $-prefixed and dotted keys recursively', () => {
  const req = {
    body: {
      email: 'user@example.com',
      $gt: '',
      nested: { 'role.admin': true, safe: 'ok', $where: '1==1' },
    },
    query: { $ne: '1', q: 'microscope' },
    params: { id: 'abc' },
  };
  sanitizeRequest(req, {}, () => {});
  assert.equal('$gt' in req.body, false);
  assert.equal('$where' in req.body.nested, false);
  assert.equal('role.admin' in req.body.nested, false);
  assert.equal(req.body.nested.safe, 'ok');
  assert.equal('$ne' in req.query, false);
  assert.equal(req.query.q, 'microscope');
});

test('Business logic: Delivery charge calculation respects zones and free delivery threshold', () => {
  const settings = {
    deliverySettings: {
      defaultCharge: 150,
      freeDeliveryThreshold: 10000,
      deliveryAreas: [
        { name: 'Inside Chattogram City', charge: 100, isActive: true },
        { name: 'Outside Chattogram & Dhaka', charge: 200, isActive: true },
      ],
    },
  };
  assert.equal(calculateDeliveryCharge(settings, 4000, 'Inside Chattogram City'), 100);
  assert.equal(calculateDeliveryCharge(settings, 4000, 'Outside Chattogram & Dhaka'), 200);
  assert.equal(calculateDeliveryCharge(settings, 4000, 'Unknown Area'), 150);
  assert.equal(calculateDeliveryCharge(settings, 12000, 'Outside Chattogram & Dhaka'), 0);
});

test('Utilities: Order number format and slugify', () => {
  const orderNo = generateOrderNumber();
  assert.match(orderNo, /^TAJ-\d{8}-[A-F0-9]{6}$/);
  assert.equal(slugify('Surgical Forceps (18cm) — Stainless!'), 'surgical-forceps-18cm-stainless');
});

test('Validation: Email OTP request and 6-digit verification code schemas', () => {
  assert.equal(requestOtpSchema.safeParse({ email: 'doctor@clinic.bd', purpose: 'login' }).success, true);
  assert.equal(requestOtpSchema.safeParse({ email: 'invalid-email' }).success, false);
  assert.equal(verifyOtpSchema.safeParse({ email: 'doctor@clinic.bd', otp: '482915' }).success, true);
  assert.equal(verifyOtpSchema.safeParse({ email: 'doctor@clinic.bd', otp: '1234' }).success, false);
  assert.equal(verifyOtpSchema.safeParse({ email: 'doctor@clinic.bd', otp: 'abcdef' }).success, false);
});

test('Catalog: Default product categories list contains all 15 official categories with unique slugs', () => {
  assert.equal(DEFAULT_PRODUCT_CATEGORIES.length, 15);
  const names = DEFAULT_PRODUCT_CATEGORIES.map((c) => c.name);
  assert.deepEqual(names, [
    'Medical Equipment',
    'Surgical Instruments',
    'Medical Consumables',
    'Laboratory Chemicals',
    'Industrial Chemicals',
    'Laboratory Apparatus',
    'Analytical and Measuring',
    'Agricultural Science',
    'Educational Laboratory',
    'Hospital Furniture',
    'Lab Reagents',
    'Orthopedic Support',
    'Home Healthcare',
    'Hearing Care',
    'Safety & Tools',
  ]);
  const slugs = new Set(names.map((n) => slugify(n)));
  assert.equal(slugs.size, 15);
});

test('Validation: Temporary 10-minute chat session and message schemas', () => {
  assert.equal(
    createChatSessionSchema.safeParse({
      name: 'Dr. Farhana Rahman',
      phone: '+8801737634507',
      initialMessage: 'Need quote for surgical forceps',
    }).success,
    true
  );
  assert.equal(createChatSessionSchema.safeParse({ name: 'A', phone: '123' }).success, false);
  assert.equal(chatMessageSchema.safeParse({ text: 'Hello admin' }).success, true);
  assert.equal(chatMessageSchema.safeParse({ text: '   ' }).success, false);
});

test('Validation: Out-of-stock product request schema', () => {
  assert.equal(
    stockRequestSchema.safeParse({
      customerName: 'Dr. Mahmud Hasan',
      customerPhone: '+8801737634507',
      customerEmail: 'mahmud@hospital.bd',
      requestedQuantity: 5,
      note: 'Urgent hospital supply',
    }).success,
    true
  );
  assert.equal(stockRequestSchema.safeParse({ customerName: 'A', customerPhone: '12' }).success, false);
});

test('HTTP API: Health check, 404 handling, and authentication enforcement on protected routes', async () => {
  const app = createApp();
  const server = app.listen(0);

  try {
    const health = await requestJson(server, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.success, true);
    assert.equal(health.body.service, 'Taj Scientific & Surgical Pvt. Ltd. API');

    const notFound = await requestJson(server, 'GET', '/api/non-existent-route');
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.success, false);

    // Protected customer and admin routes must reject unauthenticated callers with 401
    for (const protectedPath of ['/api/cart', '/api/orders/my', '/api/account/profile', '/api/admin/overview', '/api/admin/products', '/api/admin/chats', '/api/admin/stock-requests']) {
      const res = await requestJson(server, 'GET', protectedPath);
      assert.equal(res.status, 401, `Expected 401 for ${protectedPath}, got ${res.status}`);
    }

    // Invalid registration payload should be rejected with 400 before hitting DB
    const badReg = await requestJson(server, 'POST', '/api/auth/register', {
      name: 'A',
      email: 'not-an-email',
      phone: '000',
      password: '123',
    });
    assert.equal(badReg.status, 400);
    assert.equal(badReg.body.success, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

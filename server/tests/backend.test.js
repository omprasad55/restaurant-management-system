import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateOrderPricing, fromMinorUnits, toMinorUnits } from '../src/services/pricing.service.js';
import { assertValidStatusTransition, getAllowedNextStatuses, isTerminalStatus } from '../src/services/order-status.service.js';
import { createOpaqueToken, generateOrderNumber, hashToken } from '../src/utils/generateToken.js';
import { getDayBoundsInTimezone } from '../src/utils/dateRange.js';
import { buildQrUrl, formatTableToken, parseTableToken } from '../src/services/table.service.js';
import { createOrderSchema } from '../src/validators/order.schemas.js';

describe('Pricing service', () => {
  const burgerId = '665000000000000000000001';
  const friesId = '665000000000000000000002';
  const unavailableId = '665000000000000000000003';

  const makeMenuMap = () =>
    new Map([
      [
        burgerId,
        {
          _id: burgerId,
          name: 'Veg Burger',
          price: 150.25,
          isActive: true,
          isAvailable: true,
          optionGroups: [
            {
              name: 'Size',
              required: true,
              choices: [
                { name: 'Regular', priceDelta: 0 },
                { name: 'Large', priceDelta: 40 },
              ],
            },
          ],
        },
      ],
      [
        friesId,
        {
          _id: friesId,
          name: 'Masala Fries',
          price: 110.1,
          isActive: true,
          isAvailable: true,
          optionGroups: [],
        },
      ],
      [
        unavailableId,
        {
          _id: unavailableId,
          name: 'Masala Dosa',
          price: 90,
          isActive: true,
          isAvailable: false,
          optionGroups: [],
        },
      ],
    ]);

  it('calculates totals using server prices and integer minor units', () => {
    const priced = calculateOrderPricing(
      [
        {
          menuItemId: burgerId,
          quantity: 2,
          unitPrice: 1, // forged client value must be ignored
          selectedOptions: [{ groupName: 'Size', choiceName: 'Large', priceDelta: -100 }],
        },
        { menuItemId: friesId, quantity: 3 },
      ],
      makeMenuMap()
    );

    assert.equal(priced.items.length, 2);
    assert.equal(priced.items[0].unitPrice, 190.25);
    assert.equal(priced.items[0].lineTotal, 380.5);
    assert.equal(priced.items[1].lineTotal, 330.3);
    assert.equal(priced.subtotal, 710.8);
    assert.equal(priced.total, 710.8);
  });

  it('rejects unavailable items with 409', () => {
    assert.throws(
      () => calculateOrderPricing([{ menuItemId: unavailableId, quantity: 1 }], makeMenuMap()),
      (err) => err.statusCode === 409 && err.errors.some((e) => e.message.includes('Masala Dosa'))
    );
  });

  it('rejects missing required option group with 400', () => {
    assert.throws(
      () => calculateOrderPricing([{ menuItemId: burgerId, quantity: 1, selectedOptions: [] }], makeMenuMap()),
      (err) => err.statusCode === 400
    );
  });

  it('rejects invalid quantity with 400', () => {
    assert.throws(
      () => calculateOrderPricing([{ menuItemId: friesId, quantity: 25 }], makeMenuMap()),
      (err) => err.statusCode === 400
    );
    assert.throws(
      () => calculateOrderPricing([{ menuItemId: friesId, quantity: 1.5 }], makeMenuMap()),
      (err) => err.statusCode === 400
    );
  });

  it('avoids floating point errors on minor unit conversions', () => {
    assert.equal(fromMinorUnits(toMinorUnits(0.1) + toMinorUnits(0.2)), 0.3);
  });
});

describe('Order status transitions', () => {
  it('allows valid linear workflow transitions', () => {
    assert.doesNotThrow(() => assertValidStatusTransition('PENDING', 'ACCEPTED'));
    assert.doesNotThrow(() => assertValidStatusTransition('ACCEPTED', 'PREPARING'));
    assert.doesNotThrow(() => assertValidStatusTransition('PREPARING', 'READY'));
    assert.doesNotThrow(() => assertValidStatusTransition('READY', 'SERVED'));
    assert.doesNotThrow(() => assertValidStatusTransition('PENDING', 'CANCELLED'));
    assert.doesNotThrow(() => assertValidStatusTransition('ACCEPTED', 'CANCELLED'));
  });

  it('rejects invalid jumps with 409', () => {
    assert.throws(() => assertValidStatusTransition('PENDING', 'SERVED'), (err) => err.statusCode === 409);
    assert.throws(() => assertValidStatusTransition('PREPARING', 'CANCELLED'), (err) => err.statusCode === 409);
    assert.throws(() => assertValidStatusTransition('SERVED', 'PENDING'), (err) => err.statusCode === 409);
    assert.throws(() => assertValidStatusTransition('CANCELLED', 'ACCEPTED'), (err) => err.statusCode === 409);
  });

  it('identifies terminal statuses accurately', () => {
    assert.equal(isTerminalStatus('SERVED'), true);
    assert.equal(isTerminalStatus('CANCELLED'), true);
    assert.equal(isTerminalStatus('READY'), false);
    assert.deepEqual(getAllowedNextStatuses('SERVED'), []);
  });
});

describe('Token and date utilities', () => {
  it('formats and parses readable table tokens', () => {
    assert.equal(formatTableToken(1), 'Table#1');
    assert.equal(parseTableToken('Table#2'), 2);
    assert.equal(parseTableToken('table#9999'), 9999);
    assert.equal(parseTableToken('Table#01'), null);
    assert.equal(parseTableToken('not-a-table-token'), null);
    assert.equal(createOrderSchema.shape.tableToken.parse('Table#1'), 'Table#1');
    assert.throws(() => createOrderSchema.shape.tableToken.parse('Table#01'));
    assert.match(buildQrUrl('Table#1'), /\/menu\/Table%231$/);
  });

  it('creates unguessable opaque tokens matching their SHA-256 hash', () => {
    const t1 = createOpaqueToken(24);
    const t2 = createOpaqueToken(24);
    assert.notEqual(t1.token, t2.token);
    assert.equal(hashToken(t1.token), t1.hash);
    assert.ok(t1.token.length >= 32);
  });

  it('generates formatted order numbers', () => {
    const num = generateOrderNumber(new Date('2026-12-23T10:00:00Z'));
    assert.match(num, /^TB-2026-[0-9A-F]+$/);
  });

  it('computes timezone day bounds spanning 24 hours', () => {
    const bounds = getDayBoundsInTimezone('2026-12-23', 'Asia/Kolkata');
    assert.equal(bounds.date, '2026-12-23');
    const diffMs = bounds.end.getTime() - bounds.start.getTime() + 1;
    assert.equal(diffMs, 24 * 60 * 60 * 1000);
  });
});

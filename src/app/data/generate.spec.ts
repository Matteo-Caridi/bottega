import { generate } from './generate';

describe('generate', () => {
  it('is deterministic for the same seed', () => {
    const a = generate();
    const b = generate();
    expect(a.orders.length).toBe(b.orders.length);
    expect(a.orders[100]).toEqual(b.orders[100]);
  });

  it('keeps totals consistent with the order lines', () => {
    for (const o of generate().orders.slice(0, 500)) {
      expect(o.total).toBe(o.lines.reduce((s, l) => s + l.product.price * l.quantity, 0));
    }
  });

  it('only leaves recent orders waiting to be shipped', () => {
    const today = new Date(2026, 11, 2);
    const paid = generate(today).orders.filter((o) => o.status === 'paid');
    expect(paid.every((o) => today.getTime() - o.date.getTime() < 2 * 86_400_000)).toBe(true);
  });
});

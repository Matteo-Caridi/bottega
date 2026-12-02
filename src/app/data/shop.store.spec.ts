import { TestBed } from '@angular/core/testing';
import { ShopStore } from './shop.store';

describe('ShopStore', () => {
  it('sums revenue by month without refunded orders', () => {
    const store = TestBed.inject(ShopStore);
    const key = store.months().at(-2)!.key;
    const expected = store
      .orders()
      .filter((o) => o.status !== 'refunded')
      .filter((o) => `${o.date.getFullYear()}-${String(o.date.getMonth() + 1).padStart(2, '0')}` === key)
      .reduce((s, o) => s + o.total, 0);
    expect(store.months().at(-2)!.revenue).toBe(expected);
  });

  it('updates the status and returns the previous one for undo', () => {
    const store = TestBed.inject(ShopStore);
    const order = store.toShip()[0];
    const before = store.toShip().length;
    expect(store.setStatus(order.id, 'shipped')).toBe('paid');
    expect(store.toShip().length).toBe(before - 1);
    store.setStatus(order.id, 'paid');
    expect(store.toShip().length).toBe(before);
  });
});

import { Injectable, computed, signal } from '@angular/core';
import { generate } from './generate';
import { Order, OrderStatus } from './models';

export const TODAY = new Date(2026, 11, 2);

export interface MonthTotal {
  key: string; // 2026-11
  label: string; // nov
  name: string; // novembre
  revenue: number;
  orders: number;
}

@Injectable({ providedIn: 'root' })
export class ShopStore {
  private readonly data = generate(TODAY);

  readonly products = this.data.products;
  readonly customers = this.data.customers;
  private readonly ordersState = signal<Order[]>(this.data.orders);
  readonly orders = this.ordersState.asReadonly();

  readonly months = computed<MonthTotal[]>(() => {
    const byMonth = new Map<string, MonthTotal>();
    const fmt = new Intl.DateTimeFormat('it-IT', { month: 'short' });
    const long = new Intl.DateTimeFormat('it-IT', { month: 'long' });
    for (const o of this.orders()) {
      if (o.status === 'refunded') continue;
      const key = `${o.date.getFullYear()}-${String(o.date.getMonth() + 1).padStart(2, '0')}`;
      const m = byMonth.get(key) ?? { key, label: fmt.format(o.date), name: long.format(o.date), revenue: 0, orders: 0 };
      m.revenue += o.total;
      m.orders++;
      byMonth.set(key, m);
    }
    return [...byMonth.values()].sort((a, b) => a.key.localeCompare(b.key));
  });

  readonly topProducts = computed(() => {
    const since = new Date(TODAY.getFullYear(), TODAY.getMonth() - 2, 1);
    const totals = new Map<string, { name: string; category: string; quantity: number; revenue: number }>();
    for (const o of this.orders()) {
      if (o.date < since || o.status === 'refunded') continue;
      for (const l of o.lines) {
        const t = totals.get(l.product.id) ?? { name: l.product.name, category: l.product.category, quantity: 0, revenue: 0 };
        t.quantity += l.quantity;
        t.revenue += l.quantity * l.product.price;
        totals.set(l.product.id, t);
      }
    }
    return [...totals.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  });

  readonly toShip = computed(() => this.orders().filter((o) => o.status === 'paid'));

  ordersOf(customerId: string): Order[] {
    return this.orders().filter((o) => o.customer.id === customerId);
  }

  setStatus(id: string, status: OrderStatus): OrderStatus | null {
    let previous: OrderStatus | null = null;
    this.ordersState.update((list) =>
      list.map((o) => {
        if (o.id !== id) return o;
        previous = o.status;
        return { ...o, status };
      }),
    );
    return previous;
  }
}

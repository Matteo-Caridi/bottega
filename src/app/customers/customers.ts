import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Table, TableColumn, TextField } from 'ngx-tessera';
import { ShopStore } from '../data/shop.store';
import { formatDate, formatEuro } from '../data/format';

interface CustomerRow {
  name: string;
  city: string;
  since: Date;
  orders: number;
  spent: number;
  last: Date | null;
}

@Component({
  selector: 'app-customers',
  imports: [Table, TextField],
  templateUrl: './customers.html',
  styleUrl: './customers.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Customers {
  private readonly store = inject(ShopStore);
  protected readonly search = signal('');

  private readonly rows = computed<CustomerRow[]>(() => {
    const stats = new Map<string, { orders: number; spent: number; last: Date | null }>();
    for (const o of this.store.orders()) {
      const s = stats.get(o.customer.id) ?? { orders: 0, spent: 0, last: null };
      s.orders++;
      if (o.status !== 'refunded') s.spent += o.total;
      if (!s.last || o.date > s.last) s.last = o.date;
      stats.set(o.customer.id, s);
    }
    return this.store.customers.map((c) => ({
      name: c.name,
      city: c.city,
      since: c.since,
      ...(stats.get(c.id) ?? { orders: 0, spent: 0, last: null }),
    }));
  });

  protected readonly visible = computed(() => {
    const q = this.search().toLowerCase().trim();
    return q ? this.rows().filter((r) => r.name.toLowerCase().includes(q) || r.city.toLowerCase().includes(q)) : this.rows();
  });

  protected readonly columns: TableColumn<CustomerRow>[] = [
    { key: 'name', header: 'Cliente', sortable: true },
    { key: 'city', header: 'Città', sortable: true },
    { key: 'since', header: 'Cliente dal', sortable: true, format: (r) => formatDate(r.since) },
    { key: 'last', header: 'Ultimo ordine', sortable: true, format: (r) => (r.last ? formatDate(r.last) : '—') },
    { key: 'orders', header: 'Ordini', sortable: true, align: 'end' },
    { key: 'spent', header: 'Speso', sortable: true, align: 'end', format: (r) => formatEuro(r.spent) },
  ];
}

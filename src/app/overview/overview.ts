import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Table, TableColumn } from 'ngx-tessera';
import { Order } from '../data/models';
import { ShopStore } from '../data/shop.store';
import { STATUS_LABEL, formatDateTime, formatEuro } from '../data/format';
import { RevenueChart } from '../shared/revenue-chart';

interface Kpi {
  label: string;
  value: string;
  change: number | null; // vs previous month, in %
  hint: string;
}

interface RecentRow {
  id: string;
  date: Date;
  customer: string;
  total: number;
  status: string;
}

@Component({
  selector: 'app-overview',
  imports: [RevenueChart, Table, RouterLink],
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Overview {
  private readonly store = inject(ShopStore);
  protected readonly months = computed(() => this.store.months().slice(-12));
  protected readonly topProducts = this.store.topProducts;
  protected readonly toShip = computed(() => this.store.toShip().length);
  protected readonly euro = formatEuro;

  // last complete month vs the one before; the current month is partial
  protected readonly kpis = computed<Kpi[]>(() => {
    const m = this.store.months();
    const last = m.at(-2)!;
    const prev = m.at(-3)!;
    const aov = (x: typeof last) => x.revenue / x.orders;
    const pct = (a: number, b: number) => ((a - b) / b) * 100;
    const repeat = this.repeatRate(last.key);
    return [
      { label: `Incassi di ${last.name}`, value: formatEuro(last.revenue), change: pct(last.revenue, prev.revenue), hint: `rispetto a ${prev.name}` },
      { label: 'Ordini', value: String(last.orders), change: pct(last.orders, prev.orders), hint: `rispetto a ${prev.name}` },
      { label: 'Scontrino medio', value: formatEuro(aov(last)), change: pct(aov(last), aov(prev)), hint: `rispetto a ${prev.name}` },
      { label: 'Clienti di ritorno', value: `${Math.round(repeat)}%`, change: null, hint: 'avevano già ordinato prima' },
    ];
  });

  protected readonly recentColumns: TableColumn<RecentRow>[] = [
    { key: 'id', header: 'Ordine' },
    { key: 'date', header: 'Data', format: (r) => formatDateTime(r.date) },
    { key: 'customer', header: 'Cliente' },
    { key: 'status', header: 'Stato' },
    { key: 'total', header: 'Totale', align: 'end', format: (r) => formatEuro(r.total) },
  ];

  protected readonly recent = computed<RecentRow[]>(() =>
    this.store
      .orders()
      .slice(0, 6)
      .map((o: Order) => ({ id: o.id, date: o.date, customer: o.customer.name, total: o.total, status: STATUS_LABEL[o.status] })),
  );

  protected changeText(change: number): string {
    const sign = change > 0 ? '+' : change < 0 ? '−' : '';
    return `${sign}${Math.abs(change).toFixed(1).replace('.', ',')}%`;
  }

  private repeatRate(monthKey: string): number {
    const firstOrder = new Map<string, string>();
    // orders are newest first: walking backwards finds each customer's first month
    const orders = this.store.orders();
    for (let i = orders.length - 1; i >= 0; i--) {
      const o = orders[i];
      if (!firstOrder.has(o.customer.id)) firstOrder.set(o.customer.id, key(o.date));
    }
    const inMonth = orders.filter((o) => key(o.date) === monthKey);
    const returning = inMonth.filter((o) => firstOrder.get(o.customer.id)! < monthKey).length;
    return (returning / inMonth.length) * 100;
  }
}

function key(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

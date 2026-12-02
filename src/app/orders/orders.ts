import { ScrollingModule } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Button, Dialog, Select, SelectOption, TextField, ToastService } from 'ngx-tessera';
import { Order, OrderStatus } from '../data/models';
import { ShopStore, TODAY } from '../data/shop.store';
import { STATUS_LABEL, formatDateTime, formatEuro } from '../data/format';

type Period = 'tutto' | '7g' | '30g' | 'anno';

const PERIOD_DAYS: Record<Period, number> = { tutto: Infinity, '7g': 7, '30g': 30, anno: 365 };

@Component({
  selector: 'app-orders',
  imports: [ScrollingModule, TextField, Select, Dialog, Button],
  templateUrl: './orders.html',
  styleUrl: './orders.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Orders {
  private readonly store = inject(ShopStore);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);

  // filters live in the URL, so a filtered list can be shared or bookmarked
  readonly q = input<string>();
  readonly stato = input<string>();
  readonly periodo = input<string>();

  protected readonly search = linkedSignal(() => this.q() ?? '');
  protected readonly status = linkedSignal<OrderStatus | 'tutti'>(() => (this.stato() as OrderStatus) ?? 'tutti');
  protected readonly period = linkedSignal<Period>(() => (this.periodo() as Period) ?? 'tutto');

  protected readonly statusOptions: SelectOption<OrderStatus | 'tutti'>[] = [
    { value: 'tutti', label: 'Tutti gli stati' },
    ...(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => ({ value: s, label: STATUS_LABEL[s] })),
  ];
  protected readonly periodOptions: SelectOption<Period>[] = [
    { value: 'tutto', label: 'Ultimi 12 mesi' },
    { value: '7g', label: 'Ultimi 7 giorni' },
    { value: '30g', label: 'Ultimi 30 giorni' },
  ];

  protected readonly filtered = computed(() => {
    const words = this.search().toLowerCase().trim().split(/\s+/).filter(Boolean);
    const status = this.status();
    const since = TODAY.getTime() - PERIOD_DAYS[this.period()] * 86_400_000;
    return this.store.orders().filter(
      (o) =>
        (status === 'tutti' || o.status === status) &&
        o.date.getTime() >= since &&
        words.every((w) => o.id.toLowerCase().includes(w) || o.customer.name.toLowerCase().includes(w) || o.customer.city.toLowerCase().includes(w)),
    );
  });

  protected readonly summary = computed(() => {
    const list = this.filtered();
    const total = list.reduce((s, o) => s + (o.status === 'refunded' ? 0 : o.total), 0);
    return `${list.length.toLocaleString('it-IT')} ordini · ${formatEuro(total)}`;
  });

  protected readonly selected = signal<Order | null>(null);
  protected readonly detailOpen = signal(false);
  protected readonly label = STATUS_LABEL;
  protected readonly euro = formatEuro;
  protected readonly when = formatDateTime;

  protected update(key: 'q' | 'stato' | 'periodo', value: string): void {
    const defaults = { q: '', stato: 'tutti', periodo: 'tutto' };
    this.router.navigate([], {
      queryParams: { [key]: value === defaults[key] ? null : value },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected open(order: Order): void {
    this.selected.set(order);
    this.detailOpen.set(true);
  }

  protected markShipped(order: Order): void {
    const previous = this.store.setStatus(order.id, 'shipped');
    this.detailOpen.set(false);
    this.toasts.show({
      message: `${order.id} segnato come spedito`,
      tone: 'success',
      action: { label: 'Annulla', run: () => previous && this.store.setStatus(order.id, previous) },
    });
  }

  protected readonly trackById = (_: number, o: Order) => o.id;

  protected resetFilters(): void {
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }
}

import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { MonthTotal } from '../data/shop.store';
import { formatEuro, formatEuroShort } from '../data/format';

// Hand-rolled SVG: twelve bars don't justify a charting library.
@Component({
  selector: 'app-revenue-chart',
  templateUrl: './revenue-chart.html',
  styleUrl: './revenue-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RevenueChart {
  readonly months = input.required<MonthTotal[]>();
  protected readonly active = signal<number | null>(null);

  protected readonly width = 720;
  protected readonly height = 260;
  protected readonly pad = { top: 16, right: 8, bottom: 28, left: 76 };

  protected readonly max = computed(() => niceMax(Math.max(...this.months().map((m) => m.revenue), 1)));
  protected readonly ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((f) => f * this.max()));

  protected readonly bars = computed(() => {
    const list = this.months();
    const plotW = this.width - this.pad.left - this.pad.right;
    const plotH = this.height - this.pad.top - this.pad.bottom;
    const slot = plotW / list.length;
    return list.map((m, i) => {
      const h = (m.revenue / this.max()) * plotH;
      return {
        ...m,
        x: this.pad.left + i * slot + slot * 0.18,
        w: slot * 0.64,
        y: this.pad.top + plotH - h,
        h,
        cx: this.pad.left + i * slot + slot / 2,
        current: i === list.length - 1,
      };
    });
  });

  protected y(value: number): number {
    const plotH = this.height - this.pad.top - this.pad.bottom;
    return this.pad.top + plotH - (value / this.max()) * plotH;
  }

  protected readonly euro = formatEuro;
  protected readonly euroShort = formatEuroShort;
}

function niceMax(value: number): number {
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
}

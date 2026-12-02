import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Switch, Toaster } from 'ngx-tessera';
import { ShopStore } from './data/shop.store';

const THEME_KEY = 'bottega-theme';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Switch, Toaster],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly store = inject(ShopStore);
  protected readonly toShip = computed(() => this.store.toShip().length);
  protected readonly dark = signal(readTheme());

  constructor() {
    effect(() => {
      const theme = this.dark() ? 'dark' : 'light';
      document.documentElement.dataset['theme'] = theme;
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        // private mode: the choice just isn't remembered
      }
    });
  }
}

function readTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved === 'dark';
  } catch {}
  return matchMedia('(prefers-color-scheme: dark)').matches;
}

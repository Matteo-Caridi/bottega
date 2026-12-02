import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'panoramica' },
  {
    path: 'panoramica',
    title: 'Panoramica · Bottega',
    loadComponent: () => import('./overview/overview').then((m) => m.Overview),
  },
  {
    path: 'ordini',
    title: 'Ordini · Bottega',
    loadComponent: () => import('./orders/orders').then((m) => m.Orders),
  },
  {
    path: 'clienti',
    title: 'Clienti · Bottega',
    loadComponent: () => import('./customers/customers').then((m) => m.Customers),
  },
  { path: '**', redirectTo: 'panoramica' },
];

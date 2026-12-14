import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard-page').then((m) => m.DashboardPage),
  },
  {
    path: 'links',
    loadComponent: () =>
      import('./features/links/links-page').then((m) => m.LinksPage),
  },
  {
    path: 'api-keys',
    loadComponent: () =>
      import('./features/api-keys/api-keys-page').then((m) => m.ApiKeysPage),
  },
  { path: '**', redirectTo: 'dashboard' },
];
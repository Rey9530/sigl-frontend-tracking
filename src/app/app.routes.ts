import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tracking',
    pathMatch: 'full',
  },
  {
    path: 'tracking',
    loadComponent: () =>
      import('./features/tracking/tracking-search/tracking-search.component').then(
        (m) => m.TrackingSearchComponent,
      ),
  },
  {
    path: 'tracking/:trackingNumber',
    loadComponent: () =>
      import('./features/tracking/tracking-result/tracking-result.component').then(
        (m) => m.TrackingResultComponent,
      ),
  },
  {
    path: 'portal',
    loadChildren: () => import('./features/portal/portal.routes').then((m) => m.PORTAL_ROUTES),
  },
  {
    path: '**',
    redirectTo: 'tracking',
  },
];

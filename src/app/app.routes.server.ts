import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'tracking/:trackingNumber',
    renderMode: RenderMode.Server,
  },
  {
    path: 'portal/packages/:id',
    renderMode: RenderMode.Server,
  },
  {
    path: 'portal/**',
    renderMode: RenderMode.Server,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];

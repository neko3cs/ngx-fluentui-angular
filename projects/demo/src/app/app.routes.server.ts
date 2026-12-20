import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'components', renderMode: RenderMode.Prerender },
  { path: 'components/theme', renderMode: RenderMode.Prerender },
  { path: 'components/button', renderMode: RenderMode.Prerender },
  { path: 'components/field', renderMode: RenderMode.Prerender },
  { path: 'components/input', renderMode: RenderMode.Prerender },
  { path: 'components/checkbox', renderMode: RenderMode.Prerender },
  { path: 'components/dropdown', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];

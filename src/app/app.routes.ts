import { Routes } from '@angular/router';
import { BeachesPage } from './features/beaches/beaches-page';
import { NotFound } from './features/not-found/not-found';

export const routes: Routes = [
  {
    path: '',
    component: BeachesPage,
  },
  {
    path: 'osm',
    component: BeachesPage,
    data: { dataset: 'osm' },
    title: 'Muestreo OSM · Costa Clara',
  },
  {
    path: 'real',
    pathMatch: 'full',
    redirectTo: 'osm',
  },
  {
    path: '**',
    component: NotFound,
    title: 'Página no encontrada · Costa Clara',
  },
];

import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
    title: 'RecipesLog · Recetas en vídeo',
  },
  {
    path: 'favoritos',
    loadComponent: () => import('./features/favorites/favorites').then((m) => m.Favorites),
    title: 'Favoritos · RecipesLog',
  },
  {
    path: 'cookies',
    loadComponent: () =>
      import('./features/cookies-policy/cookies-policy').then((m) => m.CookiesPolicy),
    title: 'Política de cookies · RecipesLog',
  },
  { path: '**', redirectTo: '' },
];

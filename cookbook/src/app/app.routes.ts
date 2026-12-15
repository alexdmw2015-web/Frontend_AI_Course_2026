import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/recipes/pages/home-page/home-page').then(
        (module) => module.HomePage,
      ),
    pathMatch: 'full',
  },
  {
    path: 'recipes/:id',
    loadComponent: () =>
      import('./features/recipes/pages/recipe-detail-page/recipe-detail-page').then(
        (module) => module.RecipeDetailPage,
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found-page').then(
        (module) => module.NotFoundPage,
      ),
  },
];

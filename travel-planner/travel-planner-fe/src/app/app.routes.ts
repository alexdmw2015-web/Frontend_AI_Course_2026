import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'trips', pathMatch: 'full' },
  {
    path: 'trips',
    loadComponent: () =>
      import('./features/trips/trip-list/trip-list.component').then((m) => m.TripListComponent),
  },
  {
    path: 'trips/new',
    loadComponent: () =>
      import('./features/trips/trip-form/trip-form.component').then((m) => m.TripFormComponent),
  },
  {
    path: 'trips/:id/edit',
    loadComponent: () =>
      import('./features/trips/trip-form/trip-form.component').then((m) => m.TripFormComponent),
  },
  {
    path: 'trips/:id',
    loadComponent: () =>
      import('./features/trips/trip-detail/trip-detail.component').then((m) => m.TripDetailComponent),
  },
  {
    path: 'favorites',
    loadComponent: () =>
      import('./features/favorites/favorites-page/favorites-page.component').then(
        (m) => m.FavoritesPageComponent
      ),
  },
];

import { Component, OnInit, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { TripApiService } from '../../../core/services/trip-api.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { Trip } from '../../../core/models/trip.model';
import { TripCardComponent } from '../../../shared/components/trip-card/trip-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-favorites-page',
  imports: [TripCardComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div>
      <div class="mb-8">
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700/80">Saved</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-stone-900">Favorite Trips</h1>
        <p class="mt-2 text-sm text-stone-500">Your saved destinations in one place</p>
      </div>

      @if (isLoading()) {
        <app-loading-spinner message="Loading favorites..." />
      } @else if (trips().length === 0) {
        <app-empty-state
          icon="♥"
          title="No favorites yet"
          description="Mark trips as favorites from the trip list or detail page to see them here."
        />
      } @else {
        <p class="mb-5 text-sm text-stone-500">
          <span class="font-semibold text-stone-700">{{ trips().length }}</span> favorite trip(s)
        </p>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (trip of trips(); track trip.id) {
            <app-trip-card [trip]="trip" (favoriteChange)="onFavoriteChange(trip.id, $event)" />
          }
        </div>
      }
    </div>
  `,
})
export class FavoritesPageComponent implements OnInit {
  private tripApi = inject(TripApiService);
  private favoritesService = inject(FavoritesService);

  trips = signal<Trip[]>([]);
  isLoading = signal(true);

  ngOnInit() {
    this.loadFavorites();
  }

  loadFavorites() {
    this.isLoading.set(true);
    this.tripApi
      .getTrips({ favorite: true })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (res) => {
          const data = res.data.filter((t) => t.isFavorite);
          this.trips.set(data);
          this.favoritesService.syncFromTrips(data);
        },
        error: () => {
          this.trips.set([]);
        },
      });
  }

  onFavoriteChange(tripId: string, isFavorite: boolean) {
    if (!isFavorite) {
      this.trips.update((list) => list.filter((t) => t.id !== tripId));
    } else {
      this.trips.update((list) =>
        list.map((t) => (t.id === tripId ? { ...t, isFavorite } : t))
      );
    }
    this.favoritesService.updateLocal(tripId, isFavorite);
  }
}

import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { TripApiService } from './trip-api.service';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private tripApi = inject(TripApiService);
  private favoriteIdsSubject = new BehaviorSubject<Set<string>>(new Set());
  favoriteIds$ = this.favoriteIdsSubject.asObservable();

  syncFromTrips(trips: { id: string; isFavorite: boolean }[]) {
    const ids = new Set(trips.filter((t) => t.isFavorite).map((t) => t.id));
    this.favoriteIdsSubject.next(ids);
  }

  isFavorite(id: string): boolean {
    return this.favoriteIdsSubject.value.has(id);
  }

  toggleFavorite(id: string, currentValue: boolean) {
    const newValue = !currentValue;
    this.tripApi.toggleFavorite(id, newValue).subscribe({
      next: (res) => {
        const ids = new Set(this.favoriteIdsSubject.value);
        if (res.data.isFavorite) {
          ids.add(id);
        } else {
          ids.delete(id);
        }
        this.favoriteIdsSubject.next(ids);
      },
    });
    return newValue;
  }

  updateLocal(id: string, isFavorite: boolean) {
    const ids = new Set(this.favoriteIdsSubject.value);
    if (isFavorite) {
      ids.add(id);
    } else {
      ids.delete(id);
    }
    this.favoriteIdsSubject.next(ids);
  }
}

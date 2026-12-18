import { Component, input, output, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { FavoritesService } from '../../../core/services/favorites.service';
import { TripApiService } from '../../../core/services/trip-api.service';

@Component({
  selector: 'app-favorite-button',
  template: `
    <button
      type="button"
      (click)="onClick($event)"
      [disabled]="isLoading()"
      class="group/fav relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 disabled:cursor-wait"
      [class]="buttonClass()"
      [attr.aria-label]="isFavorite() ? 'Remove from favorites' : 'Add to favorites'"
      [attr.aria-busy]="isLoading()"
    >
      @if (isLoading()) {
        <span
          class="inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70"
          [class.text-rose-500]="isFavorite()"
          [class.text-stone-400]="!isFavorite() && !overlay()"
          [class.text-rose-300]="!isFavorite() && overlay()"
        ></span>
      } @else if (isFavorite()) {
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="h-5 w-5 text-rose-500 transition-transform duration-200 group-hover/fav:scale-110"
        >
          <path
            d="m11.645 20.91-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z"
          />
        </svg>
      } @else {
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="2"
          stroke="currentColor"
          class="h-5 w-5 transition-all duration-200 group-hover/fav:scale-110"
          [class.text-stone-400]="!overlay()"
          [class.text-white]="overlay()"
          [class.drop-shadow-sm]="overlay()"
          [class.group-hover/fav:text-rose-500]="!overlay()"
          [class.group-hover/fav:text-rose-200]="overlay()"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
          />
        </svg>
      }
    </button>
  `,
})
export class FavoriteButtonComponent {
  tripId = input.required<string>();
  isFavorite = input.required<boolean>();
  overlay = input<boolean>(false);
  favoriteChange = output<boolean>();

  isLoading = signal(false);

  private favoritesService = inject(FavoritesService);
  private tripApi = inject(TripApiService);

  buttonClass() {
    if (this.overlay()) {
      if (this.isFavorite()) {
        return 'bg-white shadow-md ring-1 ring-rose-200/80 hover:scale-110 hover:bg-rose-50 hover:shadow-lg hover:ring-rose-300';
      }
      return 'bg-white/95 shadow-md backdrop-blur-sm ring-1 ring-white/60 hover:scale-110 hover:bg-white hover:shadow-lg hover:ring-rose-200';
    }

    if (this.isFavorite()) {
      return 'bg-rose-50 ring-1 ring-rose-200/80 hover:scale-110 hover:bg-rose-100 hover:ring-rose-300 hover:shadow-sm';
    }
    return 'bg-stone-50 ring-1 ring-stone-200/80 hover:scale-110 hover:bg-rose-50 hover:ring-rose-200 hover:shadow-sm';
  }

  onClick(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    if (this.isLoading()) return;

    const newVal = !this.isFavorite();
    this.isLoading.set(true);

    this.tripApi
      .toggleFavorite(this.tripId(), newVal)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (res) => {
          this.favoritesService.updateLocal(this.tripId(), res.data.isFavorite);
          this.favoriteChange.emit(res.data.isFavorite);
        },
      });
  }
}

import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Trip } from '../../../core/models/trip.model';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';
import { FavoriteButtonComponent } from '../favorite-button/favorite-button.component';
import { TripCoverImageComponent } from '../trip-cover-image/trip-cover-image.component';
import { formatBudget as formatBudgetValue } from '../../utils/format-budget';

@Component({
  selector: 'app-trip-card',
  host: { class: 'block h-full' },
  imports: [RouterLink, StatusBadgeComponent, FavoriteButtonComponent, TripCoverImageComponent],
  template: `
    <article
      class="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-md shadow-stone-200/70 ring-1 ring-stone-200/80 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-stone-300/40"
    >
      <a [routerLink]="['/trips', trip().id]" class="flex h-full flex-col">
        <div class="relative aspect-[4/3] shrink-0 overflow-hidden bg-stone-100">
          <app-trip-cover-image
            class="group"
            [src]="trip().image"
            [alt]="trip().title"
            [city]="trip().city"
            [country]="trip().country"
          />
          <div class="absolute top-3 right-3" (click)="$event.preventDefault()">
            <app-favorite-button
              [tripId]="trip().id"
              [isFavorite]="trip().isFavorite"
              [overlay]="true"
              (favoriteChange)="onFavoriteChange($event)"
            />
          </div>
        </div>

        <div class="flex flex-1 flex-col p-5">
          <div class="mb-3 flex items-start justify-between gap-3">
            <h3 class="line-clamp-2 min-h-[2.75rem] flex-1 text-[15px] font-semibold leading-snug text-stone-900">
              {{ trip().title }}
            </h3>
            <app-status-badge [status]="trip().status" />
          </div>

          <p class="text-sm text-stone-500">{{ trip().city }}, {{ trip().country }}</p>
          <p class="mt-1 text-xs text-stone-400">
            {{ formatDate(trip().startDate) }} – {{ formatDate(trip().endDate) }}
          </p>

          <div class="mt-auto flex items-center justify-between border-t border-stone-100 pt-4">
            <span class="text-[11px] font-semibold uppercase tracking-widest text-stone-400">Budget</span>
            <span class="text-base font-semibold tabular-nums text-teal-800">{{ formatBudget(trip().budget) }}</span>
          </div>
        </div>
      </a>
    </article>
  `,
})
export class TripCardComponent {
  trip = input.required<Trip>();
  favoriteChange = output<boolean>();

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  formatBudget(amount: number): string {
    return formatBudgetValue(amount);
  }

  onFavoriteChange(val: boolean) {
    this.favoriteChange.emit(val);
  }
}

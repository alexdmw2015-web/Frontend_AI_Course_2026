import { Component, OnInit, OnDestroy, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject, takeUntil, finalize } from 'rxjs';
import { TripApiService } from '../../../core/services/trip-api.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { Trip } from '../../../core/models/trip.model';
import { TRIP_STATUSES } from '../../../core/constants/trip-status';
import { TripCardComponent } from '../../../shared/components/trip-card/trip-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-trip-list',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    TripCardComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
  ],
  templateUrl: './trip-list.component.html',
})
export class TripListComponent implements OnInit, OnDestroy {
  private tripApi = inject(TripApiService);
  private favoritesService = inject(FavoritesService);
  private destroy$ = new Subject<void>();

  trips = signal<Trip[]>([]);
  visibleTrips = computed(() => this.trips().filter((trip) => trip.status !== 'cancelled'));
  isLoading = signal(true);
  hasError = signal(false);
  totalCount = signal(0);
  statuses = TRIP_STATUSES;
  countries: string[] = [];

  searchControl = new FormControl('');
  filterForm = new FormGroup({
    country: new FormControl(''),
    status: new FormControl(''),
    minBudget: new FormControl(''),
    maxBudget: new FormControl(''),
  });

  ngOnInit() {
    this.loadTrips();

    this.searchControl.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadTrips();
      });

    this.filterForm.valueChanges.pipe(debounceTime(300), takeUntil(this.destroy$)).subscribe(() => {
      this.loadTrips();
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTrips() {
    this.isLoading.set(true);
    this.hasError.set(false);
    const params = this.buildQueryParams();

    const searchVal = this.searchControl.value?.trim();
    const request$ = searchVal
      ? this.tripApi.searchTrips(searchVal, params)
      : this.tripApi.getTrips(params);

    request$
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (res) => {
          this.trips.set(res.data);
          this.totalCount.set(res.meta?.total ?? res.data.length);
          this.favoritesService.syncFromTrips(res.data);
          this.extractCountries(res.data);
        },
        error: () => {
          this.hasError.set(true);
          this.trips.set([]);
        },
      });
  }

  buildQueryParams() {
    const val = this.filterForm.value;
    const params: Record<string, string | number | boolean> = {};
    if (val.country) params['country'] = val.country;
    if (val.status) params['status'] = val.status;
    if (val.minBudget) params['minBudget'] = Number(val.minBudget);
    if (val.maxBudget) params['maxBudget'] = Number(val.maxBudget);
    const searchVal = this.searchControl.value?.trim();
    if (searchVal) params['q'] = searchVal;
    return params;
  }

  extractCountries(trips: Trip[]) {
    const set = new Set(trips.map((t) => t.country));
    this.countries = Array.from(set).sort();
  }

  resetFilters() {
    this.filterForm.reset(
      { country: '', status: '', minBudget: '', maxBudget: '' },
      { emitEvent: false }
    );
    this.searchControl.setValue('', { emitEvent: false });
    this.loadTrips();
  }

  onFavoriteChange(tripId: string, isFavorite: boolean) {
    this.trips.update((list) =>
      list.map((t) => (t.id === tripId ? { ...t, isFavorite } : t))
    );
    this.favoritesService.updateLocal(tripId, isFavorite);
  }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  hasActiveFilters(): boolean {
    const v = this.filterForm.value;
    return !!(v.country || v.status || v.minBudget || v.maxBudget || this.searchControl.value);
  }
}

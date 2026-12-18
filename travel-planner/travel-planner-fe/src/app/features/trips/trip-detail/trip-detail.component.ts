import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { TripApiService } from '../../../core/services/trip-api.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { Trip, TripStatus, WeatherSummary } from '../../../core/models/trip.model';
import { Activity } from '../../../core/models/activity.model';
import { TRIP_STATUSES, STATUS_LABELS } from '../../../core/constants/trip-status';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { WeatherBlockComponent } from '../../../shared/components/weather-block/weather-block.component';
import { FavoriteButtonComponent } from '../../../shared/components/favorite-button/favorite-button.component';
import { TripCoverImageComponent } from '../../../shared/components/trip-cover-image/trip-cover-image.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { formatBudget as formatBudgetValue } from '../../../shared/utils/format-budget';

@Component({
  selector: 'app-trip-detail',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    StatusBadgeComponent,
    WeatherBlockComponent,
    FavoriteButtonComponent,
    TripCoverImageComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
  ],
  templateUrl: './trip-detail.component.html',
})
export class TripDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private tripApi = inject(TripApiService);
  private favoritesService = inject(FavoritesService);

  trip = signal<Trip | null>(null);
  activities = signal<Activity[]>([]);
  weather = signal<WeatherSummary | null>(null);
  activitiesForDisplay = computed(() => {
    const activities = this.activities();
    return activities.length > 0 ? activities : this.trip()?.activities ?? [];
  });
  activitiesByDay = computed(() => {
    const grouped = new Map<number, Activity[]>();
    for (const activity of this.activitiesForDisplay()) {
      if (!grouped.has(activity.day)) grouped.set(activity.day, []);
      grouped.get(activity.day)!.push(activity);
    }
    return Array.from(grouped.entries())
      .sort(([a], [b]) => a - b)
      .map(([day, items]) => ({ day, items }));
  });

  isLoading = signal(true);
  isLoadingWeather = signal(false);
  isLoadingActivities = signal(false);
  isSavingNotes = signal(false);
  notesSaved = signal(false);
  hasError = signal(false);

  statuses = TRIP_STATUSES;
  statusLabels = STATUS_LABELS;
  activeTab: 'activities' | 'plan' | 'notes' = 'activities';

  notesControl = new FormControl('', [Validators.maxLength(2000)]);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.hasError.set(true);
      this.isLoading.set(false);
      return;
    }
    this.loadTrip(id);
    this.loadWeather(id);
    this.loadActivities(id);
  }

  loadTrip(id: string) {
    this.isLoading.set(true);
    this.tripApi
      .getTripById(id)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (res) => {
          this.trip.set(res.data);
          this.notesControl.setValue(res.data.notes || '');
          this.favoritesService.updateLocal(res.data.id, res.data.isFavorite);
        },
        error: () => {
          this.hasError.set(true);
        },
      });
  }

  loadWeather(id: string) {
    this.isLoadingWeather.set(true);
    this.tripApi
      .getWeather(id)
      .pipe(finalize(() => this.isLoadingWeather.set(false)))
      .subscribe({
        next: (res) => {
          this.weather.set(res.data.weatherSummary);
        },
        error: () => {
          const t = this.trip();
          if (t?.weatherSummary) {
            this.weather.set(t.weatherSummary);
          }
        },
      });
  }

  loadActivities(id: string) {
    this.isLoadingActivities.set(true);
    this.tripApi
      .getActivities(id)
      .pipe(finalize(() => this.isLoadingActivities.set(false)))
      .subscribe({
        next: (res) => {
          this.activities.set(res.data);
        },
        error: () => {
          const t = this.trip();
          if (t?.activities) {
            this.activities.set(t.activities);
          }
        },
      });
  }

  onStatusChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const status = select.value as TripStatus;
    const t = this.trip();
    if (!t || status === t.status) return;

    this.tripApi.updateStatus(t.id, status).subscribe({
      next: (res) => {
        this.trip.set(res.data);
      },
    });
  }

  saveNotes() {
    const t = this.trip();
    if (!t || this.notesControl.invalid) return;
    this.isSavingNotes.set(true);
    this.notesSaved.set(false);
    const notes = this.notesControl.value ?? '';

    this.tripApi
      .updateNotes(t.id, notes)
      .pipe(finalize(() => this.isSavingNotes.set(false)))
      .subscribe({
        next: (res) => {
          this.trip.set(res.data);
          this.notesSaved.set(true);
          setTimeout(() => this.notesSaved.set(false), 3000);
        },
      });
  }

  onFavoriteChange(isFavorite: boolean) {
    const t = this.trip();
    if (t) {
      this.trip.set({ ...t, isFavorite });
    }
  }

  getActivitiesByDay(): { day: number; items: Activity[] }[] {
    return this.activitiesByDay();
  }

  getDayPlanForTemplate(): { day: number; items: Activity[] }[] {
    return this.activitiesByDay();
  }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  formatBudget(amount: number): string {
    return formatBudgetValue(amount);
  }

  getTripDurationDays(): number {
    const t = this.trip();
    if (!t) return 0;
    const start = new Date(t.startDate);
    const end = new Date(t.endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  }

  showBudgetWarning(): boolean {
    const t = this.trip();
    return !!t && t.status === 'ongoing' && t.budget > 3000;
  }

  activityList(): Activity[] {
    return this.activitiesForDisplay();
  }
}

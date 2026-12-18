import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { TripApiService } from '../../../core/services/trip-api.service';
import { TRIP_STATUSES } from '../../../core/constants/trip-status';
import { TripStatus } from '../../../core/models/trip.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-trip-form',
  imports: [ReactiveFormsModule, RouterLink, LoadingSpinnerComponent],
  templateUrl: './trip-form.component.html',
})
export class TripFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private tripApi = inject(TripApiService);

  isEditMode = signal(false);
  tripId = signal<string | null>(null);
  isLoading = signal(false);
  isSaving = signal(false);
  errorMessage = signal<string | null>(null);
  statuses = TRIP_STATUSES;

  tripForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.maxLength(120)]),
    country: new FormControl('', [Validators.required, Validators.maxLength(80)]),
    city: new FormControl('', [Validators.required, Validators.maxLength(80)]),
    startDate: new FormControl('', Validators.required),
    endDate: new FormControl('', Validators.required),
    image: new FormControl(
      'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800'
    ),
    description: new FormControl('', [Validators.maxLength(2000)]),
    status: new FormControl<TripStatus>('planned', Validators.required),
    budget: new FormControl(0, [Validators.required, Validators.min(0)]),
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEditMode.set(true);
      this.tripId.set(id);
      this.loadTrip(id);
    }
  }

  loadTrip(id: string) {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.tripApi
      .getTripById(id)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (res) => {
          const t = res.data;
          this.tripForm.patchValue({
            title: t.title,
            country: t.country,
            city: t.city,
            startDate: t.startDate,
            endDate: t.endDate,
            image: t.image,
            description: t.description,
            status: t.status,
            budget: t.budget,
          });
        },
        error: () => {
          this.errorMessage.set('Could not load trip for editing.');
        },
      });
  }

  submit() {
    if (this.tripForm.invalid) {
      this.tripForm.markAllAsTouched();
      return;
    }

    const raw = this.tripForm.getRawValue();
    const payload = {
      title: raw.title!.trim(),
      country: raw.country!.trim(),
      city: raw.city!.trim(),
      startDate: raw.startDate!,
      endDate: raw.endDate!,
      image: raw.image?.trim() || '',
      description: raw.description?.trim() || '',
      status: raw.status!,
      budget: Number(raw.budget),
    };

    if (new Date(payload.endDate) < new Date(payload.startDate)) {
      this.errorMessage.set('End date must be on or after start date.');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const request$ = this.isEditMode()
      ? this.tripApi.updateTrip(this.tripId()!, payload)
      : this.tripApi.createTrip(payload);

    request$.pipe(finalize(() => this.isSaving.set(false))).subscribe({
      next: (res) => {
        this.router.navigate(['/trips', res.data.id]);
      },
      error: (err: HttpErrorResponse) => {
        const msg =
          (err.error as { error?: string })?.error ||
          'Failed to save trip. Please try again.';
        this.errorMessage.set(msg);
      },
    });
  }

  cancel() {
    if (this.isEditMode() && this.tripId()) {
      this.router.navigate(['/trips', this.tripId()]);
    } else {
      this.router.navigate(['/trips']);
    }
  }

  pageTitle(): string {
    return this.isEditMode() ? 'Edit Trip' : 'Create New Trip';
  }

  submitLabel(): string {
    if (this.isSaving()) return 'Saving...';
    return this.isEditMode() ? 'Save changes' : 'Create trip';
  }
}

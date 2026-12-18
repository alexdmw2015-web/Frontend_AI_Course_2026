import { Component, input } from '@angular/core';
import { TripStatus } from '../../../core/models/trip.model';
import { STATUS_LABELS } from '../../../core/constants/trip-status';

@Component({
  selector: 'app-status-badge',
  template: `
    <span
      class="inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
      [class]="badgeClass()"
    >
      {{ label() }}
    </span>
  `,
})
export class StatusBadgeComponent {
  status = input.required<TripStatus>();

  label() {
    return STATUS_LABELS[this.status()] ?? this.status();
  }

  badgeClass() {
    const s = this.status();
    if (s === 'planned') return 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80';
    if (s === 'ongoing') return 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80';
    if (s === 'completed') return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80';
    if (s === 'cancelled') return 'bg-stone-100 text-stone-500 ring-1 ring-stone-200/80';
    return 'bg-stone-100 text-stone-600';
  }
}

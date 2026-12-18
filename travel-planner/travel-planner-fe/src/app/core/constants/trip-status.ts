import { TripStatus } from '../models/trip.model';

export const TRIP_STATUSES: TripStatus[] = ['planned', 'ongoing', 'completed', 'cancelled'];

export const STATUS_LABELS: Record<TripStatus, string> = {
  planned: 'Planned',
  ongoing: 'Ongoing',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

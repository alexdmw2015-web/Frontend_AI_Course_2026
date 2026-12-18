import { TripStatus } from './trip.model';

export interface TripFormValue {
  title: string;
  country: string;
  city: string;
  startDate: string;
  endDate: string;
  image: string;
  description: string;
  status: TripStatus;
  budget: number;
}

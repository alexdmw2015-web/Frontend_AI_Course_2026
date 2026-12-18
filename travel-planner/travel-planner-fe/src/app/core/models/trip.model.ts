import { Activity } from './activity.model';

export type TripStatus = 'planned' | 'ongoing' | 'completed' | 'cancelled';

export interface WeatherSummary {
  temp: number;
  condition: string;
  icon?: string;
}

export interface Trip {
  id: string;
  title: string;
  country: string;
  city: string;
  startDate: string;
  endDate: string;
  image: string;
  description: string;
  status: TripStatus;
  budget: number;
  weatherSummary: WeatherSummary;
  activities: Activity[];
  notes: string;
  isFavorite: boolean;
}

export interface TripListParams {
  q?: string;
  country?: string;
  city?: string;
  status?: string;
  favorite?: boolean;
  minBudget?: number;
  maxBudget?: number;
}

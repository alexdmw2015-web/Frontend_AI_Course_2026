import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Trip, TripListParams, TripStatus } from '../models/trip.model';
import { TripFormValue } from '../models/trip-form.model';
import { Activity } from '../models/activity.model';
import { ApiResponse } from '../models/api-response.model';
import { WeatherSummary } from '../models/trip.model';

@Injectable({ providedIn: 'root' })
export class TripApiService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/trips`;

  getTrips(params?: TripListParams): Observable<ApiResponse<Trip[]>> {
    return this.http.get<ApiResponse<Trip[]>>(this.baseUrl, {
      params: this.buildHttpParams(params),
    });
  }

  searchTrips(q: string, filters?: TripListParams): Observable<ApiResponse<Trip[]>> {
    const params = this.buildHttpParams({ ...filters, q });
    return this.http.get<ApiResponse<Trip[]>>(`${this.baseUrl}/search`, { params });
  }

  private buildHttpParams(params?: TripListParams): HttpParams {
    let httpParams = new HttpParams();
    if (!params) return httpParams;

    if (params.q) httpParams = httpParams.set('q', params.q);
    if (params.country) httpParams = httpParams.set('country', params.country);
    if (params.city) httpParams = httpParams.set('city', params.city);
    if (params.status) httpParams = httpParams.set('status', params.status);
    if (params.favorite) httpParams = httpParams.set('favorite', 'true');
    if (params.minBudget != null) {
      httpParams = httpParams.set('minBudget', params.minBudget.toString());
    }
    if (params.maxBudget != null) {
      httpParams = httpParams.set('maxBudget', params.maxBudget.toString());
    }
    return httpParams;
  }

  getTripById(id: string): Observable<ApiResponse<Trip>> {
    return this.http.get<ApiResponse<Trip>>(`${this.baseUrl}/${id}`);
  }

  updateStatus(id: string, status: TripStatus): Observable<ApiResponse<Trip>> {
    return this.http.patch<ApiResponse<Trip>>(`${this.baseUrl}/${id}/status`, { status });
  }

  getActivities(id: string): Observable<ApiResponse<Activity[]>> {
    return this.http.get<ApiResponse<Activity[]>>(`${this.baseUrl}/${id}/activities`);
  }

  getWeather(id: string): Observable<ApiResponse<{ weatherSummary: WeatherSummary }>> {
    return this.http.get<ApiResponse<{ weatherSummary: WeatherSummary }>>(
      `${this.baseUrl}/${id}/weather`
    );
  }

  updateNotes(id: string, notes: string): Observable<ApiResponse<Trip>> {
    return this.http.put<ApiResponse<Trip>>(`${this.baseUrl}/${id}/notes`, { notes });
  }

  toggleFavorite(id: string, isFavorite?: boolean): Observable<ApiResponse<Trip>> {
    const body = isFavorite !== undefined ? { isFavorite } : {};
    return this.http.post<ApiResponse<Trip>>(`${this.baseUrl}/${id}/favorite`, body);
  }

  createTrip(payload: TripFormValue): Observable<ApiResponse<Trip>> {
    return this.http.post<ApiResponse<Trip>>(this.baseUrl, payload);
  }

  updateTrip(id: string, payload: TripFormValue): Observable<ApiResponse<Trip>> {
    return this.http.put<ApiResponse<Trip>>(`${this.baseUrl}/${id}`, payload);
  }
}

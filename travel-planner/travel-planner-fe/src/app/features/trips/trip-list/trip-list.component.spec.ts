import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { Trip } from '../../../core/models/trip.model';
import { FavoritesService } from '../../../core/services/favorites.service';
import { TripApiService } from '../../../core/services/trip-api.service';
import { TripListComponent } from './trip-list.component';

describe('TripListComponent', () => {
  let fixture: ComponentFixture<TripListComponent>;
  let component: TripListComponent;

  const tripApiMock = {
    getTrips: vi.fn(),
    searchTrips: vi.fn(),
  };
  const favoritesServiceMock = {
    syncFromTrips: vi.fn(),
    updateLocal: vi.fn(),
  };

  const makeTrip = (id: string, city: string, country = 'France'): Trip => ({
    id,
    title: `${city} trip`,
    country,
    city,
    startDate: '2026-06-10',
    endDate: '2026-06-12',
    image: '',
    description: '',
    status: 'planned',
    budget: 1000,
    weatherSummary: { temp: 20, condition: 'Clear' },
    activities: [],
    notes: '',
    isFavorite: false,
  });

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [TripListComponent],
      providers: [
        provideRouter([]),
        { provide: TripApiService, useValue: tripApiMock },
        { provide: FavoritesService, useValue: favoritesServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TripListComponent);
    component = fixture.componentInstance;
  });

  it('passes active filters to the search endpoint with a search term', () => {
    const trip: Trip = {
      ...makeTrip('1', 'Paris', 'Japan'),
      status: 'ongoing',
      budget: 3000,
    };
    tripApiMock.searchTrips.mockReturnValue(of({ data: [trip], meta: { total: 1 } }));
    component.searchControl.setValue(' Paris ');
    component.filterForm.setValue({
      country: 'Japan',
      status: 'ongoing',
      minBudget: '0',
      maxBudget: '5000',
    });

    component.loadTrips();

    expect(tripApiMock.searchTrips).toHaveBeenCalledWith('Paris', {
      q: 'Paris',
      country: 'Japan',
      status: 'ongoing',
      minBudget: 0,
      maxBudget: 5000,
    });
    expect(tripApiMock.getTrips).not.toHaveBeenCalled();
    expect(component.trips()).toEqual([trip]);
    expect(component.totalCount()).toBe(1);
  });

  it('passes active filters to the trips endpoint when search is empty', () => {
    const trip = makeTrip('1', 'Paris');
    tripApiMock.getTrips.mockReturnValue(of({ data: [trip], meta: { total: 1 } }));
    component.filterForm.setValue({
      country: 'France',
      status: 'planned',
      minBudget: '500',
      maxBudget: '1500',
    });

    component.loadTrips();

    expect(tripApiMock.getTrips).toHaveBeenCalledWith({
      country: 'France',
      status: 'planned',
      minBudget: 500,
      maxBudget: 1500,
    });
    expect(tripApiMock.searchTrips).not.toHaveBeenCalled();
    expect(component.trips()).toEqual([trip]);
    expect(component.isLoading()).toBe(false);
    expect(component.hasError()).toBe(false);
  });

  it('hides cancelled trips even when search is active', () => {
    const activeTrip = makeTrip('1', 'Paris');
    const cancelledTrip: Trip = {
      ...makeTrip('2', 'London'),
      status: 'cancelled',
    };
    tripApiMock.searchTrips.mockReturnValue(
      of({ data: [activeTrip, cancelledTrip], meta: { total: 2 } })
    );
    component.searchControl.setValue('trip');

    component.loadTrips();

    expect(component.trips()).toEqual([activeTrip, cancelledTrip]);
    expect(component.visibleTrips()).toEqual([activeTrip]);
    expect(component.totalCount()).toBe(2);
  });

  it('shows the empty state when only cancelled trips are returned', () => {
    const cancelledTrip: Trip = {
      ...makeTrip('2', 'London'),
      status: 'cancelled',
    };
    tripApiMock.getTrips.mockReturnValue(
      of({ data: [cancelledTrip], meta: { total: 1 } })
    );

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-empty-state')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-trip-card')).toBeNull();
  });
});

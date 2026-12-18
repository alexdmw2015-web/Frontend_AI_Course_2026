import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { Activity } from '../../../core/models/activity.model';
import { Trip } from '../../../core/models/trip.model';
import { FavoritesService } from '../../../core/services/favorites.service';
import { TripApiService } from '../../../core/services/trip-api.service';
import { TripDetailComponent } from './trip-detail.component';

describe('TripDetailComponent', () => {
  let component: TripDetailComponent;
  const tripApiMock = {
    updateStatus: vi.fn(),
    updateNotes: vi.fn(),
  };

  const tripActivities: Activity[] = [
    { id: 'trip-day-1', title: 'Trip activity', day: 1 },
  ];

  const makeTrip = (activities: Activity[]): Trip => ({
    id: 'trip-1',
    title: 'Test trip',
    country: 'France',
    city: 'Paris',
    startDate: '2026-06-10',
    endDate: '2026-06-12',
    image: '',
    description: '',
    status: 'planned',
    budget: 1000,
    weatherSummary: { temp: 20, condition: 'Clear' },
    activities,
    notes: '',
    isFavorite: false,
  });

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [TripDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'trip-1' } } },
        },
        { provide: TripApiService, useValue: tripApiMock },
        { provide: FavoritesService, useValue: {} },
      ],
    }).compileComponents();

    component = TestBed.createComponent(TripDetailComponent).componentInstance;
  });

  it('uses the activities endpoint data when it is non-empty', () => {
    const endpointActivities: Activity[] = [
      { id: 'endpoint-day-2', title: 'Later activity', day: 2 },
    ];
    component.trip.set(makeTrip(tripActivities));
    component.activities.set(endpointActivities);

    expect(component.activityList()).toEqual(endpointActivities);
  });

  it('falls back to trip activities when the endpoint data is empty', () => {
    component.trip.set(makeTrip(tripActivities));
    component.activities.set([]);

    expect(component.activityList()).toEqual(tripActivities);
  });

  it('updates the fallback when trip data arrives after an empty activities response', () => {
    component.activities.set([]);

    expect(component.activitiesForDisplay()).toEqual([]);

    component.trip.set(makeTrip(tripActivities));

    expect(component.activitiesForDisplay()).toEqual(tripActivities);
    expect(component.activitiesByDay()).toEqual([
      { day: 1, items: tripActivities },
    ]);
  });

  it('groups activities by day in ascending order', () => {
    const dayTwoFirst: Activity = { id: 'day-2-first', title: 'First', day: 2 };
    const dayOne: Activity = { id: 'day-1', title: 'Earlier', day: 1 };
    const dayTwoSecond: Activity = { id: 'day-2-second', title: 'Second', day: 2 };
    component.activities.set([dayTwoFirst, dayOne, dayTwoSecond]);

    expect(component.getActivitiesByDay()).toEqual([
      { day: 1, items: [dayOne] },
      { day: 2, items: [dayTwoFirst, dayTwoSecond] },
    ]);
  });

  it('updates the displayed trip after a successful status change', () => {
    const currentTrip = makeTrip(tripActivities);
    const updatedTrip: Trip = { ...currentTrip, status: 'ongoing' };
    component.trip.set(currentTrip);
    tripApiMock.updateStatus.mockReturnValue(of({ data: updatedTrip }));

    const select = document.createElement('select');
    select.innerHTML = '<option value="ongoing">Ongoing</option>';
    select.value = 'ongoing';
    select.addEventListener('change', (event) => component.onStatusChange(event));
    select.dispatchEvent(new Event('change'));

    expect(tripApiMock.updateStatus).toHaveBeenCalledWith('trip-1', 'ongoing');
    expect(component.trip()).toEqual(updatedTrip);
  });

  it('saves notes and clears the saved indicator after three seconds', () => {
    vi.useFakeTimers();
    try {
      const currentTrip = makeTrip(tripActivities);
      const updatedTrip: Trip = { ...currentTrip, notes: 'Packing list' };
      component.trip.set(currentTrip);
      component.notesControl.setValue('Packing list');
      tripApiMock.updateNotes.mockReturnValue(of({ data: updatedTrip }));

      component.saveNotes();

      expect(tripApiMock.updateNotes).toHaveBeenCalledWith('trip-1', 'Packing list');
      expect(component.trip()).toEqual(updatedTrip);
      expect(component.isSavingNotes()).toBe(false);
      expect(component.notesSaved()).toBe(true);

      vi.advanceTimersByTime(3000);
      expect(component.notesSaved()).toBe(false);
    } finally {
      vi.clearAllTimers();
      vi.useRealTimers();
    }
  });
});

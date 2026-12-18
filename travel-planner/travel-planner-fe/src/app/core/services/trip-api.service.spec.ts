import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TripApiService } from './trip-api.service';

describe('TripApiService', () => {
  let service: TripApiService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TripApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('sends search and filter parameters together', () => {
    service
      .searchTrips('Paris', {
        country: 'Japan',
        status: 'ongoing',
        minBudget: 0,
        maxBudget: 5000,
      })
      .subscribe();

    const request = httpTestingController.expectOne(
      (req) => req.url.endsWith('/trips/search')
    );
    expect(request.request.params.get('q')).toBe('Paris');
    expect(request.request.params.get('country')).toBe('Japan');
    expect(request.request.params.get('status')).toBe('ongoing');
    expect(request.request.params.get('minBudget')).toBe('0');
    expect(request.request.params.get('maxBudget')).toBe('5000');
    request.flush({ data: [], meta: { total: 0 } });
  });
});

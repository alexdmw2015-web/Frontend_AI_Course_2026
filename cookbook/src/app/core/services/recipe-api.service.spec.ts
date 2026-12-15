import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RecipeApiService } from './recipe-api.service';

describe('RecipeApiService', () => {
  let service: RecipeApiService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(RecipeApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('loads the recipe list', () => {
    service.getRecipes().subscribe();

    const request = httpTestingController.expectOne('http://localhost:3001/recipes');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('loads recipe details with an encoded id', () => {
    service.getRecipe('recipe/1').subscribe();

    const request = httpTestingController.expectOne(
      'http://localhost:3001/recipes/recipe%2F1',
    );
    expect(request.request.method).toBe('GET');
    request.flush({});
  });

  it('updates favorite status', () => {
    service.updateFavorite('1', true).subscribe();

    const request = httpTestingController.expectOne(
      'http://localhost:3001/recipes/1/favorite',
    );
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ isFavorite: true });
    request.flush({});
  });

  it('loads recently viewed recipes', () => {
    service.getRecentlyViewed().subscribe();

    const request = httpTestingController.expectOne(
      'http://localhost:3001/recipes/recently-viewed',
    );
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('records a recipe view without a request body', () => {
    service.recordView('1').subscribe();

    const request = httpTestingController.expectOne(
      'http://localhost:3001/recipes/1/view',
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeNull();
    request.flush(null);
  });
});

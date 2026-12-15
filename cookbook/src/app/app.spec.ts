import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { of } from 'rxjs';
import { RecipeApiService } from './core/services/recipe-api.service';
import { routes } from './app.routes';

describe('App routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        {
          provide: RecipeApiService,
          useValue: {
            getRecipes: () => of([]),
            getRecentlyViewed: () => of([]),
            getRecipe: () =>
              of({
                id: '42',
                title: 'Pasta Carbonara',
                category: 'Italian',
                image: '/pasta.jpg',
                cookTime: 25,
                ingredients: ['Pasta'],
                instructions: 'Cook the pasta.',
                isFavorite: false,
              }),
            recordView: () => of(undefined),
            updateFavorite: () =>
              of({
                id: '42',
                title: 'Pasta Carbonara',
                category: 'Italian',
                image: '/pasta.jpg',
                cookTime: 25,
                isFavorite: true,
              }),
          },
        },
      ],
    });
  });

  it('renders the home page at the root URL', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/');

    expect(harness.routeNativeElement?.textContent).toContain('CookBook');
  });

  it('renders a recipe details page for a recipe URL', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/recipes/42');

    expect(harness.routeNativeElement?.textContent).toContain('Pasta Carbonara');
  });

  it('renders a not found page for unknown URLs', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/unknown');

    expect(harness.routeNativeElement?.textContent).toContain('Page not found');
  });
});

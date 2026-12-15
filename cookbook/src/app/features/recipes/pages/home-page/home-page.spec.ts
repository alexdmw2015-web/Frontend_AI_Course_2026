import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { RecipeListItem, RecipeSummary } from '../../../../core/models/recipe.model';
import { RecipeApiService } from '../../../../core/services/recipe-api.service';
import { HomePage } from './home-page';

const recipes: RecipeListItem[] = [
  {
    id: '1',
    title: 'Pasta Carbonara',
    category: 'Italian',
    image: '/pasta.jpg',
    cookTime: 25,
    isFavorite: false,
  },
  {
    id: '2',
    title: 'Greek Salad',
    category: 'Mediterranean',
    image: '/salad.jpg',
    cookTime: 10,
    isFavorite: true,
  },
];

const recipeApiMock = {
  getRecipes: vi.fn(() => of(recipes)),
  getRecentlyViewed: vi.fn(() => of<RecipeSummary[]>([])),
  updateFavorite: vi.fn((id: string, isFavorite: boolean) =>
    of({ ...recipes.find((recipe) => recipe.id === id)!, isFavorite }),
  ),
};

describe('HomePage', () => {
  beforeEach(async () => {
    recipeApiMock.getRecipes.mockReturnValue(of(recipes));
    recipeApiMock.getRecentlyViewed.mockReturnValue(of([]));
    recipeApiMock.updateFavorite.mockImplementation((id, isFavorite) =>
      of({ ...recipes.find((recipe) => recipe.id === id)!, isFavorite }),
    );

    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        { provide: RecipeApiService, useValue: recipeApiMock },
      ],
    }).compileComponents();
  });

  it('filters recipes by title without case sensitivity', async () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const search = fixture.nativeElement.querySelector(
      '#recipe-search',
    ) as HTMLInputElement;
    search.value = 'pAsTa';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const list = fixture.nativeElement.querySelector(
      'section[aria-labelledby="all-recipes-heading"]',
    ) as HTMLElement;
    expect(list.querySelectorAll('app-recipe-card')).toHaveLength(1);
    expect(list.textContent).toContain('Pasta Carbonara');
  });

  it('filters recipes by category', async () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const filter = fixture.nativeElement.querySelector(
      '#category-filter',
    ) as HTMLSelectElement;
    filter.value = 'Italian';
    filter.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const list = fixture.nativeElement.querySelector(
      'section[aria-labelledby="all-recipes-heading"]',
    ) as HTMLElement;
    expect(list.querySelectorAll('app-recipe-card')).toHaveLength(1);
    expect(list.textContent).toContain('Pasta Carbonara');
  });

  it('renders only the five most recent items in API order', async () => {
    const recentlyViewed = Array.from({ length: 7 }, (_, index) => ({
      id: `${index + 1}`,
      title: `Recipe ${index + 1}`,
      category: 'Italian',
      image: `/recipe-${index + 1}.jpg`,
      cookTime: 20,
    }));
    recipeApiMock.getRecentlyViewed.mockReturnValue(of(recentlyViewed));

    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const list = fixture.nativeElement.querySelector(
      'section[aria-labelledby="recent-heading"]',
    ) as HTMLElement;
    expect(list.querySelectorAll('app-recipe-card')).toHaveLength(5);
    expect(list.textContent).toContain('Recipe 1');
    expect(list.textContent).not.toContain('Recipe 6');
  });

  it('updates favorite state after the API confirms the change', async () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const addButton = fixture.nativeElement.querySelector(
      'section[aria-labelledby="all-recipes-heading"] button[aria-label^="Add Pasta"]',
    ) as HTMLButtonElement;
    addButton.click();
    fixture.detectChanges();

    expect(recipeApiMock.updateFavorite).toHaveBeenCalledWith('1', true);
    const removeButton = fixture.nativeElement.querySelector(
      'section[aria-labelledby="favorites-heading"] button[aria-label^="Remove Pasta"]',
    ) as HTMLButtonElement;
    expect(removeButton).toBeTruthy();
  });

  it('removes a recipe from favorites after the API confirms the change', async () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const removeButton = fixture.nativeElement.querySelector(
      'section[aria-labelledby="favorites-heading"] button[aria-label^="Remove Greek Salad"]',
    ) as HTMLButtonElement;
    removeButton.click();
    fixture.detectChanges();

    expect(recipeApiMock.updateFavorite).toHaveBeenCalledWith('2', false);
    expect(
      fixture.nativeElement.querySelector(
        'section[aria-labelledby="favorites-heading"] button[aria-label^="Remove Greek Salad"]',
      ),
    ).toBeNull();
  });

  it('keeps favorite state and displays an error when the API update fails', async () => {
    recipeApiMock.updateFavorite.mockReturnValue(
      throwError(() => new Error('Request failed')),
    );

    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const addButton = fixture.nativeElement.querySelector(
      'section[aria-labelledby="all-recipes-heading"] button[aria-label^="Add Pasta"]',
    ) as HTMLButtonElement;
    addButton.click();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[role="alert"]')?.textContent,
    ).toContain('Could not update favorites');
    expect(addButton.getAttribute('aria-pressed')).toBe('false');
  });
});

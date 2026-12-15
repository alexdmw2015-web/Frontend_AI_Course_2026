import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { RecipeDetails } from '../../../../core/models/recipe.model';
import { RecipeApiService } from '../../../../core/services/recipe-api.service';
import { RecipeDetailPage } from './recipe-detail-page';

const recipe: RecipeDetails = {
  id: '1',
  title: 'Pasta Carbonara',
  category: 'Italian',
  image: '/pasta.jpg',
  cookTime: 25,
  ingredients: ['Pasta', 'Eggs'],
  instructions: 'Cook the pasta and mix the ingredients.',
  isFavorite: false,
};

const recipeApiMock = {
  getRecipe: vi.fn(() => of(recipe)),
  recordView: vi.fn(() => of(undefined)),
  updateFavorite: vi.fn((_id: string, isFavorite: boolean) =>
    of({ ...recipe, isFavorite }),
  ),
};

describe('RecipeDetailPage', () => {
  beforeEach(async () => {
    recipeApiMock.getRecipe.mockReturnValue(of(recipe));
    recipeApiMock.recordView.mockReturnValue(of(undefined));
    recipeApiMock.updateFavorite.mockImplementation((_id, isFavorite) =>
      of({ ...recipe, isFavorite }),
    );

    await TestBed.configureTestingModule({
      imports: [RecipeDetailPage],
      providers: [
        provideRouter([]),
        {
          provide: RecipeApiService,
          useValue: recipeApiMock,
        },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ id: recipe.id })),
          },
        },
      ],
    }).compileComponents();
  });

  it('loads recipe details and records the view on opening', async () => {
    const fixture = TestBed.createComponent(RecipeDetailPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(recipeApiMock.getRecipe).toHaveBeenCalledWith('1');
    expect(recipeApiMock.recordView).toHaveBeenCalledWith('1');
    expect(fixture.nativeElement.textContent).toContain('Pasta Carbonara');
    expect(fixture.nativeElement.textContent).toContain('Eggs');
  });

  it('updates favorite status after the API confirms the change', async () => {
    const fixture = TestBed.createComponent(RecipeDetailPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const favoriteButton = fixture.nativeElement.querySelector(
      'button[aria-pressed="false"]',
    ) as HTMLButtonElement;
    favoriteButton.click();
    fixture.detectChanges();

    expect(recipeApiMock.updateFavorite).toHaveBeenCalledWith('1', true);
    expect(
      fixture.nativeElement.querySelector('button[aria-pressed="true"]'),
    ).toBeTruthy();
  });

  it('shows an error when recording a view fails', async () => {
    recipeApiMock.recordView.mockReturnValue(
      throwError(() => new Error('Request failed')),
    );

    const fixture = TestBed.createComponent(RecipeDetailPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Could not add this recipe to recently viewed',
    );
  });
});

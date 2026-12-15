import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { RecipeListItem, RecipeSummary } from '../../../../core/models/recipe.model';
import { RecipeApiService } from '../../../../core/services/recipe-api.service';
import { RecipeCardComponent } from '../../components/recipe-card/recipe-card';

@Component({
  imports: [RecipeCardComponent],
  selector: 'app-home-page',
  template: `
    <main class="min-h-screen bg-stone-50 px-8 py-12 text-stone-900">
      <div class="mx-auto max-w-7xl">
        <header class="mb-12">
          <p class="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800">
            Your everyday cookbook
          </p>
          <h1 class="text-5xl font-semibold tracking-tight">CookBook</h1>
          <p class="mt-4 max-w-xl text-lg text-stone-600">
            Discover something delicious to make today.
          </p>
        </header>

        <div class="mb-12 flex items-center gap-4">
          <label class="sr-only" for="recipe-search">Search recipes</label>
          <input
            class="w-full max-w-lg rounded-xl border border-stone-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
            id="recipe-search"
            type="search"
            placeholder="Search by recipe name"
            [value]="searchTerm()"
            (input)="onSearch($event)"
          />
          <label class="sr-only" for="category-filter">Filter by category</label>
          <select
            class="rounded-xl border border-stone-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
            id="category-filter"
            [value]="selectedCategory()"
            (change)="onCategoryChange($event)"
          >
            <option value="">All categories</option>
            @for (category of categories(); track category) {
              <option [value]="category">{{ category }}</option>
            }
          </select>
        </div>

        <section class="mb-12" aria-labelledby="favorites-heading">
          <div class="mb-5 flex items-end justify-between">
            <div>
              <p class="mb-1 text-sm font-medium uppercase tracking-wide text-emerald-800">
                Saved for later
              </p>
              <h2 class="text-2xl font-semibold" id="favorites-heading">Favorite Recipes</h2>
            </div>
          </div>
          @if (favoriteError()) {
            <p
              class="mb-4 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800"
              role="alert"
            >
              {{ favoriteError() }}
            </p>
          }
          @if (recipesLoading()) {
            <p class="animate-pulse rounded-xl bg-white px-5 py-4 text-stone-600" role="status">
              Loading favorite recipes…
            </p>
          } @else if (recipesError()) {
            <p class="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800" role="alert">
              {{ recipesError() }}
            </p>
          } @else if (favoriteRecipes().length === 0) {
            <p class="rounded-xl border border-dashed border-stone-300 p-6 text-stone-600">
              No favorite recipes yet.
            </p>
          } @else {
            <div class="grid grid-cols-3 gap-6">
              @for (recipe of favoriteRecipes(); track recipe.id) {
                <app-recipe-card
                  [recipe]="recipe"
                  [priority]="$first"
                  [isFavorite]="true"
                  [isFavoriteUpdating]="pendingFavoriteIds().has(recipe.id)"
                  (favoriteChange)="toggleFavorite($event)"
                />
              }
            </div>
          }
        </section>

        <section class="mb-12" aria-labelledby="recent-heading">
          <div class="mb-5">
            <p class="mb-1 text-sm font-medium uppercase tracking-wide text-emerald-800">
              Pick up where you left off
            </p>
            <h2 class="text-2xl font-semibold" id="recent-heading">Recently Viewed</h2>
          </div>
          @if (recentlyViewedLoading()) {
            <p class="animate-pulse rounded-xl bg-white px-5 py-4 text-stone-600" role="status">
              Loading recent recipes…
            </p>
          } @else if (recentlyViewedError()) {
            <p class="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800" role="alert">
              {{ recentlyViewedError() }}
            </p>
          } @else if (recentRecipes().length === 0) {
            <p class="rounded-xl border border-dashed border-stone-300 p-6 text-stone-600">
              Recipes you open will appear here.
            </p>
          } @else {
            <div class="grid grid-cols-3 gap-6">
              @for (recipe of recentRecipes(); track recipe.id) {
                <app-recipe-card
                  [recipe]="recipe"
                  [priority]="$first"
                  [isFavorite]="isRecipeFavorite(recipe)"
                  [isFavoriteUpdating]="pendingFavoriteIds().has(recipe.id)"
                  (favoriteChange)="toggleFavorite($event)"
                />
              }
            </div>
          }
        </section>

        <section aria-labelledby="all-recipes-heading">
          <div class="mb-5 flex items-end justify-between">
            <div>
              <p class="mb-1 text-sm font-medium uppercase tracking-wide text-emerald-800">
                Find your next meal
              </p>
              <h2 class="text-2xl font-semibold" id="all-recipes-heading">All Recipes</h2>
            </div>
            @if (!recipesLoading() && !recipesError()) {
              <p class="text-sm text-stone-600">
                {{ filteredRecipes().length }} recipes
              </p>
            }
          </div>

          @if (recipesLoading()) {
            <p class="animate-pulse rounded-xl bg-white px-5 py-4 text-stone-600" role="status">
              Loading recipes…
            </p>
          } @else if (recipesError()) {
            <p class="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800" role="alert">
              {{ recipesError() }}
            </p>
          } @else if (filteredRecipes().length === 0) {
            <p class="rounded-xl border border-dashed border-stone-300 p-6 text-stone-600">
              No recipes match your search.
            </p>
          } @else {
            <div class="grid grid-cols-3 gap-6">
              @for (recipe of filteredRecipes(); track recipe.id) {
                <app-recipe-card
                  [recipe]="recipe"
                  [priority]="$first"
                  [isFavorite]="recipe.isFavorite"
                  [isFavoriteUpdating]="pendingFavoriteIds().has(recipe.id)"
                  (favoriteChange)="toggleFavorite($event)"
                />
              }
            </div>
          }
        </section>
      </div>
    </main>
  `,
})
export class HomePage implements OnInit {
  private readonly recipeApi = inject(RecipeApiService);

  protected readonly recipes = signal<RecipeListItem[]>([]);
  protected readonly recentlyViewed = signal<RecipeSummary[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly selectedCategory = signal('');
  protected readonly recipesLoading = signal(true);
  protected readonly recentlyViewedLoading = signal(true);
  protected readonly recipesError = signal('');
  protected readonly recentlyViewedError = signal('');
  protected readonly favoriteError = signal('');
  protected readonly pendingFavoriteIds = signal<ReadonlySet<string>>(new Set());

  protected readonly categories = computed(() =>
    [...new Set(this.recipes().map((recipe) => recipe.category))].sort((a, b) =>
      a.localeCompare(b),
    ),
  );
  protected readonly favoriteRecipes = computed(() =>
    this.recipes().filter((recipe) => recipe.isFavorite),
  );
  protected readonly filteredRecipes = computed(() => {
    const searchTerm = this.searchTerm().trim().toLocaleLowerCase();
    const category = this.selectedCategory();

    return this.recipes().filter(
      (recipe) =>
        recipe.title.toLocaleLowerCase().includes(searchTerm) &&
        (!category || recipe.category === category),
    );
  });
  protected readonly recentRecipes = computed(() => this.recentlyViewed().slice(0, 5));

  ngOnInit(): void {
    this.recipeApi.getRecipes().subscribe({
      next: (recipes) => {
        this.recipes.set(recipes);
        this.recipesLoading.set(false);
      },
      error: () => {
        this.recipesError.set('Could not load recipes. Please try again later.');
        this.recipesLoading.set(false);
      },
    });

    this.recipeApi.getRecentlyViewed().subscribe({
      next: (recipes) => {
        this.recentlyViewed.set(recipes);
        this.recentlyViewedLoading.set(false);
      },
      error: () => {
        this.recentlyViewedError.set('Could not load recently viewed recipes.');
        this.recentlyViewedLoading.set(false);
      },
    });
  }

  protected onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected onCategoryChange(event: Event): void {
    this.selectedCategory.set((event.target as HTMLSelectElement).value);
  }

  protected isRecipeFavorite(recipe: RecipeSummary): boolean {
    return this.recipes().find((item) => item.id === recipe.id)?.isFavorite ?? false;
  }

  protected toggleFavorite(recipeId: string): void {
    if (this.pendingFavoriteIds().has(recipeId)) {
      return;
    }

    const recipe = this.recipes().find((item) => item.id === recipeId);
    if (!recipe) {
      this.favoriteError.set('Could not update favorites. Please try again.');
      return;
    }

    this.favoriteError.set('');
    this.pendingFavoriteIds.update((ids) => new Set(ids).add(recipeId));
    this.recipeApi
      .updateFavorite(recipeId, !recipe.isFavorite)
      .pipe(
        finalize(() => {
          this.pendingFavoriteIds.update((ids) => {
            const updatedIds = new Set(ids);
            updatedIds.delete(recipeId);
            return updatedIds;
          });
        }),
      )
      .subscribe({
        next: (updatedRecipe) => {
          this.recipes.update((items) =>
            items.map((item) =>
              item.id === updatedRecipe.id
                ? { ...item, isFavorite: updatedRecipe.isFavorite }
                : item,
            ),
          );
        },
        error: () => {
          this.favoriteError.set('Could not update favorites. Please try again.');
        },
      });
  }
}

import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, catchError, distinctUntilChanged, finalize, map, switchMap, tap } from 'rxjs';
import { RecipeDetails } from '../../../../core/models/recipe.model';
import { RecipeApiService } from '../../../../core/services/recipe-api.service';

@Component({
  imports: [RouterLink],
  selector: 'app-recipe-detail-page',
  template: `
    <main class="min-h-screen bg-stone-50 px-8 py-10 text-stone-900">
      <div class="mx-auto max-w-6xl">
        <a
          class="inline-flex items-center gap-2 text-sm font-medium text-emerald-800 hover:underline"
          routerLink="/"
        >
          <span aria-hidden="true">←</span>
          All recipes
        </a>

        @if (viewError()) {
          <p
            class="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"
            role="alert"
          >
            {{ viewError() }}
          </p>
        }

        @if (loading()) {
          <p class="mt-8 animate-pulse rounded-2xl bg-white px-6 py-16 text-center text-stone-600" role="status">
            Loading recipe…
          </p>
        } @else if (recipeError()) {
          <p
            class="mt-8 rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center text-red-800"
            role="alert"
          >
            {{ recipeError() }}
          </p>
        } @else if (recipe(); as currentRecipe) {
          <article class="mt-8 overflow-hidden rounded-3xl bg-white shadow-sm">
            <div class="grid grid-cols-2">
              <img
                class="h-full min-h-[32rem] w-full object-cover"
                [src]="currentRecipe.image"
                [alt]="currentRecipe.title"
              />
              <div class="p-10">
                <p class="text-sm font-semibold uppercase tracking-wide text-emerald-800">
                  {{ currentRecipe.category }}
                </p>
                <h1 class="mt-3 text-4xl font-semibold tracking-tight">
                  {{ currentRecipe.title }}
                </h1>
                <p class="mt-4 text-stone-600">{{ currentRecipe.cookTime }} min</p>
                <button
                  class="mt-6 rounded-full border border-stone-300 px-5 py-2.5 font-medium transition hover:border-rose-700 hover:text-rose-800 disabled:cursor-wait disabled:opacity-60"
                  type="button"
                  [attr.aria-pressed]="currentRecipe.isFavorite"
                  [disabled]="favoriteUpdating()"
                  (click)="toggleFavorite()"
                >
                  {{ currentRecipe.isFavorite ? 'Remove from favorites' : 'Add to favorites' }}
                </button>
                @if (favoriteError()) {
                  <p
                    class="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800"
                    role="alert"
                  >
                    {{ favoriteError() }}
                  </p>
                }

                <section class="mt-10" aria-labelledby="ingredients-heading">
                  <h2 class="text-xl font-semibold" id="ingredients-heading">Ingredients</h2>
                  <ul class="mt-4 list-disc space-y-2 pl-5 text-stone-700">
                    @for (ingredient of currentRecipe.ingredients; track $index) {
                      <li>{{ ingredient }}</li>
                    }
                  </ul>
                </section>

                <section class="mt-10" aria-labelledby="instructions-heading">
                  <h2 class="text-xl font-semibold" id="instructions-heading">
                    Instructions
                  </h2>
                  <p class="mt-4 whitespace-pre-line leading-7 text-stone-700">
                    {{ currentRecipe.instructions }}
                  </p>
                </section>
              </div>
            </div>
          </article>
        }
      </div>
    </main>
  `,
})
export class RecipeDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly recipeApi = inject(RecipeApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly recipe = signal<RecipeDetails | null>(null);
  protected readonly loading = signal(true);
  protected readonly recipeError = signal('');
  protected readonly viewError = signal('');
  protected readonly favoriteError = signal('');
  protected readonly favoriteUpdating = signal(false);

  ngOnInit(): void {
    const recipeId$ = this.route.paramMap.pipe(
      map((params) => params.get('id')),
      distinctUntilChanged(),
    );

    recipeId$
      .pipe(
        switchMap((id) => {
          this.recipe.set(null);
          this.recipeError.set('');

          if (!id) {
            this.loading.set(false);
            this.recipeError.set('Recipe not found.');
            return EMPTY;
          }

          this.loading.set(true);
          return this.recipeApi.getRecipe(id).pipe(
            tap((recipe) => this.recipe.set(recipe)),
            catchError(() => {
              this.recipeError.set('Could not load this recipe. Please try again later.');
              return EMPTY;
            }),
            finalize(() => this.loading.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();

    recipeId$
      .pipe(
        switchMap((id) => {
          this.viewError.set('');

          if (!id) {
            return EMPTY;
          }

          return this.recipeApi.recordView(id).pipe(
            catchError(() => {
              this.viewError.set('Could not add this recipe to recently viewed.');
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  protected toggleFavorite(): void {
    const currentRecipe = this.recipe();
    if (!currentRecipe || this.favoriteUpdating()) {
      return;
    }

    this.favoriteError.set('');
    this.favoriteUpdating.set(true);
    this.recipeApi
      .updateFavorite(currentRecipe.id, !currentRecipe.isFavorite)
      .pipe(
        finalize(() => this.favoriteUpdating.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (updatedRecipe) => {
          if (updatedRecipe.id === currentRecipe.id) {
            this.recipe.update((recipe) =>
              recipe ? { ...recipe, isFavorite: updatedRecipe.isFavorite } : recipe,
            );
          }
        },
        error: () => {
          this.favoriteError.set('Could not update favorites. Please try again.');
        },
      });
  }
}

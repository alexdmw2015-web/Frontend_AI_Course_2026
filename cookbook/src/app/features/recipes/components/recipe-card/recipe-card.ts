import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeSummary } from '../../../../core/models/recipe.model';

@Component({
  imports: [RouterLink],
  selector: 'app-recipe-card',
  template: `
    <article
      class="relative overflow-hidden rounded-2xl border border-stone-200 bg-white transition-shadow hover:shadow-lg"
    >
      <button
        class="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-full bg-white text-rose-700 shadow transition hover:scale-105 disabled:cursor-wait disabled:opacity-60"
        type="button"
        [attr.aria-label]="
          isFavorite ? 'Remove ' + recipe.title + ' from favorites' : 'Add ' + recipe.title + ' to favorites'
        "
        [attr.aria-pressed]="isFavorite"
        [disabled]="isFavoriteUpdating"
        (click)="favoriteChange.emit(recipe.id)"
      >
        <svg
          aria-hidden="true"
          class="size-5"
          [attr.fill]="isFavorite ? 'currentColor' : 'none'"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="1.8"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"
          />
        </svg>
      </button>
      <a class="block" [routerLink]="['/recipes', recipe.id]">
        <img
          class="aspect-[4/3] w-full object-cover"
          [src]="recipe.image"
          [alt]="recipe.title"
          [attr.loading]="priority ? 'eager' : 'lazy'"
          [attr.fetchpriority]="priority ? 'high' : 'auto'"
        />
        <div class="p-5">
          <p class="text-sm font-medium text-emerald-800">{{ recipe.category }}</p>
          <h3 class="mt-2 text-xl font-semibold text-stone-900">{{ recipe.title }}</h3>
          <p class="mt-3 text-sm text-stone-600">{{ recipe.cookTime }} min</p>
        </div>
      </a>
    </article>
  `,
})
export class RecipeCardComponent {
  @Input({ required: true }) recipe!: RecipeSummary;
  @Input() isFavorite = false;
  @Input() isFavoriteUpdating = false;
  @Input() priority = false;
  @Output() favoriteChange = new EventEmitter<string>();
}

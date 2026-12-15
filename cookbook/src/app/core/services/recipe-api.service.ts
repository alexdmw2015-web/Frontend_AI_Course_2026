import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RecipeDetails, RecipeListItem, RecipeSummary } from '../models/recipe.model';

@Injectable({
  providedIn: 'root',
})
export class RecipeApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3001';

  getRecipes(): Observable<RecipeListItem[]> {
    return this.http.get<RecipeListItem[]>(`${this.apiUrl}/recipes`);
  }

  getRecipe(id: string): Observable<RecipeDetails> {
    return this.http.get<RecipeDetails>(`${this.apiUrl}/recipes/${encodeURIComponent(id)}`);
  }

  updateFavorite(id: string, isFavorite: boolean): Observable<RecipeListItem> {
    return this.http.patch<RecipeListItem>(
      `${this.apiUrl}/recipes/${encodeURIComponent(id)}/favorite`,
      { isFavorite },
    );
  }

  getRecentlyViewed(): Observable<RecipeSummary[]> {
    return this.http.get<RecipeSummary[]>(`${this.apiUrl}/recipes/recently-viewed`);
  }

  recordView(id: string): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/recipes/${encodeURIComponent(id)}/view`,
      null,
    );
  }
}

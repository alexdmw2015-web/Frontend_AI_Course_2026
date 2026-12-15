export interface RecipeSummary {
  id: string;
  title: string;
  category: string;
  image: string;
  cookTime: number;
}

export interface RecipeListItem extends RecipeSummary {
  isFavorite: boolean;
}

export interface RecipeDetails extends RecipeSummary {
  ingredients: string[];
  instructions: string;
  isFavorite: boolean;
}

export type Difficulty = 'Fácil' | 'Media' | 'Elaborada';

export type RecipeTag = 'sin-horno' | 'vegetariana' | 'economica' | 'aprovechamiento' | 'dulce';

export interface Ingredient {
  /** Cantidad para las raciones base. Sin cantidad = "al gusto". */
  quantity?: number;
  /** Unidad (g, ml, cda, diente…). Sin unidad = piezas. */
  unit?: string;
  name: string;
  /** Plural del nombre cuando se cuenta por piezas (huevo → huevos). */
  plural?: string;
}

export interface Recipe {
  summary: string;
  servings: number;
  /** Minutos de trabajo y cocción. */
  prepMinutes: number;
  /** Tiempo de espera sin intervención (reposo, nevera…). */
  restLabel?: string;
  difficulty: Difficulty;
  tags: RecipeTag[];
  ingredients: Ingredient[];
  steps: string[];
  /** Consejo propio de RecipesLog, no aparece en el vídeo. */
  tip: string;
}

export interface RecipeVideo {
  id: string;
  /** ID del vídeo de YouTube (Shorts). */
  videoId: string;
  title: string;
  author: string;
  category: string;
  /** Visualizaciones reales del vídeo en YouTube (instantánea, ver recipe-videos.data.ts). */
  views: number;
  recipe: Recipe;
}

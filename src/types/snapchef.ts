export type DietGoal =
  | 'All'
  | 'High Protein'
  | 'Quick 15-Min'
  | 'Under 20 Mins'
  | 'Vegetarian'
  | 'Low Calorie'
  | 'Low Carb';

export const DIET_GOALS: DietGoal[] = [
  'All',
  'High Protein',
  'Quick 15-Min',
  'Under 20 Mins',
  'Vegetarian',
  'Low Calorie',
  'Low Carb',
];

export type ActiveTab = 'saved' | 'scan' | 'grocery';

export interface CookingStep {
  stepNumber: number;
  instruction: string;
  timerSeconds?: number;
  timerLabel?: string;
}

export interface Recipe {
  id: string;
  title: string;
  tagline: string;
  prepTimeMinutes: number;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  matchScore: number;
  usedIngredients: string[];
  missingIngredients: string[];
  dietTags: DietGoal[];
  servings: number;
  steps: CookingStep[];
  createdAt?: string;
}

export interface ScanRecord {
  id: string;
  imageUrl: string;
  isSample?: boolean;
  ingredients: string[];
  dietGoal: DietGoal;
  recipes: Recipe[];
  createdAt: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  recipeId?: string;
  recipeTitle?: string;
  checked: boolean;
  addedAt: string;
}

export type GenerationStage = 'idle' | 'scanning' | 'macros' | 'curating';

import { GroceryItem, Recipe, ScanRecord } from '../types/snapchef';

const KEYS = {
  SAVED_RECIPES: 'snapchef_saved_recipes_v1',
  SCAN_HISTORY: 'snapchef_scan_history_v1',
  GROCERY_LIST: 'snapchef_grocery_list_v1',
  CUSTOM_API_KEY: 'snapchef_custom_gemini_key_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Gracefully ignore storage quota errors on restricted devices
  }
}

export function loadSavedRecipes(): Recipe[] {
  return readJson<Recipe[]>(KEYS.SAVED_RECIPES, []);
}

export function saveSavedRecipes(recipes: Recipe[]): void {
  writeJson(KEYS.SAVED_RECIPES, recipes);
}

export function loadScanHistory(): ScanRecord[] {
  return readJson<ScanRecord[]>(KEYS.SCAN_HISTORY, []);
}

export function saveScanHistory(scans: ScanRecord[]): void {
  writeJson(KEYS.SCAN_HISTORY, scans.slice(0, 10));
}

export function loadGroceryList(): GroceryItem[] {
  return readJson<GroceryItem[]>(KEYS.GROCERY_LIST, []);
}

export function saveGroceryList(items: GroceryItem[]): void {
  writeJson(KEYS.GROCERY_LIST, items);
}

export function loadCustomApiKey(): string {
  try {
    return localStorage.getItem(KEYS.CUSTOM_API_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveCustomApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (!trimmed) {
      localStorage.removeItem(KEYS.CUSTOM_API_KEY);
    } else {
      localStorage.setItem(KEYS.CUSTOM_API_KEY, trimmed);
    }
  } catch {
    // Ignore storage error
  }
}

export function mergeMissingIngredients(
  existing: GroceryItem[],
  missingIngredients: string[],
  recipe: Pick<Recipe, 'id' | 'title'>
): { updated: GroceryItem[]; addedCount: number } {
  const existingNames = new Set(existing.map((i) => i.name.trim().toLowerCase()));
  const newItems: GroceryItem[] = [];

  for (const rawName of missingIngredients) {
    const clean = rawName.trim();
    if (!clean) continue;
    const normalized = clean.toLowerCase();
    if (!existingNames.has(normalized)) {
      existingNames.add(normalized);
      newItems.push({
        id: `gro-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: clean,
        recipeId: recipe.id,
        recipeTitle: recipe.title,
        checked: false,
        addedAt: new Date().toISOString(),
      });
    }
  }

  return {
    updated: [...newItems, ...existing],
    addedCount: newItems.length,
  };
}

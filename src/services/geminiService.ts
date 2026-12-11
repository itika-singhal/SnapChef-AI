import { DietGoal, GenerationStage, Recipe } from '../types/snapchef';
import { loadCustomApiKey } from './storageService';

const MODEL_NAME = 'gemini-2.5-flash';

export function resolveGeminiApiKey(): string {
  const custom = loadCustomApiKey();
  if (custom && custom !== 'your_gemini_api_key_here') return custom;

  const envKey =
    import.meta.env.VITE_GEMINI_API_KEY ||
    import.meta.env.GEMINI_API_KEY ||
    '';
  if (envKey && envKey !== 'your_gemini_api_key_here') return envKey;

  return '';
}

export function hasLiveGeminiKey(): boolean {
  return resolveGeminiApiKey().length > 0;
}

const SAMPLE_DETECTED_INGREDIENTS = [
  'Eggs',
  'Baby Spinach',
  'Paneer',
  'Vine Tomatoes',
  'Yellow Bell Pepper',
  'Greek Yogurt',
  'Lemon',
  'Garlic',
  'Cilantro',
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeIngredientName(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

export async function detectIngredientsFromImage(
  base64Data: string,
  mimeType: string,
  isSample = false
): Promise<{ ingredients: string[]; mode: 'gemini' | 'mock'; notice?: string }> {
  const apiKey = resolveGeminiApiKey();

  if (!apiKey) {
    await delay(1050);
    return {
      ingredients: isSample
        ? SAMPLE_DETECTED_INGREDIENTS
        : ['Eggs', 'Spinach', 'Paneer', 'Tomatoes', 'Bell Pepper', 'Garlic', 'Greek Yogurt'],
      mode: 'mock',
    };
  }

  try {
    const { GoogleGenAI, Type } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType,
              },
            },
            {
              text: 'Identify every visible food ingredient, produce item, protein, dairy, or condiment in this fridge or kitchen photo. Return clean, concise singular/common ingredient names (e.g., "Eggs", "Baby Spinach", "Paneer", "Tomatoes"). Limit to the 14 clearest items.',
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ingredients: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of detected food ingredients visible in the image.',
            },
          },
          required: ['ingredients'],
        },
      },
    });

    const parsed = JSON.parse(response.text ?? '{}') as { ingredients?: string[] };
    const cleanList = Array.from(
      new Set(
        (parsed.ingredients ?? [])
          .map(normalizeIngredientName)
          .filter((item) => item.length > 1)
      )
    );

    if (cleanList.length === 0) {
      return {
        ingredients: isSample ? SAMPLE_DETECTED_INGREDIENTS : ['Eggs', 'Spinach', 'Tomatoes'],
        mode: 'mock',
        notice: 'No ingredients clearly detected; loaded suggested items to edit.',
      };
    }

    return { ingredients: cleanList, mode: 'gemini' };
  } catch {
    return {
      ingredients: isSample
        ? SAMPLE_DETECTED_INGREDIENTS
        : ['Eggs', 'Spinach', 'Paneer', 'Tomatoes', 'Garlic', 'Lemon'],
      mode: 'mock',
      notice: 'Gemini API request failed; switched seamlessly to Demo Mode.',
    };
  }
}

function buildMockRecipes(ingredients: string[], dietGoal: DietGoal): Recipe[] {
  const lowerSet = new Set(ingredients.map((i) => i.toLowerCase()));
  const has = (keyword: string) =>
    ingredients.some((item) => item.toLowerCase().includes(keyword.toLowerCase()));

  const findMatched = (candidates: string[]): string[] =>
    candidates.filter((c) =>
      Array.from(lowerSet).some((u) => u.includes(c.toLowerCase()) || c.toLowerCase().includes(u))
    );

  const computeMatch = (used: string[], missing: string[]) => {
    const total = used.length + missing.length;
    if (total === 0) return 85;
    return Math.min(98, Math.max(62, Math.round((used.length / total) * 100)));
  };

  const primaryProtein = has('paneer')
    ? 'Paneer'
    : has('chicken')
      ? 'Chicken'
      : has('tofu')
        ? 'Tofu'
        : 'Eggs';

  const bowlUsed = findMatched([
    primaryProtein,
    'Eggs',
    'Baby Spinach',
    'Spinach',
    'Vine Tomatoes',
    'Tomatoes',
    'Garlic',
    'Lemon',
    'Cilantro',
  ]);
  const bowlUsedFinal =
    bowlUsed.length > 0 ? bowlUsed : ingredients.slice(0, Math.min(4, ingredients.length));
  const bowlMissing = ['Smoked Paprika', 'Olive Oil'];

  const skilletUsed = findMatched([
    'Eggs',
    'Paneer',
    'Yellow Bell Pepper',
    'Bell Pepper',
    'Baby Spinach',
    'Spinach',
    'Vine Tomatoes',
    'Tomatoes',
    'Garlic',
  ]);
  const skilletUsedFinal =
    skilletUsed.length > 0 ? skilletUsed : ingredients.slice(0, Math.min(4, ingredients.length));
  const skilletMissing = ['Cumin Seeds', 'Whole Wheat Tortilla'];

  const saladUsed = findMatched([
    'Greek Yogurt',
    'Lemon',
    'Cilantro',
    'Baby Spinach',
    'Spinach',
    'Vine Tomatoes',
    'Tomatoes',
    'Yellow Bell Pepper',
    'Bell Pepper',
    primaryProtein,
  ]);
  const saladUsedFinal =
    saladUsed.length > 0 ? saladUsed : ingredients.slice(0, Math.min(4, ingredients.length));
  const saladMissing = ['Toasted Pumpkin Seeds', 'Black Pepper'];

  const isLowCarb = dietGoal === 'Low Carb';
  const isQuick = dietGoal === 'Quick 15-Min' || dietGoal === 'Under 20 Mins';
  const isLowCal = dietGoal === 'Low Calorie';
  const isVegetarian = dietGoal === 'Vegetarian';

  const recipe1: Recipe = {
    id: `rec-${Date.now()}-1`,
    title:
      primaryProtein === 'Paneer'
        ? 'Charred Paneer & Spinach Power Skillet'
        : `Herb-Seared ${primaryProtein} & Spinach Skillet`,
    tagline: 'Golden pan-seared protein tossed with garlicky wilted greens and burst tomatoes.',
    prepTimeMinutes: isQuick ? 14 : 18,
    calories: isLowCal ? 340 : 445,
    proteinGrams: 34,
    carbsGrams: isLowCarb ? 9 : 16,
    fatGrams: isLowCal ? 14 : 22,
    matchScore: computeMatch(bowlUsedFinal, bowlMissing),
    usedIngredients: bowlUsedFinal,
    missingIngredients: bowlMissing,
    dietTags: ['High Protein', 'Under 20 Mins', 'Vegetarian', 'Low Carb'],
    servings: 1,
    steps: [
      {
        stepNumber: 1,
        instruction: `Pat ${primaryProtein.toLowerCase()} dry, cube into bite-sized pieces, and finely mince garlic.`,
        timerSeconds: 120,
        timerLabel: 'Prep & chop',
      },
      {
        stepNumber: 2,
        instruction:
          'Warm olive oil in a non-stick skillet over medium-high heat and sear protein with smoked paprika until golden on edges.',
        timerSeconds: 240,
        timerLabel: 'Sear until golden',
      },
      {
        stepNumber: 3,
        instruction:
          'Fold in minced garlic, halved tomatoes, and spinach leaves; sauté until spinach wilts and tomatoes blister.',
        timerSeconds: 180,
        timerLabel: 'Wilt greens',
      },
      {
        stepNumber: 4,
        instruction:
          'Remove from heat, squeeze fresh lemon juice over the skillet, and finish with chopped cilantro.',
      },
    ],
  };

  const recipe2: Recipe = {
    id: `rec-${Date.now()}-2`,
    title: isLowCarb
      ? 'Mediterranean Spinach & Pepper Egg Frittata'
      : 'Spiced Shakshuka-Style Egg & Pepper Skillet',
    tagline: 'Jammy baked eggs nestled in spiced roasted peppers, tomatoes, and fresh herbs.',
    prepTimeMinutes: 15,
    calories: isLowCal ? 310 : 390,
    proteinGrams: 27,
    carbsGrams: isLowCarb ? 8 : 19,
    fatGrams: 21,
    matchScore: computeMatch(skilletUsedFinal, isLowCarb ? ['Cumin Seeds'] : skilletMissing),
    usedIngredients: skilletUsedFinal,
    missingIngredients: isLowCarb ? ['Cumin Seeds'] : skilletMissing,
    dietTags: ['Quick 15-Min', 'Under 20 Mins', 'High Protein', 'Vegetarian', 'Low Carb'],
    servings: 1,
    steps: [
      {
        stepNumber: 1,
        instruction:
          'Dice bell peppers and tomatoes; bloom cumin seeds and minced garlic in a warm pan for fragrant aromatics.',
        timerSeconds: 90,
        timerLabel: 'Bloom spices',
      },
      {
        stepNumber: 2,
        instruction:
          'Simmer tomatoes and peppers together with a pinch of salt until thick and jammy.',
        timerSeconds: 240,
        timerLabel: 'Simmer sauce',
      },
      {
        stepNumber: 3,
        instruction:
          'Tuck in baby spinach, crack eggs into small wells, cover with a lid, and cook until whites set and yolks stay runny.',
        timerSeconds: 210,
        timerLabel: 'Set eggs',
      },
      {
        stepNumber: 4,
        instruction:
          'Top with a cool dollop of Greek yogurt and fresh cilantro; serve warm.',
      },
    ],
  };

  const recipe3: Recipe = {
    id: `rec-${Date.now()}-3`,
    title: isVegetarian
      ? 'Zesty Yogurt Herb Crunch Bowl'
      : 'Whipped Yogurt & Charred Veggie Protein Bowl',
    tagline: 'Creamy lemon-garlic yogurt base crowned with crisp peppers, greens, and toasted seeds.',
    prepTimeMinutes: 12,
    calories: isLowCal ? 285 : 355,
    proteinGrams: 24,
    carbsGrams: 14,
    fatGrams: 15,
    matchScore: computeMatch(saladUsedFinal, saladMissing),
    usedIngredients: saladUsedFinal,
    missingIngredients: saladMissing,
    dietTags: ['Quick 15-Min', 'Under 20 Mins', 'Low Calorie', 'Vegetarian'],
    servings: 1,
    steps: [
      {
        stepNumber: 1,
        instruction:
          'Whisk Greek yogurt with lemon zest, lemon juice, grated garlic, and cracked black pepper until silky.',
        timerSeconds: 90,
        timerLabel: 'Whisk dressing',
      },
      {
        stepNumber: 2,
        instruction:
          'Quickly blister bell pepper strips and tomatoes in a hot dry skillet for smoky sweetness.',
        timerSeconds: 180,
        timerLabel: 'Blister veggies',
      },
      {
        stepNumber: 3,
        instruction:
          'Spread whipped yogurt across a shallow bowl, layer fresh baby spinach, warm charred veggies, and toasted pumpkin seeds.',
      },
    ],
  };

  const all = [recipe1, recipe2, recipe3];
  if (dietGoal === 'All') return all;

  // Sort so recipes matching the chosen diet goal appear first
  return [...all].sort((a, b) => {
    const aMatch = a.dietTags.includes(dietGoal) ? 1 : 0;
    const bMatch = b.dietTags.includes(dietGoal) ? 1 : 0;
    return bMatch - aMatch;
  });
}

export async function generateRecipesFromIngredients(
  ingredients: string[],
  dietGoal: DietGoal,
  onStageChange?: (stage: GenerationStage) => void
): Promise<{ recipes: Recipe[]; mode: 'gemini' | 'mock'; notice?: string }> {
  onStageChange?.('scanning');

  const apiKey = resolveGeminiApiKey();

  if (!apiKey) {
    await delay(650);
    onStageChange?.('macros');
    await delay(650);
    onStageChange?.('curating');
    await delay(600);
    onStageChange?.('idle');
    return {
      recipes: buildMockRecipes(ingredients, dietGoal),
      mode: 'mock',
    };
  }

  try {
    const { GoogleGenAI, Type } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey });

    // Advance UI status cleanly while Gemini thinks
    const stageTimer1 = setTimeout(() => onStageChange?.('macros'), 1100);
    const stageTimer2 = setTimeout(() => onStageChange?.('curating'), 2300);

    const dietDirective =
      dietGoal === 'All'
        ? 'balanced, flavorful everyday meals'
        : `strictly optimized for the "${dietGoal}" goal`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `You are SnapChef AI, an expert nutritionist and chef.
Available fridge ingredients: ${ingredients.join(', ')}.
Target diet goal: ${dietDirective}.

Generate exactly 3 distinct, practical home recipes prioritizing the available ingredients above.
Rules:
- Maximize use of the available ingredients; list only genuinely needed extra items (like spices or 1-2 missing staples) in missingIngredients.
- Calculate realistic macros per serving (calories, proteinGrams, carbsGrams, fatGrams) and matchScore (0-100 integer representing % of recipe ingredients already in the fridge).
- Include clear, actionable cooking steps, adding timerSeconds and timerLabel whenever a step involves active cooking/simmering/resting time.
- Ensure dietTags accurately use values from: "High Protein", "Quick 15-Min", "Under 20 Mins", "Vegetarian", "Low Calorie", "Low Carb".`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recipes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  tagline: { type: Type.STRING },
                  prepTimeMinutes: { type: Type.INTEGER },
                  calories: { type: Type.INTEGER },
                  proteinGrams: { type: Type.INTEGER },
                  carbsGrams: { type: Type.INTEGER },
                  fatGrams: { type: Type.INTEGER },
                  matchScore: { type: Type.INTEGER },
                  usedIngredients: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  missingIngredients: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  dietTags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  servings: { type: Type.INTEGER },
                  steps: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        stepNumber: { type: Type.INTEGER },
                        instruction: { type: Type.STRING },
                        timerSeconds: { type: Type.INTEGER },
                        timerLabel: { type: Type.STRING },
                      },
                      required: ['stepNumber', 'instruction'],
                    },
                  },
                },
                required: [
                  'title',
                  'tagline',
                  'prepTimeMinutes',
                  'calories',
                  'proteinGrams',
                  'carbsGrams',
                  'fatGrams',
                  'matchScore',
                  'usedIngredients',
                  'missingIngredients',
                  'dietTags',
                  'servings',
                  'steps',
                ],
              },
            },
          },
          required: ['recipes'],
        },
      },
    });

    clearTimeout(stageTimer1);
    clearTimeout(stageTimer2);
    onStageChange?.('curating');
    await delay(250);
    onStageChange?.('idle');

    const parsed = JSON.parse(response.text ?? '{}') as {
      recipes?: Array<Omit<Recipe, 'id' | 'dietTags'> & { dietTags: string[] }>;
    };

    const validTags = new Set<string>([
      'All',
      'High Protein',
      'Quick 15-Min',
      'Under 20 Mins',
      'Vegetarian',
      'Low Calorie',
      'Low Carb',
    ]);

    const normalized: Recipe[] = (parsed.recipes ?? []).slice(0, 3).map((rec, index) => ({
      ...rec,
      id: `rec-${Date.now()}-${index + 1}`,
      matchScore: Math.max(10, Math.min(100, Math.round(rec.matchScore || 85))),
      dietTags: (rec.dietTags ?? []).filter((t): t is DietGoal => validTags.has(t)),
      steps: (rec.steps ?? []).map((s, sIdx) => ({
        ...s,
        stepNumber: s.stepNumber || sIdx + 1,
      })),
    }));

    if (normalized.length === 0) {
      return {
        recipes: buildMockRecipes(ingredients, dietGoal),
        mode: 'mock',
        notice: 'Could not parse recipes from Gemini response; showing smart fallback recipes.',
      };
    }

    return { recipes: normalized, mode: 'gemini' };
  } catch {
    onStageChange?.('idle');
    return {
      recipes: buildMockRecipes(ingredients, dietGoal),
      mode: 'mock',
      notice: 'Gemini API temporarily unavailable; generated smart offline recipes.',
    };
  }
}

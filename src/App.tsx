import { useEffect, useMemo, useRef, useState } from 'react';
import { ApiKeyModal } from './components/ApiKeyModal';
import { BottomNav } from './components/BottomNav';
import { GroceryListScreen } from './components/GroceryListScreen';
import { HomeScannerScreen } from './components/HomeScannerScreen';
import { IngredientVerificationDrawer } from './components/IngredientVerificationDrawer';
import { RecipeDetailView } from './components/RecipeDetailView';
import { RecipeResultsScreen } from './components/RecipeResultsScreen';
import { RecipeSkeletonLoader } from './components/RecipeSkeletonLoader';
import { SavedRecipesScreen } from './components/SavedRecipesScreen';
import {
  detectIngredientsFromImage,
  generateRecipesFromIngredients,
  hasLiveGeminiKey,
} from './services/geminiService';
import {
  loadGroceryList,
  loadSavedRecipes,
  loadScanHistory,
  mergeMissingIngredients,
  saveGroceryList,
  saveSavedRecipes,
  saveScanHistory,
} from './services/storageService';
import {
  ActiveTab,
  DietGoal,
  GenerationStage,
  GroceryItem,
  Recipe,
  ScanRecord,
} from './types/snapchef';
import { processImageFile, processImageUrl } from './utils/imageUtils';

type ScanSubView = 'home' | 'loading' | 'results';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('scan');
  const [scanSubView, setScanSubView] = useState<ScanSubView>('home');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const [selectedDietGoal, setSelectedDietGoal] = useState<DietGoal>('All');
  const [isScanningImage, setIsScanningImage] = useState(false);

  // Verification drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currentScanImage, setCurrentScanImage] = useState('');
  const [currentIsSample, setCurrentIsSample] = useState(false);
  const [detectedIngredients, setDetectedIngredients] = useState<string[]>([]);
  const [detectionMode, setDetectionMode] = useState<'gemini' | 'mock'>('mock');
  const [drawerNotice, setDrawerNotice] = useState<string | undefined>();

  // Generation & results state
  const [generationStage, setGenerationStage] = useState<GenerationStage>('idle');
  const [currentRecipes, setCurrentRecipes] = useState<Recipe[]>([]);
  const [resultsNotice, setResultsNotice] = useState<string | undefined>();
  const [activeRecipe, setActiveRecipe] = useState<Recipe | null>(null);

  // Persisted offline state
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>(() => loadSavedRecipes());
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>(() => loadScanHistory());
  const [groceryList, setGroceryList] = useState<GroceryItem[]>(() => loadGroceryList());

  // Live API key state & modal
  const [isLiveAi, setIsLiveAi] = useState<boolean>(() => hasLiveGeminiKey());
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);

  // Floating toast feedback
  const [toast, setToast] = useState<{ text: string; actionTab?: ActiveTab } | null>(
    null
  );

  useEffect(() => {
    saveSavedRecipes(savedRecipes);
  }, [savedRecipes]);

  useEffect(() => {
    saveScanHistory(scanHistory);
  }, [scanHistory]);

  useEffect(() => {
    saveGroceryList(groceryList);
  }, [groceryList]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    window.scrollTo(0, 0);
  }, [activeTab, scanSubView, currentRecipes]);

  const savedRecipeIds = useMemo(
    () => new Set(savedRecipes.map((r) => r.id)),
    [savedRecipes]
  );

  const groceryItemNames = useMemo(
    () => new Set(groceryList.map((i) => i.name.trim().toLowerCase())),
    [groceryList]
  );

  const uncheckedGroceryCount = useMemo(
    () => groceryList.filter((i) => !i.checked).length,
    [groceryList]
  );

  const runVisionDetection = async (
    base64: string,
    mimeType: string,
    previewDataUrl: string,
    isSample: boolean
  ) => {
    setCurrentScanImage(previewDataUrl);
    setCurrentIsSample(isSample);
    setDrawerNotice(undefined);

    const result = await detectIngredientsFromImage(base64, mimeType, isSample);
    setDetectedIngredients(result.ingredients);
    setDetectionMode(result.mode);
    setDrawerNotice(result.notice);
    setIsScanningImage(false);
    setIsDrawerOpen(true);
  };

  const handleImageFileSelected = async (file: File) => {
    setIsScanningImage(true);
    try {
      const processed = await processImageFile(file);
      await runVisionDetection(
        processed.base64,
        processed.mimeType,
        processed.previewDataUrl,
        false
      );
    } catch {
      setIsScanningImage(false);
      setToast({ text: 'Could not read that photo. Please try another image.' });
    }
  };

  const handleTrySamplePhoto = async () => {
    setIsScanningImage(true);
    try {
      const processed = await processImageUrl('/sample-fridge.jpg');
      await runVisionDetection(
        processed.base64,
        processed.mimeType,
        processed.previewDataUrl,
        true
      );
    } catch {
      // Even if canvas conversion fails in strict environment, fallback gracefully
      await runVisionDetection('', 'image/jpeg', '/sample-fridge.jpg', true);
    }
  };

  const handleGenerateRecipes = async () => {
    if (detectedIngredients.length === 0) return;
    setIsDrawerOpen(false);
    setActiveTab('scan');
    setScanSubView('loading');
    setResultsNotice(undefined);

    const result = await generateRecipesFromIngredients(
      detectedIngredients,
      selectedDietGoal,
      (stage) => setGenerationStage(stage)
    );

    setCurrentRecipes(result.recipes);
    setResultsNotice(result.notice);
    setScanSubView('results');

    const newRecord: ScanRecord = {
      id: `scan-${Date.now()}`,
      imageUrl: currentScanImage || '/sample-fridge.jpg',
      isSample: currentIsSample,
      ingredients: [...detectedIngredients],
      dietGoal: selectedDietGoal,
      recipes: result.recipes,
      createdAt: new Date().toISOString(),
    };

    setScanHistory((prev) => [newRecord, ...prev].slice(0, 10));
  };

  const handleOpenRecentScan = (scan: ScanRecord) => {
    setCurrentScanImage(scan.imageUrl);
    setDetectedIngredients(scan.ingredients);
    setSelectedDietGoal(scan.dietGoal);
    setCurrentRecipes(scan.recipes);
    setResultsNotice(undefined);
    setActiveTab('scan');
    setScanSubView('results');
  };

  const handleToggleSaveRecipe = (recipe: Recipe) => {
    setSavedRecipes((prev) => {
      const exists = prev.some((r) => r.id === recipe.id);
      if (exists) {
        setToast({ text: 'Removed from Saved Recipes' });
        return prev.filter((r) => r.id !== recipe.id);
      }
      setToast({ text: 'Saved for offline cooking!', actionTab: 'saved' });
      return [{ ...recipe, createdAt: new Date().toISOString() }, ...prev];
    });
  };

  const handleAddMissingToGrocery = (recipe: Recipe) => {
    if (recipe.missingIngredients.length === 0) return;
    const { updated, addedCount } = mergeMissingIngredients(
      groceryList,
      recipe.missingIngredients,
      recipe
    );
    setGroceryList(updated);
    if (addedCount > 0) {
      setToast({
        text: `Added ${addedCount} ${addedCount === 1 ? 'item' : 'items'} to Grocery List`,
        actionTab: 'grocery',
      });
    } else {
      setToast({ text: 'Items are already in your Grocery List', actionTab: 'grocery' });
    }
  };

  const handleToggleGroceryItem = (id: string) => {
    setGroceryList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const handleDeleteGroceryItem = (id: string) => {
    setGroceryList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddManualGroceryItem = (name: string) => {
    const exists = groceryList.some(
      (i) => i.name.trim().toLowerCase() === name.toLowerCase()
    );
    if (exists) {
      setToast({ text: `"${name}" is already on your list` });
      return;
    }
    const item: GroceryItem = {
      id: `gro-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      checked: false,
      addedAt: new Date().toISOString(),
    };
    setGroceryList((prev) => [item, ...prev]);
  };

  const handleClearCheckedGrocery = () => {
    setGroceryList((prev) => prev.filter((i) => !i.checked));
  };

  const handleSelectBottomTab = (tab: ActiveTab) => {
    if (tab === 'scan' && activeTab === 'scan' && scanSubView !== 'home') {
      setScanSubView('home');
      return;
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-[100dvh] bg-[#FAF9F6] flex justify-center">
      {/* Mobile-first Scrollable App Shell */}
      <main
        ref={scrollContainerRef}
        className="w-full max-w-[430px] h-[100dvh] overflow-y-auto overflow-x-hidden relative bg-[#FAF9F6] sm:border-x sm:border-[#EAE7E0]/80"
      >
        {activeTab === 'scan' && scanSubView === 'home' && (
          <HomeScannerScreen
            selectedDietGoal={selectedDietGoal}
            onSelectDietGoal={setSelectedDietGoal}
            onImageFileSelected={handleImageFileSelected}
            onTrySamplePhoto={handleTrySamplePhoto}
            isScanningImage={isScanningImage}
            recentScans={scanHistory}
            onOpenRecentScan={handleOpenRecentScan}
            isLiveAi={isLiveAi}
            onOpenApiKeyModal={() => setIsApiModalOpen(true)}
          />
        )}

        {activeTab === 'scan' && scanSubView === 'loading' && (
          <RecipeSkeletonLoader stage={generationStage} />
        )}

        {activeTab === 'scan' && scanSubView === 'results' && (
          <RecipeResultsScreen
            recipes={currentRecipes}
            ingredients={detectedIngredients}
            dietGoal={selectedDietGoal}
            savedRecipeIds={savedRecipeIds}
            groceryItemNames={groceryItemNames}
            noticeMessage={resultsNotice}
            onBackToScanner={() => setScanSubView('home')}
            onEditIngredients={() => setIsDrawerOpen(true)}
            onSelectRecipe={(recipe) => setActiveRecipe(recipe)}
            onToggleSaveRecipe={handleToggleSaveRecipe}
            onAddMissingToGrocery={handleAddMissingToGrocery}
          />
        )}

        {activeTab === 'saved' && (
          <SavedRecipesScreen
            savedRecipes={savedRecipes}
            onSelectRecipe={(recipe) => setActiveRecipe(recipe)}
            onRemoveSavedRecipe={handleToggleSaveRecipe}
            onGoToScanner={() => {
              setActiveTab('scan');
              setScanSubView('home');
            }}
          />
        )}

        {activeTab === 'grocery' && (
          <GroceryListScreen
            items={groceryList}
            onToggleItem={handleToggleGroceryItem}
            onDeleteItem={handleDeleteGroceryItem}
            onAddManualItem={handleAddManualGroceryItem}
            onClearChecked={handleClearCheckedGrocery}
            onGoToScanner={() => {
              setActiveTab('scan');
              setScanSubView('home');
            }}
          />
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-24 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none">
            <div className="pointer-events-auto max-w-[390px] bg-[#1B2420] text-white rounded-full px-4 py-2.5 shadow-lg flex items-center gap-3 text-[13px] font-medium animate-fade-in">
              <span>{toast.text}</span>
              {toast.actionTab && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab(toast.actionTab!);
                    setToast(null);
                  }}
                  className="text-[#8CE0B3] font-bold underline underline-offset-2"
                >
                  View
                </button>
              )}
            </div>
          </div>
        )}

        {/* 3-Tab Bottom Navigation */}
        <BottomNav
          activeTab={activeTab}
          onSelectTab={handleSelectBottomTab}
          savedCount={savedRecipes.length}
          uncheckedGroceryCount={uncheckedGroceryCount}
        />

        {/* Ingredient Verification Bottom Sheet Drawer */}
        <IngredientVerificationDrawer
          isOpen={isDrawerOpen}
          imagePreviewUrl={currentScanImage}
          ingredients={detectedIngredients}
          dietGoal={selectedDietGoal}
          detectionMode={detectionMode}
          noticeMessage={drawerNotice}
          onChangeIngredients={setDetectedIngredients}
          onChangeDietGoal={setSelectedDietGoal}
          onClose={() => setIsDrawerOpen(false)}
          onGenerateRecipes={handleGenerateRecipes}
        />

        {/* Recipe Detail & Cooking Mode View */}
        {activeRecipe && (
          <RecipeDetailView
            recipe={activeRecipe}
            isSaved={savedRecipeIds.has(activeRecipe.id)}
            groceryItemNames={groceryItemNames}
            onClose={() => setActiveRecipe(null)}
            onToggleSave={handleToggleSaveRecipe}
            onAddMissingToGrocery={handleAddMissingToGrocery}
          />
        )}

        {/* Optional Runtime API Key Modal */}
        <ApiKeyModal
          isOpen={isApiModalOpen}
          onClose={() => setIsApiModalOpen(false)}
          onUpdated={() => setIsLiveAi(hasLiveGeminiKey())}
        />
      </main>
    </div>
  );
}

export default App;

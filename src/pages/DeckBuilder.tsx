import { Loader2, PackageOpen, ScanLine } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeckBuilderLogic } from "@/components/deck-builder/useDeckBuilderLogic";
import { ResultView } from "@/components/deck-builder/ResultView";
import { SuggestionsView } from "@/components/deck-builder/SuggestionsView";
import { BuildSelection } from "@/components/deck-builder/BuildSelection";

const DeckBuilder = () => {
  const {
    game,
    collection,
    recentDecks,
    building,
    analyzing,
    autoBuilding,
    result,
    suggestions,
    customPrompt,
    buildTab,
    competitiveMode,
    isRefineDialogOpen,
    archetypes,
    targetSize,
    setCustomPrompt,
    setBuildTab,
    setCompetitiveMode,
    setIsRefineDialogOpen,
    ygoExtraDeckFocus,
    setYgoExtraDeckFocus,
    analyzeCollection,
    handleAutoBuild,
    buildDeck,
    refineDeck,
    saveDeck,
    resetAll,
    exportDeck,
    exportDeckAsShopify,
    exportDeckAsWooCommerce,
    exportDeckAsEbay,
    exportDeckAsTCGplayer,
    exportDeckAsCardmarket,
    exportDeckAsTournament,
    exportDeckAsKDEPDF,
    manualDeck,
    addToManualDeck,
    removeFromManualDeck,
    clearManualDeck,
    confirmManualDeck,
    collectionLoading,
  } = useDeckBuilderLogic();

  // --- LOADING SKELETON ---
  if (collectionLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-5 w-20" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  // --- EMPTY COLLECTION: default to manual tab for API search ---
  const hasCollection = collection && collection.length > 0;
  const effectiveBuildTab = !hasCollection && buildTab !== "manual" ? "manual" : buildTab;
  if (!hasCollection && buildTab !== "manual") {
    setBuildTab("manual");
  }

  // --- BUILDING/ANALYZING STATES ---
  if (building || analyzing || autoBuilding) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center gap-4 py-24">
          <div className="relative">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <div className="absolute inset-0 blur-xl bg-primary/20 rounded-full animate-pulse" />
          </div>
          <div className="text-center space-y-2">
            <p className="font-bold text-lg">
              {autoBuilding
                ? "Auto-Pilot engaged: Finding your best deck..."
                : analyzing
                  ? "Analyzing collection strategies..."
                  : "Constructing your deck list..."}
            </p>
            <p className="text-sm text-muted-foreground animate-pulse">
              Consulting the grandmasters...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // --- RESULT VIEW ---
  if (result) {
    return (
      <ResultView
        result={result}
        game={game}
        targetSize={targetSize}
        building={building}
        isRefineDialogOpen={isRefineDialogOpen}
        setIsRefineDialogOpen={setIsRefineDialogOpen}
        resetAll={resetAll}
        exportDeck={exportDeck}
        exportDeckAsShopify={exportDeckAsShopify}
        exportDeckAsWooCommerce={exportDeckAsWooCommerce}
        exportDeckAsEbay={exportDeckAsEbay}
        exportDeckAsTCGplayer={exportDeckAsTCGplayer}
        exportDeckAsCardmarket={exportDeckAsCardmarket}
        exportDeckAsTournament={exportDeckAsTournament}
        exportDeckAsKDEPDF={exportDeckAsKDEPDF}
        saveDeck={saveDeck}
        refineDeck={refineDeck}
        isCommander={false}
      />
    );
  }

  // --- AI SUGGESTIONS VIEW ---
  if (suggestions) {
    return (
      <SuggestionsView
        suggestions={suggestions}
        collectionCount={collection?.length || 0}
        resetAll={resetAll}
        buildDeck={buildDeck}
      />
    );
  }

  // --- MAIN SELECTION VIEW ---
  return (
    <div className="space-y-8 pb-24 lg:pb-8">
      <BuildSelection
        game={game}
        targetSize={targetSize}
        competitiveMode={competitiveMode}
        setCompetitiveMode={setCompetitiveMode}
        buildTab={buildTab}
        setBuildTab={setBuildTab}
        analyzeCollection={analyzeCollection}
        handleAutoBuild={handleAutoBuild}
        autoBuilding={autoBuilding}
        archetypes={archetypes}
        buildDeck={buildDeck}
        customPrompt={customPrompt}
        setCustomPrompt={setCustomPrompt}
        ygoExtraDeckFocus={ygoExtraDeckFocus}
        setYgoExtraDeckFocus={setYgoExtraDeckFocus}
        collection={collection || []}
        manualDeck={manualDeck}
        addToManualDeck={addToManualDeck}
        removeFromManualDeck={removeFromManualDeck}
        clearManualDeck={clearManualDeck}
        confirmManualDeck={confirmManualDeck}
      />
    </div>
  );
};

export default DeckBuilder;
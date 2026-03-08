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

  // --- EMPTY COLLECTION STATE ---
  if (!collection || collection.length === 0) {
    return (
      <div className="mx-auto max-w-md flex flex-col items-center justify-center py-16 px-4 text-center space-y-6">
        <div className="p-6 rounded-full bg-muted/50">
          <PackageOpen className="h-16 w-16 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">No Cards in Collection</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Add cards to your collection first, then come back here to build powerful decks with AI assistance.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <Button asChild className="flex-1 gap-2">
            <Link to="/dashboard/scanner">
              <ScanLine className="h-4 w-4" />
              Scan Cards
            </Link>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link to="/dashboard/collection">
              View Collection
            </Link>
          </Button>
        </div>
      </div>
    );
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
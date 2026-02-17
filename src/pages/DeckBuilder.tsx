import { format } from "date-fns";
import { Loader2, GitCompare, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useDeckBuilderLogic } from "@/components/deck-builder/useDeckBuilderLogic";
import { ResultView } from "@/components/deck-builder/ResultView";
import { SuggestionsView } from "@/components/deck-builder/SuggestionsView";
import { BuildSelection } from "@/components/deck-builder/BuildSelection";

const DeckBuilder = () => {
  const navigate = useNavigate();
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
  } = useDeckBuilderLogic();

  // Pokémon doesn't support deck building
  if (game === "pokemon") {
    return (
      <div className="mx-auto max-w-lg">
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <div className="text-5xl">⚡</div>
          <h2 className="text-2xl font-bold">Deck Builder Not Available</h2>
          <p className="text-muted-foreground">
            The AI Deck Builder is currently available for Magic: The Gathering and Yu-Gi-Oh! only.
            Switch games to access this feature.
          </p>
          <Button variant="outline" onClick={() => navigate("/dashboard")}>
            Back to Collection
          </Button>
        </div>
      </div>
    );
  }

  // --- LOADING STATES ---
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
    <div className="space-y-12">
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
      />
    </div>
  );
};

export default DeckBuilder;

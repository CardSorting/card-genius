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
    mtgFormat,
    customPrompt,
    buildTab,
    competitiveMode,
    isRefineDialogOpen,
    archetypes,
    targetSize,
    setMtgFormat,
    setCustomPrompt,
    setBuildTab,
    setCompetitiveMode,
    setIsRefineDialogOpen,
    pokemonEnergyRatio,
    setPokemonEnergyRatio,
    ygoExtraDeckFocus,
    setYgoExtraDeckFocus,
    analyzeCollection,
    handleAutoBuild,
    buildDeck,
    refineDeck,
    saveDeck,
    resetAll,
    exportDeck,
  } = useDeckBuilderLogic();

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
        saveDeck={saveDeck}
        refineDeck={refineDeck}
        isCommander={game === "mtg" && mtgFormat === "commander"}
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
        mtgFormat={mtgFormat}
        setMtgFormat={setMtgFormat}
        buildTab={buildTab}
        setBuildTab={setBuildTab}
        analyzeCollection={analyzeCollection}
        handleAutoBuild={handleAutoBuild}
        autoBuilding={autoBuilding}
        archetypes={archetypes}
        buildDeck={buildDeck}
        customPrompt={customPrompt}
        setCustomPrompt={setCustomPrompt}
        pokemonEnergyRatio={pokemonEnergyRatio}
        setPokemonEnergyRatio={setPokemonEnergyRatio}
        ygoExtraDeckFocus={ygoExtraDeckFocus}
        setYgoExtraDeckFocus={setYgoExtraDeckFocus}
      />

      {/* Recent Builds - Placed here to keep BuildSelection focused */}
      {recentDecks && recentDecks.length > 0 && (
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" /> Recent Creations
            </h2>
            <Button variant="ghost" size="sm" className="text-xs gap-1.5 h-8 font-semibold rounded-full hover:bg-primary/10 hover:text-primary transition-all" onClick={() => navigate("/dashboard/compare")}>
              <GitCompare className="h-3.5 w-3.5" /> Compare Stats
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {recentDecks.map((d) => (
              <button
                key={d.id}
                onClick={() => navigate(`/dashboard/compare?a=${d.id}`)}
                className="flex items-center gap-4 rounded-xl border border-border/50 bg-card p-4 text-left hover:border-primary/40 hover:bg-muted/30 transition-all group active:scale-[0.98]"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">{d.name}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Badge variant="secondary" className="text-[10px] font-bold py-0">{d.archetype}</Badge>
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {format(new Date(d.created_at), "MMM d")}
                    </span>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-muted opacity-40 group-hover:opacity-100 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                  <GitCompare className="h-4 w-4" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DeckBuilder;

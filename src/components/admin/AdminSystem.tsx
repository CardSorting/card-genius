import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const GAMES = [
    { id: "mtg", name: "Magic: The Gathering" },
    { id: "pokemon", name: "Pokémon" },
    { id: "yugioh", name: "Yu-Gi-Oh!" },
    { id: "onepiece", name: "One Piece" },
    { id: "lorcana", name: "Lorcana" },
];

const AdminSystem = () => {
    const [syncing, setSyncing] = useState<string | null>(null);
    const [results, setResults] = useState<Record<string, { success: boolean; count?: number; error?: string }>>({});

    const handleSync = async (gameId: string) => {
        setSyncing(gameId);
        try {
            const { data, error } = await supabase.functions.invoke("sync-catalog", {
                body: { game: gameId },
            });

            if (error) throw error;

            setResults((prev) => ({ ...prev, [gameId]: { success: true, count: data.count } }));
            toast.success(`${GAMES.find(g => g.id === gameId)?.name} sync complete!`);
        } catch (error: any) {
            console.error(`Sync failed for ${gameId}:`, error);
            setResults((prev) => ({ ...prev, [gameId]: { success: false, error: error.message } }));
            toast.error(`Sync failed: ${error.message}`);
        } finally {
            setSyncing(null);
        }
    };

    const handleSyncAll = async () => {
        for (const game of GAMES) {
            await handleSync(game.id);
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-xl flex items-center gap-2">
                        <RefreshCw className="h-5 w-5 text-primary" />
                        Catalog Synchronization
                    </CardTitle>
                    <CardDescription>
                        Sync both sets (icons, release dates) and cards (granular prices, TCGPlayer IDs, full metadata) 
                        to achieve 1:1 API parity. This process may take several minutes for larger games.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {GAMES.map((game) => (
                            <div key={game.id} className="flex flex-col justify-between p-4 rounded-xl border bg-muted/30">
                                <div className="mb-4">
                                    <h4 className="font-bold text-sm">{game.name}</h4>
                                    {results[game.id] && (
                                        <div className="mt-1 flex items-center gap-1.5">
                                            {results[game.id].success ? (
                                                <>
                                                    <CheckCircle2 className="h-3 w-3 text-green-500" />
                                                    <span className="text-[10px] text-green-600 font-medium">
                                                        Synced {results[game.id].count} cards
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <AlertCircle className="h-3 w-3 text-destructive" />
                                                    <span className="text-[10px] text-destructive font-medium line-clamp-1">
                                                        {results[game.id].error}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <Button 
                                    size="sm" 
                                    variant="outline"
                                    disabled={!!syncing}
                                    onClick={() => handleSync(game.id)}
                                    className="w-full text-[10px] font-bold uppercase tracking-widest"
                                >
                                    {syncing === game.id ? (
                                        <Loader2 className="h-3 w-3 animate-spin mr-2" />
                                    ) : (
                                        <RefreshCw className="h-3 w-3 mr-2" />
                                    )}
                                    Sync {game.id}
                                </Button>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t">
                        <Button 
                            className="w-full sm:w-auto" 
                            disabled={!!syncing}
                            onClick={handleSyncAll}
                        >
                            {syncing ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                                <RefreshCw className="h-4 w-4 mr-2" />
                            )}
                            Sync All Games
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminSystem;

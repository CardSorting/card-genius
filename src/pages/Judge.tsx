import { useState, useRef, useEffect, useCallback } from "react";
import { type Game, useGameContext } from "@/hooks/useGameContext";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, Gavel, RotateCcw, Sparkles, LayoutGrid, Info, ArrowRight, Paperclip, X, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ReferenceCardDialog } from "@/components/ReferenceCardDialog";
import { cn } from "@/lib/utils";

type ReferenceCard = {
  id: string;
  name: string;
  type: string;
  text: string;
  image: string;
  game: Game;
};

type Msg = { role: "user" | "assistant"; content: string; attachedCards?: ReferenceCard[] };

const JUDGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/judge-ruling`;
const STORAGE_KEY = "tcg-judge-history";

const GAME_HINTS: Record<string, { question: string; emoji: string }[]> = {
  all: [
    { question: "Can I respond to a morph with removal?", emoji: "⚖️" },
    { question: "Can Mirror Force activate during the Damage Step?", emoji: "🌀" },
    { question: "Does weakness apply before or after resistance?", emoji: "⚡" },
    { question: "When can I attach DON!! cards?", emoji: "🏴‍☠️" },
  ],
  mtg: [
    { question: "How do layers work with Blood Moon and Urza's Saga?", emoji: "🌋" },
    { question: "Can I use a fetch land while Opposition Agent is out?", emoji: "🕵️" },
    { question: "Does trample work if the blocker is sacrificed?", emoji: "🐘" },
    { question: "Explain the difference between 'dies' and 'exiled'.", emoji: "💀" },
  ],
  yugioh: [
    { question: "Does Ash Blossom stop Danger! monster effects?", emoji: "🌸" },
    { question: "Can I activate Infinite Impermanence from my hand?", emoji: "🚫" },
    { question: "Explain 'Missing the Timing' with optional 'When' effects.", emoji: "⏱️" },
    { question: "How does Super Polymerization interact with unaffected cards?", emoji: "🌪️" },
  ],
  pokemon: [
    { question: "Can I use a VSTAR Power and a GX attack in one game?", emoji: "🌟" },
    { question: "How does Path to the Peak affect Rule Box abilities?", emoji: "🏔️" },
    { question: "Does Tera Jewel damage apply to Benched Pokémon?", emoji: "💎" },
    { question: "Can I retreat a Confused Pokémon?", emoji: "🌀" },
  ],
  onepiece: [
    { question: "Can I use [Blocker] if my Leader is being attacked?", emoji: "🛡️" },
    { question: "Does [On Play] trigger if played via [Trigger]?", emoji: "⚡" },
    { question: "How many DON!! cards can I attach to one character?", emoji: "🪙" },
    { question: "Explain the timing of [End of Your Turn] effects.", emoji: "⌛" },
  ],
};

async function streamChat(
  game: Game | "all",
  messages: Msg[],
  onDelta: (text: string) => void,
  onDone: () => void,
  signal?: AbortSignal
) {
  // Deep Audit: Sanitize messages for the API (remove attachedCards if we don't want to leak them in that specific format, 
  // though we'll actually use them to build the prompt in the Edge Function later or prepend them here)
  const processedMessages = messages.map(m => {
    let content = m.content;
    if (m.attachedCards && m.attachedCards.length > 0) {
      const cardContext = m.attachedCards.map(c => 
        `[CARD CONTEXT: ${c.name} (${c.type}) - Oracle Text: ${c.text}]`
      ).join("\n");
      content = `${cardContext}\n\nUSER QUESTION: ${m.content}`;
    }
    return { role: m.role, content };
  });

  const resp = await fetch(JUDGE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ game, messages: processedMessages }),
    signal,
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || `Error ${resp.status}`);
  }

  if (!resp.body) throw new Error("No response stream");

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // Robust SSE parsing logic to prevent infinite loops on malformed JSON
    const lines = buffer.split('\n');
    // Keep the last element in the buffer as it might be an incomplete line
    buffer = lines.pop() || "";

    for (let line of lines) {
      if (line.endsWith("\r")) line = line.slice(0, -1);
      if (!line.startsWith("data: ")) continue;
      
      const json = line.slice(6).trim();
      if (json === "[DONE]") { 
        onDone(); 
        return; 
      }
      if (!json) continue;

      try {
        const parsed = JSON.parse(json);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) onDelta(content);
      } catch (e) {
        console.warn("Judge Stream: Failed to parse SSE JSON chunk. Skipping.", json);
      }
    }
  }
  onDone();
}

/* ─── Typing indicator dots ─── */
const TypingDots = () => (
  <div className="flex items-center gap-1 px-1 py-0.5">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60"
        style={{
          animation: "judgeTyping 1.4s ease-in-out infinite",
          animationDelay: `${i * 0.2}s`,
        }}
      />
    ))}
    <style>{`
      @keyframes judgeTyping {
        0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
        30% { opacity: 1; transform: translateY(-3px); }
      }
    `}</style>
  </div>
);

/* ─── Chat bubble component ─── */
const ChatBubble = ({ msg }: { msg: Msg }) => {
  const isUser = msg.role === "user";
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Copied to clipboard", duration: 1000 });
  };

  return (
    <div className={`flex gap-3 mb-6 group ${isUser ? "flex-row-reverse" : "flex-row animate-in fade-in slide-in-from-left-2"}`}>
      {/* Avatar */}
      <div
        className={`shrink-0 h-8 w-8 rounded-full flex items-center justify-center text-xs shadow-sm transition-transform group-hover:scale-110 ${isUser
          ? "bg-primary text-primary-foreground"
          : "bg-gradient-to-br from-amber-500 to-orange-600 text-white"
          }`}
      >
        {isUser ? "U" : <Gavel className="h-4 w-4" />}
      </div>
      {/* Content */}
      <div className={cn("max-w-[85%] relative", isUser ? "flex flex-col items-end" : "flex flex-col items-start")}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm border ${isUser
            ? "bg-primary text-primary-foreground border-primary rounded-tr-none"
            : "bg-card text-foreground border-border rounded-tl-none"
            }`}
        >
          {isUser ? (
            <div className="flex flex-col gap-2">
              {msg.attachedCards && msg.attachedCards.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-1">
                  {msg.attachedCards.map(c => (
                    <Badge key={c.id} variant="secondary" className="bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30 border-none text-[9px] py-0 h-4">
                      {c.name}
                    </Badge>
                  ))}
                </div>
              )}
              {msg.content}
            </div>
          ) : (
            <div className="prose prose-sm dark:prose-invert max-w-none 
              [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 
              [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:text-xs [&_code]:font-mono
              [&_strong]:text-amber-600 dark:[&_strong]:text-amber-400
              [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4">
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          )}
        </div>
        
        {/* Copy Button */}
        {!isUser && msg.content && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 absolute -right-8 top-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground"
            onClick={copyToClipboard}
          >
            {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
          </Button>
        )}
      </div>
    </div>
  );
};

/* ─── Main component ─── */
const Judge = () => {
  const { toast } = useToast();
  const { game: currentGlobalGame } = useGameContext();
  const [judgeGame, setJudgeGame] = useState<Game | "all">(() => {
    return currentGlobalGame || "all";
  });
  
  // Persistence: Load from localStorage
  const [messages, setMessages] = useState<Msg[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [attachedCards, setAttachedCards] = useState<ReferenceCard[]>([]);
  const [isCardDialogOpen, setIsCardDialogOpen] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Persistence: Save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    if (messages.length > 0) {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 150) + "px";
    }
  }, [input]);

  const send = async (text: string, gameOverride?: Game | "all", cardsOverride?: ReferenceCard[]) => {
    const gameToUse = gameOverride || judgeGame;
    const cardsToUse = cardsOverride || attachedCards;
    
    if (!text.trim() || isLoading) return;
    
    const userMsg: Msg = { role: "user", content: text.trim(), attachedCards: [...cardsToUse] };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setAttachedCards([]);
    setIsLoading(true);

    let assistantSoFar = "";
    const controller = new AbortController();
    abortRef.current = controller;

    const upsert = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
        }
        return [...prev, { role: "assistant", content: assistantSoFar }];
      });
    };

    try {
      await streamChat(gameToUse, [...messages, userMsg], upsert, () => setIsLoading(false), controller.signal);
    } catch (e: any) {
      if (e.name === "AbortError") return;
      console.error(e);
      toast({ title: "Judge Error", description: e.message, variant: "destructive" });
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const getGameEmoji = (g: Game | "all") => {
    switch (g) {
      case "mtg": return "⚖️";
      case "yugioh": return "🌀";
      case "pokemon": return "⚡";
      case "onepiece": return "🏴‍☠️";
      default: return "🌍";
    }
  };

  const getGameLabel = (g: Game | "all") => {
    switch (g) {
      case "mtg": return "Magic: The Gathering";
      case "yugioh": return "Yu-Gi-Oh!";
      case "pokemon": return "Pokémon TCG";
      case "onepiece": return "One Piece TCG";
      default: return "All Games";
    }
  };

  const clearHistory = () => {
    if (window.confirm("Clear all conversation history?")) {
      setMessages([]);
      localStorage.removeItem(STORAGE_KEY);
      toast({ title: "History cleared" });
    }
  };

  const currentHints = GAME_HINTS[judgeGame] || GAME_HINTS.all;

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-background">
      <ReferenceCardDialog 
        isOpen={isCardDialogOpen} 
        onClose={() => setIsCardDialogOpen(false)}
        onSelect={(card) => setAttachedCards(prev => [...prev, card])}
        currentGame={judgeGame}
      />

      {/* Header / Selector */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b bg-card shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Gavel className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-semibold tracking-tight">AI Judge</span>
          </div>
          <div className="h-4 w-[1px] bg-border mx-1" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 h-8 px-2.5 font-medium border-dashed hover:border-primary/50 transition-colors">
                <span className="text-base">{getGameEmoji(judgeGame)}</span>
                <span className="text-xs">{getGameLabel(judgeGame)}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 p-1">
              <DropdownMenuItem onClick={() => setJudgeGame("all")} className="gap-2 rounded-md">
                <span className="text-lg">🌍</span> 
                <div className="flex flex-col">
                  <span className="text-sm font-medium">All Games</span>
                  <span className="text-[10px] text-muted-foreground">Cross-game expert</span>
                </div>
              </DropdownMenuItem>
              <div className="h-[1px] bg-border my-1 mx-1" />
              <DropdownMenuItem onClick={() => setJudgeGame("mtg")} className="gap-2 rounded-md">
                <span className="text-lg">⚖️</span>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Magic: The Gathering</span>
                  <span className="text-[10px] text-muted-foreground">L3 Rules Knowledge</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setJudgeGame("yugioh")} className="gap-2 rounded-md">
                <span className="text-lg">🌀</span>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Yu-Gi-Oh!</span>
                  <span className="text-[10px] text-muted-foreground">PSCT & Timing Expert</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setJudgeGame("pokemon")} className="gap-2 rounded-md">
                <span className="text-lg">⚡</span>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Pokémon TCG</span>
                  <span className="text-[10px] text-muted-foreground">Compendium specialist</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setJudgeGame("onepiece")} className="gap-2 rounded-md">
                <span className="text-lg">🏴‍☠️</span>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">One Piece TCG</span>
                  <span className="text-[10px] text-muted-foreground">Official FAQ Expert</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-1.5 px-2"
            onClick={clearHistory}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="text-[11px] font-medium">Reset</span>
          </Button>
        )}
      </div>

      {/* Messages area */}
      <ScrollArea className="flex-1">
        <div className="flex flex-col p-4 pb-24 max-w-3xl mx-auto w-full min-h-full">
          {/* Empty state */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 sm:py-24 gap-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative h-20 w-20 rounded-2xl bg-card border flex items-center justify-center shadow-xl">
                  <Gavel className="h-10 w-10 text-amber-600 dark:text-amber-400 animate-pulse" />
                </div>
                <div className="absolute -top-2 -right-2 h-7 w-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 border-2 border-background flex items-center justify-center shadow-lg">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
              </div>
              
              <div className="space-y-3 px-6">
                <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                  TCG Rules Authority
                </h2>
                <p className="text-sm text-muted-foreground max-w-[320px] mx-auto leading-relaxed">
                  I am acting as a specialized judge for <span className="font-semibold text-foreground">{getGameLabel(judgeGame)}</span>. Ask me anything about rules, timing, or card interactions.
                </p>
              </div>

              {/* Dynamic Starter hints */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md px-4">
                {currentHints.map((hint, i) => (
                  <button
                    key={i}
                    className="group flex items-start gap-3 text-left p-3.5 rounded-xl border bg-card/50 hover:bg-accent/50 hover:border-primary/30 transition-all text-muted-foreground hover:text-foreground"
                    onClick={() => send(hint.question)}
                  >
                    <span className="text-xl shrink-0 mt-0.5">{hint.emoji}</span>
                    <div className="flex flex-col gap-1">
                      <span className="text-[12px] leading-snug font-medium">{hint.question}</span>
                      <span className="text-[10px] text-primary/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                        Ask Now <ArrowRight className="h-2.5 w-2.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/60 mt-4">
                <Info className="h-3 w-3" />
                Switch games anytime using the selector above
              </div>
            </div>
          )}

          {/* Chat messages */}
          {messages.map((msg, i) => (
            <ChatBubble key={i} msg={msg} />
          ))}

          {/* Typing indicator */}
          {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
            <div className="flex gap-3 mb-6">
              <div className="shrink-0 h-8 w-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-sm">
                <Gavel className="h-4 w-4" />
              </div>
              <div className="bg-card border border-border rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                <TypingDots />
              </div>
            </div>
          )}
          <div ref={scrollRef} className="h-4" />
        </div>
      </ScrollArea>

      {/* Input area */}
      <div className="shrink-0 border-t bg-card/50 backdrop-blur-sm px-4 py-4 sm:px-6">
        <div className="max-w-3xl mx-auto w-full space-y-3">
          {/* Attached Cards Chips */}
          {attachedCards.length > 0 && (
            <div className="flex flex-wrap gap-2 animate-in slide-in-from-bottom-2 duration-300">
              {attachedCards.map((card, idx) => (
                <Badge key={idx} variant="secondary" className="pl-1 pr-1 gap-1 h-7 border border-primary/20 bg-primary/5">
                  <img src={card.image} alt="" className="h-5 w-4 rounded-[2px] object-cover" />
                  <span className="text-[10px] font-medium max-w-[100px] truncate">{card.name}</span>
                  <button onClick={() => setAttachedCards(prev => prev.filter((_, i) => i !== idx))} className="hover:text-destructive transition-colors">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}

          <div className="flex items-end gap-3 relative">
            <div className="flex-1 relative group">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask ${judgeGame === 'all' ? 'a general' : 'a ' + getGameLabel(judgeGame)} ruling…`}
                disabled={isLoading}
                rows={1}
                className="w-full resize-none rounded-2xl border bg-background px-4 py-3 pr-24 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 disabled:opacity-50 transition-all shadow-sm"
                style={{ minHeight: "46px", maxHeight: "150px" }}
              />
              <div className="absolute right-3 bottom-2.5 flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-primary transition-colors"
                  onClick={() => setIsCardDialogOpen(true)}
                  disabled={isLoading}
                  title="Attach card context"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
                <div className="h-4 w-[1px] bg-border mx-0.5" />
                <div className="text-[10px] text-muted-foreground/40 font-mono hidden sm:block">
                  ↵
                </div>
              </div>
            </div>
            
            <Button
              onClick={() => send(input)}
              size="icon"
              disabled={isLoading || !input.trim()}
              className="h-[46px] w-[46px] shrink-0 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-md disabled:opacity-40 transition-all hover:scale-105 active:scale-95"
            >
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground/40 text-center mt-3 max-w-2xl mx-auto leading-tight">
          Official rulings for <span className="font-medium">Magic, Yu-Gi-Oh!, Pokémon & One Piece</span>. 
          Results are AI-generated; always consult official tournament resources for sanctioned play.
        </p>
      </div>
    </div>
  );
};

export default Judge;

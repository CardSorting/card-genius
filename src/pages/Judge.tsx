import { useState, useRef, useEffect, useCallback } from "react";
import { type Game, useGameContext } from "@/hooks/useGameContext";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, Gavel, RotateCcw, Sparkles, LayoutGrid, Info, ArrowRight, Paperclip, X, Copy, Check, ChevronDown, ChevronLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "react-router-dom";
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

const GAME_HINTS: Record<string, { question: string; emoji: string; category: string }[]> = {
  all: [
    { category: "Ambiguity", question: "How does the stack differ between MTG and Yu-Gi-Oh?", emoji: "⚖️" },
    { category: "Timing", question: "Can Mirror Force activate during the Damage Step?", emoji: "🌀" },
    { category: "Mechanics", question: "Does weakness apply before or after resistance?", emoji: "⚡" },
    { category: "Resources", question: "When can I attach DON!! cards in One Piece?", emoji: "🏴‍☠️" },
  ],
  mtg: [
    { category: "Layers", question: "Explain Blood Moon vs Urza's Saga layers.", emoji: "🌋" },
    { category: "Priority", question: "Can I respond to a land being played?", emoji: "🕵️" },
    { category: "Combat", question: "Does trample work if the blocker is sacrificed?", emoji: "🐘" },
    { category: "States", question: "Explain state-based actions for 0 toughness.", emoji: "💀" },
  ],
  yugioh: [
    { category: "Chains", question: "How does SEGOC work with multiple triggers?", emoji: "🌸" },
    { category: "Timing", question: "Explain 'Missing the Timing' for 'When' effects.", emoji: "⏱️" },
    { category: "Summoning", question: "Inherent summon vs Activated effect summon.", emoji: "🚫" },
    { category: "Protection", question: "Unaffected by card effects vs Player effects.", emoji: "🌪️" },
  ],
  pokemon: [
    { category: "Powers", question: "Can I use VSTAR and GX in the same game?", emoji: "🌟" },
    { category: "Stadiums", question: "How does Path to the Peak affect Rule Boxes?", emoji: "🏔️" },
    { category: "Damage", question: "Bench damage vs Damage counters placement.", emoji: "💎" },
    { category: "Conditions", question: "Retreating vs Evolving to clear Burn/Poison.", emoji: "🌀" },
  ],
  onepiece: [
    { category: "Defense", question: "Blocker timing during the Counter Step.", emoji: "🛡️" },
    { category: "Triggers", question: "Do [On Play] effects fire from Life triggers?", emoji: "⚡" },
    { category: "DON!!", question: "Optimizing DON!! x1 effects vs attached power.", emoji: "🪙" },
    { category: "Phases", question: "Resolution order of 'End of Turn' effects.", emoji: "⌛" },
  ],
};

async function streamChat(
  game: Game | "all",
  messages: Msg[],
  onDelta: (text: string) => void,
  onDone: () => void,
  signal?: AbortSignal
) {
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

    const lines = buffer.split('\n');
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
        // Skip malformed chunks
      }
    }
  }
  onDone();
}

/* ─── Typing indicator dots ─── */
const TypingDots = () => (
  <div className="flex items-center gap-1.5 px-1 py-1">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40"
        style={{
          animation: "judgeTyping 1.4s ease-in-out infinite",
          animationDelay: `${i * 0.2}s`,
        }}
      />
    ))}
    <style>{`
      @keyframes judgeTyping {
        0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
        30% { opacity: 1; transform: translateY(-4px); }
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
    <div className={cn(
      "w-full py-8 first:pt-4 border-b border-border/40 last:border-0",
      !isUser && "bg-muted/30"
    )}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 flex gap-4 sm:gap-6 items-start group">
        {/* Avatar */}
        <div className={cn(
          "shrink-0 h-8 w-8 rounded-sm flex items-center justify-center text-xs shadow-sm transition-all",
          isUser 
            ? "bg-slate-600 text-white" 
            : "bg-[#10a37f] text-white" // ChatGPT green
        )}>
          {isUser ? "U" : <Gavel className="h-4 w-4" />}
        </div>

        {/* Content Container */}
        <div className="flex-1 min-w-0 space-y-2 pt-0.5">
          {isUser ? (
            <div className="space-y-3">
              {msg.attachedCards && msg.attachedCards.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {msg.attachedCards.map(c => (
                    <Badge key={c.id} variant="outline" className="gap-1.5 h-6 bg-background/50 border-border/60 hover:border-primary/40 transition-colors cursor-default">
                      {c.image && <img src={c.image} alt="" className="h-3.5 w-2.5 rounded-[1px] object-cover" />}
                      <span className="text-[10px] font-semibold">{c.name}</span>
                    </Badge>
                  ))}
                </div>
              )}
              <div className="text-[15px] text-foreground leading-relaxed whitespace-pre-wrap font-medium">
                {msg.content}
              </div>
            </div>
          ) : (
            <div className="prose prose-slate dark:prose-invert max-w-none 
              prose-p:leading-relaxed prose-p:text-[15px] prose-p:text-foreground/90 prose-p:mb-4
              prose-strong:text-amber-600 dark:prose-strong:text-amber-400 prose-strong:font-bold
              prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-[13px] prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
              prose-ul:list-disc prose-ul:pl-6 prose-ol:list-decimal prose-ol:pl-6 prose-li:mb-1
              prose-headings:text-foreground prose-headings:font-bold prose-headings:mt-6 prose-headings:mb-2">
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          )}
          
          {/* Action Bar (Only for Assistant) */}
          {!isUser && msg.content && (
            <div className="flex items-center gap-2 pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                onClick={copyToClipboard}
                title="Copy ruling"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-amber-600"
                title="Helpful"
              >
                <Sparkles className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ─── Main component ─── */
const Judge = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { game: currentGlobalGame } = useGameContext();
  const [judgeGame, setJudgeGame] = useState<Game | "all">(() => {
    return currentGlobalGame || "all";
  });
  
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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    if (messages.length > 0) {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 200) + "px";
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
      case "sports": return "Sports Cards";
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
    <div className="flex flex-col flex-1 h-full bg-background relative overflow-hidden">
      <ReferenceCardDialog 
        isOpen={isCardDialogOpen} 
        onClose={() => setIsCardDialogOpen(false)}
        onSelect={(card) => setAttachedCards(prev => {
          if (prev.some(c => c.id === card.id)) return prev;
          return [...prev, card];
        })}
        currentGame={judgeGame}
      />

      {/* Header - Minimal & Floating-style */}
      <header className="sticky top-0 z-30 w-full border-b border-border/40 bg-background/80 backdrop-blur-md px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 rounded-lg" 
            onClick={() => navigate("/dashboard/hub")}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="h-4 w-px bg-border/40" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-9 px-3 gap-2 font-semibold text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-all">
                <span className="text-base leading-none">{getGameEmoji(judgeGame)}</span>
                <span className="text-sm tracking-tight">{getGameLabel(judgeGame)}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64 p-1.5 shadow-2xl rounded-xl border-border/60">
              <DropdownMenuItem onClick={() => setJudgeGame("all")} className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer">
                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center text-lg">🌍</div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">All Games</span>
                  <span className="text-[10px] text-muted-foreground font-medium">Cross-engine rules expert</span>
                </div>
              </DropdownMenuItem>
              <div className="h-px bg-border/40 my-1 mx-1" />
              <DropdownMenuItem onClick={() => setJudgeGame("mtg")} className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer">
                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center text-lg">⚖️</div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">Magic: The Gathering</span>
                  <span className="text-[10px] text-muted-foreground font-medium">L3 Comprehensive Rules</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setJudgeGame("yugioh")} className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer">
                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center text-lg">🌀</div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">Yu-Gi-Oh!</span>
                  <span className="text-[10px] text-muted-foreground font-medium">PSCT & Fast Effect Timing</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setJudgeGame("pokemon")} className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer">
                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center text-lg">⚡</div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">Pokémon TCG</span>
                  <span className="text-[10px] text-muted-foreground font-medium">Attack Resolution & Compendium</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setJudgeGame("onepiece")} className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer">
                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center text-lg">🏴‍☠️</div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">One Piece TCG</span>
                  <span className="text-[10px] text-muted-foreground font-medium">Counter Step & Trigger Logic</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-1.5 px-2 rounded-lg"
              onClick={clearHistory}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="text-[11px] font-bold tracking-tight">Clear Chat</span>
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <ScrollArea className="flex-1 w-full h-full">
        <div className="w-full min-h-full flex flex-col">
          {/* Empty State - ChatGPT Style */}
          {messages.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center py-20 animate-in fade-in duration-1000">
              <div className="mb-8 relative">
                <div className="absolute -inset-4 bg-primary/5 blur-3xl rounded-full animate-pulse"></div>
                <div className="relative h-16 w-16 bg-background border-2 border-border/60 rounded-2xl flex items-center justify-center shadow-sm">
                  <Gavel className="h-8 w-8 text-primary" />
                </div>
              </div>
              
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-10 text-center px-6">
                How can I assist your <span className="text-primary">TCG ruling</span> today?
              </h1>

              {/* Action Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl px-6">
                {currentHints.map((hint, i) => (
                  <button
                    key={i}
                    className="flex flex-col items-start gap-1 p-4 rounded-2xl border border-border/60 bg-card hover:bg-muted/50 hover:border-border transition-all text-left group"
                    onClick={() => send(hint.question)}
                  >
                    <span className="text-[11px] font-black uppercase tracking-wider text-muted-foreground/60 mb-1 group-hover:text-primary/60 transition-colors">
                      {hint.category}
                    </span>
                    <p className="text-sm font-semibold text-foreground/90 leading-snug">
                      {hint.question}
                    </p>
                  </button>
                ))}
              </div>
              
              <div className="mt-12 flex items-center gap-2 text-[11px] text-muted-foreground/50 font-medium">
                <Badge variant="outline" className="h-5 px-1.5 text-[9px] border-border/40 font-black uppercase tracking-tighter">OFFICIAL ENGINE</Badge>
                Specialized in {getGameLabel(judgeGame)} Rules
              </div>
            </div>
          )}

          {/* Chat Messages */}
          <div className="flex flex-col">
            {messages.map((msg, i) => (
              <ChatBubble key={i} msg={msg} />
            ))}
            
            {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
              <div className="w-full py-8 bg-muted/30 border-b border-border/40">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 flex gap-4 sm:gap-6 items-start">
                  <div className="shrink-0 h-8 w-8 rounded-sm bg-[#10a37f] text-white flex items-center justify-center shadow-sm">
                    <Gavel className="h-4 w-4" />
                  </div>
                  <div className="pt-1">
                    <TypingDots />
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div ref={scrollRef} className="h-32" />
        </div>
      </ScrollArea>

      {/* Input Area - ChatGPT Floating Capsule Style */}
      <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-background via-background to-transparent pt-10 pb-28 px-4">
        <div className="max-w-3xl mx-auto w-full">
          {/* Attached Cards Chips */}
          {attachedCards.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3 px-2 animate-in slide-in-from-bottom-2 duration-300">
              {attachedCards.map((card, idx) => (
                <div key={idx} className="flex items-center gap-1.5 h-8 pl-1.5 pr-2 rounded-xl bg-card border border-border shadow-sm">
                  {card.image && <img src={card.image} alt="" className="h-5 w-4 rounded-[2px] object-cover" />}
                  <span className="text-xs font-bold truncate max-w-[120px]">{card.name}</span>
                  <button 
                    onClick={() => setAttachedCards(prev => prev.filter((_, i) => i !== idx))}
                    className="h-4 w-4 rounded-full flex items-center justify-center hover:bg-muted text-muted-foreground transition-colors"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Capsule Container */}
          <div className="relative flex items-end w-full bg-card border border-border/80 rounded-[26px] shadow-lg ring-1 ring-black/5 focus-within:ring-primary/20 focus-within:border-primary/40 transition-all p-1.5 group">
            {/* Attachment Button */}
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 shrink-0 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted mb-0.5 ml-0.5"
              onClick={() => setIsCardDialogOpen(true)}
              disabled={isLoading}
            >
              <Paperclip className="h-5 w-5" />
            </Button>

            {/* Input */}
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message Judge (${judgeGame === 'all' ? 'All Games' : getGameLabel(judgeGame)})`}
              disabled={isLoading}
              rows={1}
              className="flex-1 bg-transparent border-0 focus:ring-0 focus-visible:ring-0 resize-none py-3 px-2 text-[15px] max-h-[200px] font-medium placeholder:text-muted-foreground/50 overflow-y-auto"
              style={{ minHeight: "44px" }}
            />

            {/* Send Button */}
            <Button
              onClick={() => send(input)}
              size="icon"
              disabled={isLoading || !input.trim()}
              className={cn(
                "h-9 w-9 shrink-0 rounded-full mb-1 mr-1 transition-all duration-300",
                input.trim() 
                  ? "bg-foreground text-background hover:bg-foreground/90 shadow-md scale-100" 
                  : "bg-muted text-muted-foreground scale-95 opacity-50"
              )}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          
          <p className="text-[11px] text-center mt-3 text-muted-foreground/40 font-medium tracking-tight">
            Our systems can make mistakes. Check important info with official rulebooks.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Judge;

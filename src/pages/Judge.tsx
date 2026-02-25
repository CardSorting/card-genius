import { useState, useRef, useEffect } from "react";
import { type Game } from "@/hooks/useGameContext";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, Gavel, RotateCcw, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";

type Msg = { role: "user" | "assistant"; content: string };

const JUDGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/judge-ruling`;

const STARTER_HINTS: { question: string; game: string; emoji: string }[] = [
  { question: "Can I respond to a morph with removal?", game: "MTG", emoji: "⚖️" },
  { question: "Can Mirror Force activate during the Damage Step?", game: "Yu-Gi-Oh!", emoji: "🌀" },
  { question: "Does weakness apply before or after resistance?", game: "Pokémon", emoji: "⚡" },
  { question: "When can I attach DON!! cards?", game: "One Piece", emoji: "🏴‍☠️" },
];

async function streamChat(
  game: Game | "all",
  messages: Msg[],
  onDelta: (text: string) => void,
  onDone: () => void,
  signal?: AbortSignal
) {
  const resp = await fetch(JUDGE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ game, messages }),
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

    let idx: number;
    while ((idx = buffer.indexOf("\n")) !== -1) {
      let line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      if (line.endsWith("\r")) line = line.slice(0, -1);
      if (!line.startsWith("data: ")) continue;
      const json = line.slice(6).trim();
      if (json === "[DONE]") { onDone(); return; }
      try {
        const parsed = JSON.parse(json);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) onDelta(content);
      } catch {
        buffer = line + "\n" + buffer;
        break;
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

  return (
    <div className={`flex gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`shrink-0 h-7 w-7 rounded-full flex items-center justify-center text-xs mt-0.5 ${isUser
          ? "bg-primary text-primary-foreground"
          : "bg-gradient-to-br from-amber-500 to-orange-600 text-white"
          }`}
      >
        {isUser ? "U" : <Gavel className="h-3.5 w-3.5" />}
      </div>
      {/* Content */}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${isUser
          ? "bg-primary text-primary-foreground rounded-tr-md"
          : "bg-muted/80 text-foreground rounded-tl-md"
          }`}
      >
        {isUser ? (
          msg.content
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_code]:bg-background/50 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:text-xs">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── Main component ─── */
const Judge = () => {
  const { toast } = useToast();
  const [judgeGame] = useState<Game | "all">("all");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + "px";
    }
  }, [input]);

  const send = async (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: Msg = { role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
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
      await streamChat(judgeGame, [...messages, userMsg], upsert, () => setIsLoading(false), controller.signal);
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

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Messages area */}
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-4 p-4 pb-2 max-w-2xl mx-auto w-full">
          {/* Empty state */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 sm:py-20 gap-6 text-center">
              <div className="relative">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 flex items-center justify-center">
                  <Gavel className="h-8 w-8 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <Sparkles className="h-3 w-3 text-white" />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-bold tracking-tight">Omniscient Judge</h2>
                <p className="text-sm text-muted-foreground max-w-[260px] mx-auto leading-relaxed">
                  Your all-knowing TCG rules expert across Magic, Yu-Gi-Oh!, Pokémon &amp; One Piece
                </p>
              </div>
              {/* Starter hints as 2x2 grid */}
              <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
                {STARTER_HINTS.map((hint) => (
                  <button
                    key={hint.question}
                    className="group flex flex-col gap-1.5 text-left p-3 rounded-xl border bg-card hover:bg-accent/50 hover:border-primary/30 transition-all text-muted-foreground hover:text-foreground"
                    onClick={() => send(hint.question)}
                  >
                    <span className="text-base">{hint.emoji}</span>
                    <span className="text-[11px] leading-snug line-clamp-2">{hint.question}</span>
                    <span className="text-[10px] font-medium text-muted-foreground/60 group-hover:text-primary/60 transition-colors">{hint.game}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat messages */}
          {messages.map((msg, i) => (
            <ChatBubble key={i} msg={msg} />
          ))}

          {/* Typing indicator */}
          {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
            <div className="flex gap-2.5">
              <div className="shrink-0 h-7 w-7 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <Gavel className="h-3.5 w-3.5 text-white" />
              </div>
              <div className="bg-muted/80 rounded-2xl rounded-tl-md px-4 py-3">
                <TypingDots />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input area */}
      <div className="shrink-0 border-t bg-background px-3 py-2.5">
        <div className="flex items-end gap-2 max-w-2xl mx-auto w-full relative">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a ruling question…"
              disabled={isLoading}
              rows={1}
              className="w-full resize-none rounded-xl border bg-muted/40 px-4 py-2.5 pr-10 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 disabled:opacity-50 transition-all"
              style={{ minHeight: "40px", maxHeight: "120px" }}
            />
          </div>
          <div className="flex items-center gap-1 shrink-0 pb-0.5">
            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 text-muted-foreground hover:text-destructive transition-colors"
                onClick={() => setMessages([])}
                type="button"
                title="New conversation"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            )}
            <Button
              onClick={() => send(input)}
              size="icon"
              disabled={isLoading || !input.trim()}
              className="h-9 w-9 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-sm disabled:opacity-40 transition-all"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground/50 text-center mt-1.5 max-w-2xl mx-auto">
          Acts as a judge for Magic, Yu-Gi-Oh!, Pokémon & One Piece. Always verify with official sources for tournament play.
        </p>
      </div>
    </div>
  );
};

export default Judge;

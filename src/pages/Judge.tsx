import { useState, useRef, useEffect } from "react";
import { type Game } from "@/hooks/useGameContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, Gavel, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string };

const JUDGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/judge-ruling`;

const GAME_OPTIONS: { id: Game | "all"; label: string; emoji: string }[] = [
  { id: "all", label: "Universal", emoji: "⚖️" },
  { id: "mtg", label: "MTG", emoji: "⚖️" },
  { id: "yugioh", label: "YGO", emoji: "🌀" },
  { id: "pokemon", label: "PKM", emoji: "⚡" },
  { id: "onepiece", label: "OP", emoji: "🏴‍☠️" },
];

const STARTER_HINTS: { question: string; game: string }[] = [
  { question: "Can I respond to a morph with removal?", game: "MTG" },
  { question: "Can Mirror Force activate during the Damage Step?", game: "YGO" },
  { question: "Does weakness apply before or after resistance?", game: "PKM" },
  { question: "When can I attach DON!! cards?", game: "OP" },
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

const Judge = () => {
  const { toast } = useToast();
  const [judgeGame, setJudgeGame] = useState<Game | "all">("all");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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

  return (
    <div className="flex flex-col flex-1 min-h-0 -mx-3 -my-4 sm:-mx-6 sm:-my-6">
      {/* Header hidden per requirements */}
      {/* <div className="flex items-center justify-between px-4 py-3 border-b bg-card/60">
        <div className="flex items-center gap-2">
          <Gavel className="h-5 w-5 text-primary" />
          <div>
            <h1 className="text-sm font-bold leading-tight">Omniscient Judge</h1>
            <p className="text-[10px] text-muted-foreground">All TCG Rulings</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setMessages([])}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div> */}
      {/* Game quick-switch hidden per requirements */}
      {/* <div className="flex gap-1 px-3 py-2 border-b bg-muted/30">
        {GAME_OPTIONS.map((g) => (
          <button
            key={g.id}
            onClick={() => { setJudgeGame(g.id); if (messages.length === 0) return; }}
            className={cn(
              "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
              judgeGame === g.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground hover:text-foreground border"
            )}
          >
            <span className="text-sm">{g.emoji}</span>
            {g.label}
          </button>
        ))}
      </div> */}

      {/* Messages */}
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-3 p-4 pb-2">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 gap-4 text-center">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Gavel className="h-7 w-7 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Ask any ruling question</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Omniscient across MTG, Yu-Gi-Oh!, Pokémon &amp; One Piece TCG
                </p>
              </div>
              <div className="flex flex-col gap-2 w-full max-w-xs">
                {STARTER_HINTS.map((hint) => (
                  <button
                    key={hint.question}
                    className="text-xs text-left px-3 py-2 rounded-lg border bg-card hover:bg-accent transition-colors text-muted-foreground"
                    onClick={() => send(hint.question)}
                  >
                    <span className="font-medium text-foreground/60">[{hint.game}]</span> "{hint.question}"
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-muted text-foreground rounded-bl-md"
                  }`}
              >
                {msg.role === "assistant" ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          ))}

          {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="border-t bg-card/60 p-3 pb-safe">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a ruling question…"
            disabled={isLoading}
            className="flex-1 h-10 text-sm"
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()} className="h-10 w-10 shrink-0">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Judge;

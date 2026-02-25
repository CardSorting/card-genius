import { useState, useRef, useEffect } from "react";
import { type Game } from "@/hooks/useGameContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, Gavel, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";

type Msg = { role: "user" | "assistant"; content: string };

const JUDGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/judge-ruling`;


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
    <div className="flex flex-col flex-1 min-h-0">
      {/* Messages */}
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-3 p-4 pb-2 max-w-2xl mx-auto w-full">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-5 text-center">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Gavel className="h-7 w-7 text-primary" />
              </div>
              <div>
                <p className="text-base font-semibold">Ask any ruling question</p>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Omniscient across MTG, Yu-Gi-Oh!, Pokémon &amp; One Piece TCG
                </p>
              </div>
              <div className="flex flex-col gap-2 w-full max-w-xs">
                {STARTER_HINTS.map((hint) => (
                  <button
                    key={hint.question}
                    className="text-xs text-left px-3 py-2.5 rounded-xl border bg-card hover:bg-accent transition-colors text-muted-foreground"
                    onClick={() => send(hint.question)}
                  >
                    <span className="font-medium text-foreground/60">[{hint.game}]</span> "{hint.question}"
                  </button>
                ))}
              </div>
              {messages.length > 0 && (
                <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={() => setMessages([])}>
                  <RotateCcw className="h-3 w-3 mr-1" /> Clear chat
                </Button>
              )}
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

      {/* Input — pinned above the nav */}
      <div className="shrink-0 border-t bg-card/60 px-3 py-2">
        <form
          className="flex gap-2 max-w-2xl mx-auto w-full"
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
            className="flex-1 h-10 text-sm rounded-xl"
          />
          {messages.length > 0 && (
            <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 text-muted-foreground" onClick={() => setMessages([])} type="button">
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()} className="h-10 w-10 shrink-0">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Judge;

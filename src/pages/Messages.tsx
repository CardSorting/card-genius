import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  MessageSquare,
  Send,
  ArrowLeft,
  ChevronRight,
  User,
  ShoppingBag
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

const Messages = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style });
    }
  };

  // Conversation list
  const { data: conversations, isLoading: loadingConvos } = useQuery({
    queryKey: ["conversations", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // profiles logic
  const { data: profiles } = useQuery({
    queryKey: ["conversation-profiles", conversations?.map((c) => c.id).join(",")],
    queryFn: async () => {
      if (!conversations || !user) return {};
      const partnerIds = conversations.map((c) =>
        c.buyer_id === user.id ? c.seller_id : c.buyer_id
      );
      const unique = [...new Set(partnerIds)];
      if (unique.length === 0) return {};
      const { data } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .in("user_id", unique);
      const map: Record<string, string> = {};
      data?.forEach((p) => { map[p.user_id] = p.display_name || "User"; });
      return map;
    },
    enabled: !!conversations && !!user,
  });

  const { data: messages, isLoading: loadingMessages } = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!conversationId,
  });

  const { data: convItems } = useQuery({
    queryKey: ["conversation-items", conversationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversation_items")
        .select("*, shop_listings(id, card_name, card_image_url, price, condition, card_set)")
        .eq("conversation_id", conversationId!);
      if (error) throw error;
      return data as any[];
    },
    enabled: !!conversationId,
  });

  useEffect(() => {
    if (!conversationId) return;
    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
          triggerHaptic(ImpactStyle.Light);
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversationId, queryClient]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || !user || !conversationId) return;
    setSending(true);
    triggerHaptic(ImpactStyle.Medium);
    try {
      await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content: newMessage.trim(),
      });
      setNewMessage("");
      await supabase
        .from("conversations")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", conversationId);
    } catch (e) {
      console.error(e);
    } finally {
      setSending(false);
    }
  };

  const activeConvo = conversations?.find((c) => c.id === conversationId);
  const partnerId = activeConvo
    ? activeConvo.buyer_id === user?.id
      ? activeConvo.seller_id
      : activeConvo.buyer_id
    : null;
  const partnerName = partnerId && profiles ? profiles[partnerId] || "User" : "User";

  // Navigation Logic
  if (!conversationId) {
    return (
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-full">
        <div className="flex flex-col gap-1 px-1">
          <h1 className="text-4xl font-black tracking-tighter italic">Messages</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em]">Inbox</p>
        </div>

        <div className="space-y-3">
          {loadingConvos ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 w-full rounded-3xl bg-muted/20 animate-pulse" />
              ))}
            </div>
          ) : !conversations || conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center gap-6 px-8">
              <div className="h-24 w-24 rounded-[2.5rem] bg-muted/20 flex items-center justify-center ring-1 ring-white/5 shadow-inner">
                <MessageSquare className="h-10 w-10 text-muted-foreground/20" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black tracking-tight italic opacity-80">Quiet Inbox</h3>
                <p className="text-xs font-medium text-muted-foreground max-w-[200px] uppercase tracking-widest leading-relaxed">
                  Start a conversation from the <Link to="/dashboard/marketplace" className="text-primary">marketplace</Link>
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {conversations.map((conv) => {
                const pid = conv.buyer_id === user?.id ? conv.seller_id : conv.buyer_id;
                const name = profiles?.[pid] || "User";
                return (
                  <Link
                    key={conv.id}
                    to={`/dashboard/messages/${conv.id}`}
                    onClick={() => triggerHaptic()}
                    className="group relative overflow-hidden rounded-[2rem] border border-white/5 bg-card/40 backdrop-blur-sm p-5 transition-all active:scale-[0.98] hover:bg-accent/5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/5">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-black truncate">{name}</h3>
                          <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">
                            {new Date(conv.updated_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground font-medium mt-0.5 line-clamp-1 italic">
                          Tap to view conversation
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground/30" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Conversation View
  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="shrink-0 bg-background/80 backdrop-blur-2xl border-b border-white/5 pt-safe pb-3 px-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => { triggerHaptic(); navigate("/dashboard/messages"); }}
            className="h-10 w-10 rounded-2xl bg-muted/30 flex items-center justify-center active:scale-90 transition-transform shadow-inner"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-black tracking-tight truncate leading-tight italic">{partnerName}</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Active</p>
            </div>
          </div>
          <button className="h-10 w-10 rounded-2xl bg-muted/30 flex items-center justify-center active:scale-90 transition-transform shadow-inner">
            <User className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Item of interest */}
      {convItems && convItems.length > 0 && (
        <div className="shrink-0 p-3 bg-primary/5 border-b border-white/5">
          <div className="flex gap-2 overflow-x-auto scrollbar-none no-scrollbar">
            {convItems.map((ci: any) => (
              <div 
                key={ci.id}
                onClick={() => navigate(`/marketplace/card/${ci.shop_listings?.id}`)}
                className="flex items-center gap-3 rounded-2xl border border-white/5 bg-background/50 p-2 pr-4 shrink-0 active:scale-95 transition-transform"
              >
                <img
                  src={ci.shop_listings?.card_image_url || "/placeholder.svg"}
                  alt=""
                  className="w-8 h-11 rounded-lg object-cover shadow-lg"
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-black truncate max-w-[120px]">{ci.shop_listings?.card_name}</p>
                  <p className="text-[9px] text-emerald-500 font-black">${ci.shop_listings?.price?.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 overscroll-y-contain">
        {loadingMessages ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
          </div>
        ) : (
          <>
            {messages?.map((msg, idx) => {
              const isMine = msg.sender_id === user?.id;
              const nextMsg = messages[idx + 1];
              const isLastInGroup = !nextMsg || nextMsg.sender_id !== msg.sender_id;
              
              return (
                <div key={msg.id} className={cn("flex flex-col", isMine ? "items-end" : "items-start")}>
                  <div
                    className={cn(
                      "max-w-[80%] px-4 py-3 text-sm shadow-sm transition-all animate-in fade-in slide-in-from-bottom-1",
                      isMine
                        ? "bg-primary text-primary-foreground rounded-[1.5rem] rounded-br-[0.5rem] font-medium"
                        : "bg-muted/40 text-foreground rounded-[1.5rem] rounded-bl-[0.5rem] border border-white/5 font-medium"
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.content}</p>
                  </div>
                  {isLastInGroup && (
                    <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/40 mt-1.5 px-1">
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} className="h-4" />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="shrink-0 p-4 pb-safe bg-background/80 backdrop-blur-2xl border-t border-white/5">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2 items-end"
        >
          <div className="flex-1 relative">
            <textarea
              placeholder="Message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              rows={1}
              onFocus={() => triggerHaptic()}
              className="w-full rounded-[1.5rem] bg-muted/30 border border-white/5 py-3 pl-5 pr-12 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary/30 shadow-inner resize-none min-h-[48px] max-h-32"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <div className="absolute right-2 bottom-2">
              <Button
                type="submit"
                size="icon"
                className="h-9 w-9 rounded-full shadow-lg shadow-primary/20 transition-all active:scale-90"
                disabled={sending || !newMessage.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Messages;

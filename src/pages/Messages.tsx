import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Send,
  ArrowLeft,
  MessageSquare,
  User,
  Image,
  ThumbsUp,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ConversationActions } from "@/components/messages/ConversationActions";

const Messages = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style });
    }
  };

  // Blocked users
  const { data: blockedUserIds } = useQuery({
    queryKey: ["blocked-users", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("user_blocks" as any)
        .select("blocked_id")
        .eq("blocker_id", user!.id);
      return (data as any[])?.map((b: any) => b.blocked_id) || [];
    },
    enabled: !!user,
  });

  // Conversation list
  const { data: rawConversations, isLoading: loadingConvos } = useQuery({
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

  // Filter out blocked users
  const conversations = rawConversations?.filter((c) => {
    const pid = c.buyer_id === user?.id ? c.seller_id : c.buyer_id;
    return !blockedUserIds?.includes(pid);
  });

  // profiles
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
      return data as (typeof data[number] & { read_at: string | null })[];
    },
    enabled: !!conversationId,
  });

  // Mark unread messages as read when viewing conversation
  useEffect(() => {
    if (!conversationId || !user || !messages) return;
    const unreadIds = messages
      .filter((m) => m.sender_id !== user.id && !m.read_at)
      .map((m) => m.id);
    if (unreadIds.length === 0) return;

    supabase
      .from("messages")
      .update({ read_at: new Date().toISOString() })
      .in("id", unreadIds)
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
      });
  }, [conversationId, user, messages, queryClient]);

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

  // Realtime - listen for inserts and updates (for read receipts)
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
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversationId, queryClient]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + "px";
    }
  }, [newMessage]);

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
      if (textareaRef.current) textareaRef.current.style.height = "auto";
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
  const partnerInitial = partnerName.charAt(0).toUpperCase();

  // ─── CONVERSATION LIST ───
  if (!conversationId) {
    return (
      <div className="flex flex-col gap-2 animate-in fade-in duration-300 min-h-full">
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-2 pb-3">
          <h1 className="text-2xl font-extrabold tracking-tight">Chats</h1>
        </div>

        {/* Search-like bar (decorative) */}
        <div className="px-4 pb-2">
          <div className="flex items-center gap-2 rounded-full bg-muted/40 px-4 py-2.5">
            <MessageSquare className="h-4 w-4 text-muted-foreground/50" />
            <span className="text-xs text-muted-foreground/50 font-medium">Search conversations...</span>
          </div>
        </div>

        <div className="flex-1">
          {loadingConvos ? (
            <div className="flex flex-col gap-0">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-3 px-4 py-3">
                  <div className="h-14 w-14 rounded-full bg-muted/30 animate-pulse shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-24 rounded-full bg-muted/30 animate-pulse" />
                    <div className="h-3 w-40 rounded-full bg-muted/20 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : !conversations || conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center gap-4 px-8">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageSquare className="h-9 w-9 text-primary/30" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold tracking-tight">No Messages Yet</h3>
                <p className="text-xs text-muted-foreground max-w-[220px] leading-relaxed">
                  Start a conversation from the{" "}
                  <Link to="/dashboard/marketplace" className="text-primary font-semibold">marketplace</Link>
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col">
              {conversations.map((conv) => {
                const pid = conv.buyer_id === user?.id ? conv.seller_id : conv.buyer_id;
                const name = profiles?.[pid] || "User";
                const initial = name.charAt(0).toUpperCase();
                const timeStr = formatRelativeTime(conv.updated_at);

                return (
                  <Link
                    key={conv.id}
                    to={`/dashboard/messages/${conv.id}`}
                    onClick={() => triggerHaptic()}
                    className="flex items-center gap-3 px-4 py-3 transition-colors active:bg-muted/30 hover:bg-muted/20"
                  >
                    {/* Avatar */}
                    <Avatar className="h-14 w-14 shrink-0 border-2 border-primary/10">
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/5 text-primary font-bold text-lg">
                        {initial}
                      </AvatarFallback>
                    </Avatar>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold truncate">{name}</h3>
                        <span className="text-[10px] text-muted-foreground/60 font-medium shrink-0">{timeStr}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        Tap to continue conversation
                      </p>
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

  // ─── CONVERSATION VIEW (Messenger style) ───
  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col animate-in slide-in-from-right-4 duration-200">
      {/* Messenger-style header */}
      <div className="shrink-0 bg-background/90 backdrop-blur-xl border-b border-border/50 pt-safe px-3 pb-2">
        <div className="flex items-center gap-3 h-14">
          <button
            onClick={() => { triggerHaptic(); navigate("/dashboard/messages"); }}
            className="h-9 w-9 rounded-full flex items-center justify-center active:scale-90 transition-transform text-primary"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3 flex-1 min-w-0" onClick={() => triggerHaptic()}>
            <div className="relative">
              <Avatar className="h-9 w-9 border border-primary/10">
                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/5 text-primary font-bold text-xs">
                  {partnerInitial}
                </AvatarFallback>
              </Avatar>
              {/* Online indicator */}
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-background" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold truncate leading-tight">{partnerName}</h2>
              <p className="text-[10px] text-emerald-500 font-medium">Active now</p>
            </div>
          </div>

          {partnerId && user && (
            <ConversationActions
              conversationId={conversationId!}
              partnerId={partnerId}
              partnerName={partnerName}
              userId={user.id}
            />
          )}
        </div>
      </div>

      {/* Linked items banner */}
      {convItems && convItems.length > 0 && (
        <div className="shrink-0 px-3 py-2 border-b border-border/30">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {convItems.map((ci: any) => (
              <div
                key={ci.id}
                onClick={() => navigate(`/marketplace/card/${ci.shop_listings?.id}`)}
                className="flex items-center gap-2 rounded-full border border-border/50 bg-muted/20 py-1.5 pl-1.5 pr-3 shrink-0 active:scale-95 transition-transform cursor-pointer"
              >
                <img
                  src={ci.shop_listings?.card_image_url || "/placeholder.svg"}
                  alt=""
                  className="w-6 h-8 rounded object-cover"
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold truncate max-w-[100px]">{ci.shop_listings?.card_name}</p>
                  <p className="text-[9px] text-emerald-500 font-bold">${ci.shop_listings?.price?.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Message feed */}
      <div className="flex-1 overflow-y-auto px-3 py-3 overscroll-y-contain">
        {loadingMessages ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary/40" />
          </div>
        ) : (
          <>
            {messages?.map((msg, idx) => {
              const isMine = msg.sender_id === user?.id;
              const prevMsg = messages[idx - 1];
              const nextMsg = messages[idx + 1];
              const isFirstInGroup = !prevMsg || prevMsg.sender_id !== msg.sender_id;
              const isLastInGroup = !nextMsg || nextMsg.sender_id !== msg.sender_id;

              // Time separator: show if >10 min gap
              const showTimeSeparator = !prevMsg || (
                new Date(msg.created_at).getTime() - new Date(prevMsg.created_at).getTime() > 600000
              );

              // Bubble border radius — Messenger-style grouping
              const radius = isMine
                ? cn(
                    "rounded-[18px]",
                    isFirstInGroup && !isLastInGroup && "rounded-br-[4px]",
                    !isFirstInGroup && !isLastInGroup && "rounded-r-[4px]",
                    isLastInGroup && !isFirstInGroup && "rounded-tr-[4px]",
                  )
                : cn(
                    "rounded-[18px]",
                    isFirstInGroup && !isLastInGroup && "rounded-bl-[4px]",
                    !isFirstInGroup && !isLastInGroup && "rounded-l-[4px]",
                    isLastInGroup && !isFirstInGroup && "rounded-tl-[4px]",
                  );

              return (
                <div key={msg.id}>
                  {showTimeSeparator && (
                    <div className="flex justify-center py-3">
                      <span className="text-[10px] text-muted-foreground/50 font-medium">
                        {formatMessageTime(msg.created_at)}
                      </span>
                    </div>
                  )}

                  <div
                    className={cn(
                      "flex items-end gap-2",
                      isMine ? "justify-end" : "justify-start",
                      !isLastInGroup ? "mb-[2px]" : "mb-2"
                    )}
                  >
                    {/* Partner avatar — only on last message in their group */}
                    {!isMine && (
                      <div className="w-7 shrink-0">
                        {isLastInGroup && (
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="bg-muted/40 text-muted-foreground text-[10px] font-bold">
                              {partnerInitial}
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    )}

                    <div
                      className={cn(
                        "max-w-[75%] px-3 py-2 text-[13.5px] leading-[18px]",
                        radius,
                        isMine
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/50 text-foreground"
                      )}
                    >
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    </div>
                  </div>

                  {/* Read receipt on last own message */}
                  {isLastInGroup && isMine && idx === messages.length - 1 && (
                    <div className="flex justify-end pr-1 mt-0.5 mb-2 items-center gap-1">
                      {msg.read_at ? (
                        <>
                          <span className="text-[9px] text-primary font-semibold">Seen</span>
                          <svg className="w-3 h-3 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M2 12l5 5L18 6" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M8 12l5 5L24 6" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </>
                      ) : (
                        <span className="text-[9px] text-muted-foreground/40 font-medium">Delivered</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Messenger-style input */}
      <div className="shrink-0 px-3 py-2 pb-safe bg-background border-t border-border/30">
        <div className="flex items-end gap-2">
          <button className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-primary active:scale-90 transition-transform mb-0.5">
            <Plus className="h-5 w-5" />
          </button>

          <div className="flex-1 relative flex items-end bg-muted/30 rounded-[20px] border border-border/30 overflow-hidden">
            <textarea
              ref={textareaRef}
              placeholder="Aa"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              rows={1}
              onFocus={() => triggerHaptic()}
              className="flex-1 bg-transparent py-2.5 pl-4 pr-2 text-sm font-medium focus:outline-none resize-none min-h-[40px] max-h-[120px] placeholder:text-muted-foreground/40"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
          </div>

          {newMessage.trim() ? (
            <button
              onClick={handleSend}
              disabled={sending}
              className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-primary active:scale-90 transition-transform mb-0.5 disabled:opacity-40"
            >
              <Send className="h-5 w-5" />
            </button>
          ) : (
            <button
              className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-primary active:scale-90 transition-transform mb-0.5"
              onClick={() => triggerHaptic()}
            >
              <ThumbsUp className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Helpers ───

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(dateStr).toLocaleDateString([], { month: "short", day: "numeric" });
}

function formatMessageTime(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (isToday) return time;
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return `Yesterday ${time}`;
  return `${d.toLocaleDateString([], { month: "short", day: "numeric" })} ${time}`;
}

export default Messages;

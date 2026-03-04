import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Loader2,
  MessageSquare,
  Send,
  ArrowLeft,
  Store,
  Plus,
  X,
} from "lucide-react";

const Messages = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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

  // Get profiles for conversation partners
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

  // Active conversation messages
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

  // Conversation items (listings attached to this conversation)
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

  // Realtime subscription for messages
  useEffect(() => {
    if (!conversationId) return;
    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversationId, queryClient]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || !user || !conversationId) return;
    setSending(true);
    try {
      await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content: newMessage.trim(),
      });
      setNewMessage("");
      // Update conversation updated_at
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

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-background">
      {/* Sidebar: conversation list */}
      <div className={`w-full sm:w-80 border-r border-border/60 flex flex-col shrink-0 ${conversationId ? "hidden sm:flex" : "flex"}`}>
        <div className="p-4 border-b border-border/40">
          <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Messages
          </h2>
        </div>
        <ScrollArea className="flex-1">
          {loadingConvos ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : !conversations || conversations.length === 0 ? (
            <div className="p-6 text-center">
              <MessageSquare className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">No conversations yet</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                Browse the <Link to="/" className="text-primary font-bold hover:underline">marketplace</Link> and message a seller!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/30">
              {conversations.map((conv) => {
                const pid = conv.buyer_id === user?.id ? conv.seller_id : conv.buyer_id;
                const name = profiles?.[pid] || "User";
                const isActive = conv.id === conversationId;
                return (
                  <Link
                    key={conv.id}
                    to={`/dashboard/messages/${conv.id}`}
                    className={`block px-4 py-3 hover:bg-muted/30 transition-colors ${isActive ? "bg-primary/5 border-l-2 border-primary" : ""}`}
                  >
                    <p className="text-sm font-bold truncate">{name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(conv.updated_at).toLocaleDateString()}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {!conversationId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
            <MessageSquare className="h-12 w-12 text-muted-foreground/20 mb-3" />
            <h3 className="text-lg font-black">Select a conversation</h3>
            <p className="text-xs text-muted-foreground mt-1">Choose a conversation from the sidebar to start chatting.</p>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="p-4 border-b border-border/40 flex items-center gap-3">
              <button
                onClick={() => navigate("/dashboard/messages")}
                className="sm:hidden text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black truncate">{partnerName}</p>
                <p className="text-[10px] text-muted-foreground">Direct message</p>
              </div>
            </div>

            {/* Items bar */}
            {convItems && convItems.length > 0 && (
              <div className="p-3 border-b border-border/30 bg-muted/10">
                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Items of Interest</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {convItems.map((ci: any) => (
                    <Link
                      key={ci.id}
                      to={`/marketplace/card/${ci.shop_listings?.id}`}
                      className="flex items-center gap-2 rounded-lg border border-border/40 bg-background p-2 pr-3 shrink-0 hover:border-primary/30 transition-colors"
                    >
                      <img
                        src={ci.shop_listings?.card_image_url || "/placeholder.svg"}
                        alt=""
                        className="w-8 h-11 rounded object-cover"
                      />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold truncate max-w-[100px]">{ci.shop_listings?.card_name}</p>
                        <p className="text-[9px] text-primary font-black">${ci.shop_listings?.price?.toFixed(2)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              {loadingMessages ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : !messages || messages.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-xs text-muted-foreground">No messages yet. Start the conversation!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => {
                    const isMine = msg.sender_id === user?.id;
                    return (
                      <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                            isMine
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : "bg-muted/50 text-foreground rounded-bl-md"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                          <p className={`text-[8px] mt-1 ${isMine ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </ScrollArea>

            {/* Input */}
            <div className="p-4 border-t border-border/40">
              <form
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex gap-2"
              >
                <Input
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 h-11"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="h-11 w-11 shrink-0"
                  disabled={sending || !newMessage.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Messages;

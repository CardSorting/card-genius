import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  MessageSquare,
  User,
  Loader2,
  Users,
  Handshake,
  Shield,
} from "lucide-react";
import SeoHead from "@/components/SeoHead";

const CONDITION_LABELS: Record<string, string> = {
  near_mint: "Near Mint",
  lightly_played: "Lightly Played",
  moderately_played: "Moderately Played",
  heavily_played: "Heavily Played",
  damaged: "Damaged",
};

const Inquiry = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const { data: listing, isLoading } = useQuery({
    queryKey: ["inquiry-listing", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shop_listings")
        .select("*, shops(slug, name)")
        .eq("id", id!)
        .eq("status", "active")
        .single();
      if (error) throw error;
      return data as any;
    },
    enabled: !!id,
  });

  const handleSendInquiry = async () => {
    if (!user) {
      toast({ title: "Please sign in to message collectors", variant: "destructive" });
      return;
    }
    if (!message.trim()) {
      toast({ title: "Please write a message", variant: "destructive" });
      return;
    }
    if (!listing) return;

    setSending(true);
    try {
      // Find or create conversation
      const { data: existing } = await supabase
        .from("conversations")
        .select("id")
        .eq("buyer_id", user.id)
        .eq("seller_id", listing.user_id)
        .maybeSingle();

      let conversationId: string;

      if (existing) {
        conversationId = existing.id;
      } else {
        const { data: newConv, error: convErr } = await supabase
          .from("conversations")
          .insert({ buyer_id: user.id, seller_id: listing.user_id })
          .select("id")
          .single();
        if (convErr) throw convErr;
        conversationId = newConv.id;
      }

      // Add listing as conversation item (ignore duplicate)
      await supabase
        .from("conversation_items")
        .upsert(
          { conversation_id: conversationId, listing_id: listing.id },
          { onConflict: "conversation_id,listing_id" }
        );

      // Send the message
      const { error: msgErr } = await supabase
        .from("messages")
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          content: message.trim(),
        });
      if (msgErr) throw msgErr;

      toast({ title: "Message sent! The collector will be notified." });
      navigate(`/messages/${conversationId}`);
    } catch (e: any) {
      toast({ title: "Failed to send", description: e.message, variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <MessageSquare className="h-12 w-12 text-muted-foreground/30" />
        <h1 className="text-xl font-black">Item not available</h1>
        <p className="text-sm text-muted-foreground">This card may have been shared or removed.</p>
        <Link to="/discover"><Button variant="outline">Back to Discover</Button></Link>
      </div>
    );
  }

  const conditionLabel = CONDITION_LABELS[listing.condition] || listing.condition.replace("_", " ");

  return (
    <div className="min-h-screen bg-background">
      <SeoHead title="Message Collector | PlayMoreTCG" description="Send a message to the collector about this card." />

      <header className="border-b border-border/60 bg-background sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-lg font-black tracking-tight text-foreground">PlayMoreTCG</Link>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">Community Connection</span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-3.5rem)]">
          {/* Left: Message Form */}
          <div className="lg:col-span-7 py-8 lg:pr-12 lg:border-r border-border/40">
            <button
              onClick={() => navigate(`/card/${listing.id}`)}
              className="text-xs text-primary font-bold hover:underline flex items-center gap-1 mb-6"
            >
              <ArrowLeft className="h-3 w-3" /> Back to card details
            </button>

            <h1 className="text-2xl font-black tracking-tight mb-1">Message Collector</h1>
            <p className="text-sm text-muted-foreground mb-6">
              Send a message about this card. You and the collector can discuss trades, details, and connections on your own terms.
            </p>

            {!user && (
              <div className="rounded-lg border border-border/60 p-4 mb-6 bg-muted/20">
                <p className="text-sm text-foreground">
                  <Link to="/auth" className="text-primary font-bold hover:underline">Sign in</Link> to message the collector.
                </p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Your Message</label>
                <Textarea
                  placeholder={`Hi! I'm interested in your ${listing.card_name}. Can we talk more about it?`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  className="resize-none"
                />
              </div>

              <Button
                className="w-full h-12 text-sm font-black"
                onClick={handleSendInquiry}
                disabled={!user || sending || !message.trim()}
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <MessageSquare className="h-4 w-4 mr-2" />
                )}
                Send Message to Collector
              </Button>
            </div>

            {/* Social signals */}
            <div className="grid grid-cols-3 gap-3 mt-8">
              {[
                { icon: Handshake, label: "Direct Trade", desc: "Negotiate your own terms" },
                { icon: Users, label: "Community", desc: "No hidden fees or middleman" },
                { icon: Shield, label: "Secure Chat", desc: "Safe player-to-player talk" },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-muted/20 border border-border/40 text-center">
                  <Icon className="h-4 w-4 text-primary" />
                  <span className="text-[9px] font-bold text-foreground">{label}</span>
                  <span className="text-[8px] text-muted-foreground leading-tight">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Item Summary */}
          <div className="lg:col-span-5 py-8 lg:pl-8 bg-muted/10">
            <div className="flex gap-4 items-start">
              <div className="w-20 h-28 rounded-lg overflow-hidden bg-muted/30 border border-border/40 shrink-0">
                <img
                  src={listing.card_image_url || "/placeholder.svg"}
                  alt={listing.card_name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-black truncate">{listing.card_name}</h3>
                {listing.card_set && (
                  <p className="text-[10px] text-muted-foreground mt-0.5">{listing.card_set}</p>
                )}
                <Badge variant="outline" className="text-[9px] mt-1.5 capitalize">{conditionLabel}</Badge>
              </div>
            </div>

            <Separator className="my-5" />

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Asking Value</span>
                <span className="font-black text-foreground">${listing.price.toFixed(2)}</span>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                This value is for reference. Discussions about trades, shipping, and sharing happen directly between you and the collector.
              </p>
            </div>

            <Separator className="my-5" />

            {listing.shops && (
              <Link
                to={`/gallery/${listing.shops.slug}`}
                className="flex items-center gap-3 p-3 rounded-lg border border-border/40 hover:border-primary/30 hover:bg-muted/30 transition-all group"
              >
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black group-hover:text-primary transition-colors">{listing.shops.name}</p>
                  <p className="text-[9px] text-muted-foreground">View collector's gallery →</p>
                </div>
              </Link>
            )}

            <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/10">
              <h4 className="text-[10px] font-black text-primary uppercase tracking-widest mb-1.5">How Social Collecting Works</h4>
              <ol className="text-[10px] text-muted-foreground space-y-1.5 list-decimal list-inside">
                <li>Send a message to start a conversation</li>
                <li>Chat directly with the collector</li>
                <li>Share details about the card or collection</li>
                <li>Build your network of fellow players</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inquiry;

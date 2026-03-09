import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  MoreVertical,
  Ban,
  Flag,
  BellOff,
  Bell,
  ShieldAlert,
} from "lucide-react";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

interface ConversationActionsProps {
  conversationId: string;
  partnerId: string;
  partnerName: string;
  userId: string;
}

const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
  if (Capacitor.isNativePlatform()) {
    await Haptics.impact({ style });
  }
};

const REPORT_REASONS = [
  { value: "spam", label: "Spam or scam" },
  { value: "harassment", label: "Harassment or bullying" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "fraud", label: "Fraudulent listing or behavior" },
  { value: "other", label: "Other" },
];

export const ConversationActions = ({
  conversationId,
  partnerId,
  partnerName,
  userId,
}: ConversationActionsProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportReason, setReportReason] = useState("spam");
  const [reportDetails, setReportDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Check if user is blocked
  const { data: isBlocked } = useQuery({
    queryKey: ["user-block", userId, partnerId],
    queryFn: async () => {
      const { data } = await supabase
        .from("user_blocks" as any)
        .select("id")
        .eq("blocker_id", userId)
        .eq("blocked_id", partnerId)
        .maybeSingle();
      return !!data;
    },
  });

  // Check if conversation is muted
  const { data: isMuted } = useQuery({
    queryKey: ["muted-conversation", userId, conversationId],
    queryFn: async () => {
      const { data } = await supabase
        .from("muted_conversations" as any)
        .select("id")
        .eq("user_id", userId)
        .eq("conversation_id", conversationId)
        .maybeSingle();
      return !!data;
    },
  });

  const handleBlock = async () => {
    setSubmitting(true);
    triggerHaptic(ImpactStyle.Heavy);
    try {
      if (isBlocked) {
        await supabase
          .from("user_blocks" as any)
          .delete()
          .eq("blocker_id", userId)
          .eq("blocked_id", partnerId);
        toast({ title: `${partnerName} unblocked` });
      } else {
        await supabase
          .from("user_blocks" as any)
          .insert({ blocker_id: userId, blocked_id: partnerId });
        toast({
          title: `${partnerName} blocked`,
          description: "They can no longer message you.",
        });
      }
      queryClient.invalidateQueries({ queryKey: ["user-block", userId, partnerId] });
    } catch (e) {
      toast({ title: "Error", description: "Something went wrong.", variant: "destructive" });
    } finally {
      setSubmitting(false);
      setBlockDialogOpen(false);
    }
  };

  const handleMuteToggle = async () => {
    triggerHaptic(ImpactStyle.Medium);
    try {
      if (isMuted) {
        await supabase
          .from("muted_conversations" as any)
          .delete()
          .eq("user_id", userId)
          .eq("conversation_id", conversationId);
        toast({ title: "Conversation unmuted" });
      } else {
        await supabase
          .from("muted_conversations" as any)
          .insert({ user_id: userId, conversation_id: conversationId });
        toast({ title: "Conversation muted", description: "You won't receive notifications." });
      }
      queryClient.invalidateQueries({ queryKey: ["muted-conversation", userId, conversationId] });
    } catch (e) {
      toast({ title: "Error", description: "Something went wrong.", variant: "destructive" });
    }
  };

  const handleReport = async () => {
    setSubmitting(true);
    triggerHaptic(ImpactStyle.Heavy);
    try {
      await supabase
        .from("user_reports" as any)
        .insert({
          reporter_id: userId,
          reported_user_id: partnerId,
          reason: reportReason,
          details: reportDetails.trim() || null,
        });
      toast({
        title: "Report submitted",
        description: "Our team will review this shortly.",
      });
      setReportDialogOpen(false);
      setReportDetails("");
      setReportReason("spam");
    } catch (e) {
      toast({ title: "Error", description: "Could not submit report.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="h-9 w-9 rounded-full flex items-center justify-center active:scale-90 transition-transform text-muted-foreground hover:text-foreground"
            onClick={() => triggerHaptic()}
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={handleMuteToggle} className="gap-2">
            {isMuted ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            {isMuted ? "Unmute" : "Mute notifications"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => { triggerHaptic(); setReportDialogOpen(true); }}
            className="gap-2 text-amber-600 focus:text-amber-600"
          >
            <Flag className="h-4 w-4" />
            Report {partnerName}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => { triggerHaptic(); setBlockDialogOpen(true); }}
            className="gap-2 text-destructive focus:text-destructive"
          >
            <Ban className="h-4 w-4" />
            {isBlocked ? `Unblock ${partnerName}` : `Block ${partnerName}`}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Block confirmation dialog */}
      <AlertDialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-destructive" />
              {isBlocked ? "Unblock" : "Block"} {partnerName}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isBlocked
                ? `${partnerName} will be able to message you again.`
                : `${partnerName} won't be able to send you messages. They won't be notified that you blocked them.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBlock}
              disabled={submitting}
              className={isBlocked ? "" : "bg-destructive text-destructive-foreground hover:bg-destructive/90"}
            >
              {isBlocked ? "Unblock" : "Block"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Report dialog */}
      <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Flag className="h-5 w-5 text-amber-500" />
              Report {partnerName}
            </DialogTitle>
            <DialogDescription>
              Help us understand what's happening. Your report is confidential.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Reason
              </label>
              <div className="flex flex-wrap gap-2">
                {REPORT_REASONS.map((r) => (
                  <button
                    key={r.value}
                    onClick={() => setReportReason(r.value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      reportReason === r.value
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted/30 text-foreground border-border hover:border-primary/50"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Details (optional)
              </label>
              <Textarea
                placeholder="Tell us more about what happened..."
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                rows={3}
                className="text-sm resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReportDialogOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReport}
              disabled={submitting}
              className="bg-amber-500 hover:bg-amber-600 text-white"
            >
              {submitting ? "Submitting..." : "Submit Report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

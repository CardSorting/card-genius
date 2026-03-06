import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Search, Image, CheckCircle, XCircle, Clock, Wrench, Truck } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending", icon: Clock },
  { value: "approved", label: "Approved", icon: CheckCircle },
  { value: "rejected", label: "Rejected", icon: XCircle },
  { value: "in_production", label: "In Production", icon: Wrench },
  { value: "shipped", label: "Shipped", icon: Truck },
];

const statusColor = (s: string) => {
  switch (s) {
    case "approved": return "default";
    case "rejected": return "destructive";
    case "in_production": return "secondary";
    case "shipped": return "outline";
    default: return "secondary";
  }
};

const AdminArtSubmissions = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedSub, setSelectedSub] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const queryClient = useQueryClient();

  const { data: submissions, isLoading } = useQuery({
    queryKey: ["admin-art-submissions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("art_submissions")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const updateSubmission = useMutation({
    mutationFn: async ({
      id,
      status,
      admin_notes,
      assigned_to,
    }: {
      id: string;
      status: string;
      admin_notes?: string;
      assigned_to?: string;
    }) => {
      const { error } = await supabase
        .from("art_submissions")
        .update({ status, admin_notes, assigned_to })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-art-submissions"] });
      toast.success("Submission updated");
      setSelectedSub(null);
    },
    onError: () => toast.error("Failed to update submission"),
  });

  const filtered = submissions?.filter((s) => {
    const matchSearch =
      !search ||
      s.id.includes(search) ||
      s.customer_email?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by ID or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {STATUS_OPTIONS.map(({ value, label, icon: Icon }) => (
          <Card key={value} className="p-3 flex items-center gap-2">
            <Icon className="h-4 w-4 text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-lg font-bold text-foreground">
                {submissions?.filter((s) => s.status === value).length ?? 0}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Submissions Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered?.map((sub) => (
            <Card
              key={sub.id}
              className="overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary/30 transition-all"
              onClick={() => {
                setSelectedSub(sub);
                setAdminNotes(sub.admin_notes || "");
                setAssignedTo(sub.assigned_to || "");
              }}
            >
              <div className="aspect-video bg-muted relative">
                <img
                  src={sub.image_url}
                  alt="Art submission"
                  className="w-full h-full object-cover"
                />
                <Badge
                  variant={statusColor(sub.status) as any}
                  className="absolute top-2 right-2 capitalize"
                >
                  {sub.status.replace("_", " ")}
                </Badge>
              </div>
              <div className="p-3 space-y-1">
                <p className="text-sm font-medium text-foreground">
                  {sub.playmat_size} · {sub.playmat_thickness} · {sub.playmat_stitching}
                </p>
                <p className="text-xs text-muted-foreground">
                  {sub.customer_email || "No email"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(sub.created_at).toLocaleDateString()}
                </p>
              </div>
            </Card>
          ))}
          {filtered?.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground py-8">
              No submissions found
            </p>
          )}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selectedSub} onOpenChange={() => setSelectedSub(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Art Submission Details</DialogTitle>
          </DialogHeader>
          {selectedSub && (
            <div className="space-y-4">
              <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                <img
                  src={selectedSub.image_url}
                  alt="Art submission"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Size</p>
                  <p className="font-medium text-foreground">{selectedSub.playmat_size}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Thickness</p>
                  <p className="font-medium text-foreground">{selectedSub.playmat_thickness}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Stitching</p>
                  <p className="font-medium text-foreground capitalize">{selectedSub.playmat_stitching}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Customer</p>
                  <p className="font-medium text-foreground">{selectedSub.customer_email || "—"}</p>
                </div>
              </div>

              {selectedSub.notes && (
                <div>
                  <p className="text-sm text-muted-foreground">Customer Notes</p>
                  <p className="text-sm text-foreground bg-muted p-2 rounded">{selectedSub.notes}</p>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-foreground">Status</label>
                <Select
                  value={selectedSub.status}
                  onValueChange={(val) =>
                    setSelectedSub({ ...selectedSub, status: val })
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Assigned To</label>
                <Input
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  placeholder="Team member name..."
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Admin Notes</label>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Internal notes about this submission..."
                  className="mt-1"
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedSub(null)}>
              Cancel
            </Button>
            <Button
              onClick={() =>
                selectedSub &&
                updateSubmission.mutate({
                  id: selectedSub.id,
                  status: selectedSub.status,
                  admin_notes: adminNotes,
                  assigned_to: assignedTo,
                })
              }
              disabled={updateSubmission.isPending}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminArtSubmissions;

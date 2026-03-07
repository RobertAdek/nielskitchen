import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAdminAuth } from "@/lib/admin-context";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Search, Loader2, Eye, Clock, CheckCircle, XCircle, PartyPopper } from "lucide-react";
import { format } from "date-fns";

const STATUS_OPTIONS = ["pending", "confirmed", "completed", "cancelled"] as const;

interface EventRequest {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  dateOfBirth: string | null;
  eventDate: string;
  eventLocation: string;
  preferredServingTime: string;
  services: string[];
  guestCount: string;
  eventType: string;
  preferredContact: string;
  depositAgreed: boolean;
  electricalAgreed: boolean;
  socialMediaPermission: string | null;
  referralSource: string | null;
  additionalNotes: string | null;
  status: string;
  createdAt: string;
}

const statusBadge = (status: string) => {
  switch (status) {
    case "pending": return <Badge variant="outline" className="text-yellow-500 border-yellow-500/30"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    case "confirmed": return <Badge variant="outline" className="text-blue-500 border-blue-500/30"><CheckCircle className="h-3 w-3 mr-1" />Confirmed</Badge>;
    case "completed": return <Badge variant="outline" className="text-green-500 border-green-500/30"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
    case "cancelled": return <Badge variant="outline" className="text-red-500 border-red-500/30"><XCircle className="h-3 w-3 mr-1" />Cancelled</Badge>;
    default: return <Badge variant="outline">{status}</Badge>;
  }
};

export default function AdminEventRequests() {
  const { headers } = useAdminAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRequest, setSelectedRequest] = useState<EventRequest | null>(null);

  const { data: requests = [], isLoading } = useQuery<EventRequest[]>({
    queryKey: ["/api/admin/event-requests"],
    queryFn: async () => {
      const res = await fetch("/api/admin/event-requests", { headers });
      if (!res.ok) throw new Error("Failed to fetch event requests");
      return res.json();
    },
    refetchInterval: 15000,
    staleTime: 0,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/admin/event-requests/${id}/status`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/event-requests"] });
      toast({ title: "Status updated" });
    },
    onError: () => {
      toast({ title: "Failed to update status", variant: "destructive" });
    },
  });

  const filteredRequests = requests.filter((req) => {
    const matchesSearch = req.fullName.toLowerCase().includes(search.toLowerCase()) ||
      req.eventType.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary" data-testid="text-event-requests-title">Event Planning Requests</h1>
        <p className="text-muted-foreground">View and manage event planning service requests</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or event type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-events"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-event-status">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {STATUS_OPTIONS.map((status) => (
              <SelectItem key={status} value={status} className="capitalize">{status}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : filteredRequests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <PartyPopper className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No event requests found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredRequests.map((req) => (
            <Card key={req.id} data-testid={`card-event-request-${req.id}`}>
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground">{req.fullName}</h3>
                      {statusBadge(req.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {req.eventType} &middot; {req.guestCount} guests &middot; {req.eventDate}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Services: {req.services.join(", ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      value={req.status}
                      onValueChange={(status) => updateStatusMutation.mutate({ id: req.id, status })}
                    >
                      <SelectTrigger className="w-36" data-testid={`select-status-${req.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((status) => (
                          <SelectItem key={status} value={status} className="capitalize">{status}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="icon" onClick={() => setSelectedRequest(req)} data-testid={`button-view-${req.id}`}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif">Event Request Details</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-muted-foreground">Name:</span><p className="font-medium">{selectedRequest.fullName}</p></div>
                <div><span className="text-muted-foreground">Phone:</span><p className="font-medium">{selectedRequest.phone}</p></div>
                <div><span className="text-muted-foreground">Email:</span><p className="font-medium">{selectedRequest.email || "N/A"}</p></div>
                <div><span className="text-muted-foreground">Date of Birth:</span><p className="font-medium">{selectedRequest.dateOfBirth || "N/A"}</p></div>
                <div><span className="text-muted-foreground">Contact Preference:</span><p className="font-medium">{selectedRequest.preferredContact}</p></div>
                <div><span className="text-muted-foreground">Event Date:</span><p className="font-medium">{selectedRequest.eventDate}</p></div>
                <div><span className="text-muted-foreground">Serving Time:</span><p className="font-medium">{selectedRequest.preferredServingTime}</p></div>
                <div className="col-span-2"><span className="text-muted-foreground">Location:</span><p className="font-medium">{selectedRequest.eventLocation}</p></div>
                <div><span className="text-muted-foreground">Guest Count:</span><p className="font-medium">{selectedRequest.guestCount}</p></div>
                <div><span className="text-muted-foreground">Event Type:</span><p className="font-medium">{selectedRequest.eventType}</p></div>
              </div>
              <div>
                <span className="text-muted-foreground">Services:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedRequest.services.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-muted-foreground">Deposit Agreed:</span><p className="font-medium">{selectedRequest.depositAgreed ? "Yes" : "No"}</p></div>
                <div><span className="text-muted-foreground">Electrical Agreed:</span><p className="font-medium">{selectedRequest.electricalAgreed ? "Yes" : "No"}</p></div>
                <div><span className="text-muted-foreground">Social Media:</span><p className="font-medium">{selectedRequest.socialMediaPermission || "N/A"}</p></div>
                <div><span className="text-muted-foreground">Referral:</span><p className="font-medium">{selectedRequest.referralSource || "N/A"}</p></div>
              </div>
              {selectedRequest.additionalNotes && (
                <div><span className="text-muted-foreground">Notes:</span><p className="font-medium">{selectedRequest.additionalNotes}</p></div>
              )}
              <div className="text-xs text-muted-foreground">
                Submitted: {selectedRequest.createdAt ? format(new Date(selectedRequest.createdAt), "MMM d, yyyy h:mm a") : "N/A"}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

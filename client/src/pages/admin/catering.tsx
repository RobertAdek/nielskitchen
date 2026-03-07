import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAdminAuth } from "@/lib/admin-context";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Search, Loader2, Eye, Clock, CheckCircle, XCircle, Users } from "lucide-react";
import { format } from "date-fns";

const STATUS_OPTIONS = ["pending", "confirmed", "completed", "cancelled"] as const;

interface CateringRequest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  appointmentDateTime: string;
  eventName: string;
  eventLocation: string;
  guestEatingTime: string;
  eventEndTime: string;
  guestRange: string;
  exactGuests: number;
  budget: string;
  mealType: string;
  mainDishes: string[];
  proteins: string[];
  sides: string[];
  sauces: string[];
  appetizers: string[];
  needsServers: boolean;
  needsDrinks: boolean;
  diningWare: string;
  dietaryRestrictions: string | null;
  additionalNotes: string | null;
  isKidsParty: boolean;
  kidsMeals: string[] | null;
  status: string;
  createdAt: string;
}

export default function AdminCatering() {
  const { headers } = useAdminAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRequest, setSelectedRequest] = useState<CateringRequest | null>(null);

  const { data: requests = [], isLoading } = useQuery<CateringRequest[]>({
    queryKey: ["/api/admin/catering"],
    queryFn: async () => {
      const res = await fetch("/api/admin/catering", { headers });
      if (!res.ok) throw new Error("Failed to fetch catering requests");
      return res.json();
    },
    refetchInterval: 15000,
    staleTime: 0,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/admin/catering/${id}/status`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/catering"] });
      toast({ title: "Status updated" });
    },
    onError: () => {
      toast({ title: "Failed to update status", variant: "destructive" });
    },
  });

  const filteredRequests = requests.filter((req) => {
    const name = `${req.firstName} ${req.lastName}`.toLowerCase();
    const matchesSearch = name.includes(search.toLowerCase()) || req.eventName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Catering Requests</h1>
        <p className="text-muted-foreground">View and manage catering consultation requests</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or event..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-catering"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-status">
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
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredRequests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No catering requests found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((req) => (
            <Card key={req.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-lg">{req.firstName} {req.lastName}</CardTitle>
                    <p className="text-sm text-muted-foreground">{req.eventName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`flex items-center gap-1 text-sm px-3 py-1 rounded-full ${
                      req.status === "pending" ? "bg-yellow-500/20 text-yellow-500" :
                      req.status === "confirmed" ? "bg-blue-500/20 text-blue-500" :
                      req.status === "completed" ? "bg-green-500/20 text-green-500" :
                      "bg-red-500/20 text-red-500"
                    }`}>
                      {req.status === "pending" && <Clock className="h-3 w-3" />}
                      {req.status === "confirmed" && <Users className="h-3 w-3" />}
                      {req.status === "completed" && <CheckCircle className="h-3 w-3" />}
                      {req.status === "cancelled" && <XCircle className="h-3 w-3" />}
                      <span className="capitalize">{req.status}</span>
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedRequest(req)}
                      data-testid={`button-view-catering-${req.id}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
                    <p><span className="text-muted-foreground">Guests:</span> {req.exactGuests}</p>
                    <p><span className="text-muted-foreground">Budget:</span> {req.budget}</p>
                    <p><span className="text-muted-foreground">Email:</span> {req.email}</p>
                    <p><span className="text-muted-foreground">Phone:</span> {req.phone}</p>
                  </div>
                  <Select
                    value={req.status}
                    onValueChange={(status) => updateStatusMutation.mutate({ id: req.id, status })}
                  >
                    <SelectTrigger className="w-40" data-testid={`select-status-${req.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((status) => (
                        <SelectItem key={status} value={status} className="capitalize">{status}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Catering Request Details</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-6 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-muted-foreground">Name</p>
                  <p className="font-medium">{selectedRequest.firstName} {selectedRequest.lastName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Event</p>
                  <p className="font-medium">{selectedRequest.eventName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedRequest.email}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedRequest.phone}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Location</p>
                  <p className="font-medium">{selectedRequest.eventLocation}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Appointment</p>
                  <p className="font-medium">{selectedRequest.appointmentDateTime}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Guest Count</p>
                  <p className="font-medium">{selectedRequest.exactGuests} ({selectedRequest.guestRange})</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Budget</p>
                  <p className="font-medium">{selectedRequest.budget}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Meal Type</p>
                  <p className="font-medium">{selectedRequest.mealType}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Dining Ware</p>
                  <p className="font-medium">{selectedRequest.diningWare}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-muted-foreground">Main Dishes</p>
                  <p>{selectedRequest.mainDishes.join(", ") || "None"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Proteins</p>
                  <p>{selectedRequest.proteins.join(", ") || "None"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Sides</p>
                  <p>{selectedRequest.sides.join(", ") || "None"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Sauces</p>
                  <p>{selectedRequest.sauces.join(", ") || "None"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Appetizers</p>
                  <p>{selectedRequest.appetizers.join(", ") || "None"}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-muted-foreground">Needs Servers</p>
                  <p>{selectedRequest.needsServers ? "Yes" : "No"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Needs Drinks</p>
                  <p>{selectedRequest.needsDrinks ? "Yes" : "No"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Kids Party</p>
                  <p>{selectedRequest.isKidsParty ? "Yes" : "No"}</p>
                </div>
                {selectedRequest.isKidsParty && selectedRequest.kidsMeals && (
                  <div>
                    <p className="text-muted-foreground">Kids Meals</p>
                    <p>{selectedRequest.kidsMeals.join(", ")}</p>
                  </div>
                )}
              </div>

              {selectedRequest.dietaryRestrictions && (
                <div>
                  <p className="text-muted-foreground">Dietary Restrictions</p>
                  <p>{selectedRequest.dietaryRestrictions}</p>
                </div>
              )}

              {selectedRequest.additionalNotes && (
                <div>
                  <p className="text-muted-foreground">Additional Notes</p>
                  <p>{selectedRequest.additionalNotes}</p>
                </div>
              )}

              <div className="text-xs text-muted-foreground">
                Submitted: {selectedRequest.createdAt && format(new Date(selectedRequest.createdAt), "MMM d, yyyy h:mm a")}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

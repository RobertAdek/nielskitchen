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
import { Search, Loader2, Eye, Clock, CheckCircle, XCircle, Package } from "lucide-react";
import { format } from "date-fns";

const STATUS_OPTIONS = ["pending", "confirmed", "completed", "cancelled"] as const;

const statusConfig = {
  pending: { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-500/20" },
  confirmed: { icon: Package, color: "text-blue-500", bg: "bg-blue-500/20" },
  completed: { icon: CheckCircle, color: "text-green-500", bg: "bg-green-500/20" },
  cancelled: { icon: XCircle, color: "text-red-500", bg: "bg-red-500/20" },
};

interface Order {
  id: string;
  customerName: string;
  phone: string;
  deliveryNote: string | null;
  preferredDateTime: string | null;
  orderNotes: string | null;
  items: any[];
  subtotal: number;
  status: string;
  createdAt: string;
}

export default function AdminOrders() {
  const { headers } = useAdminAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
    queryFn: async () => {
      const res = await fetch("/api/admin/orders", { headers });
      if (!res.ok) throw new Error("Failed to fetch orders");
      return res.json();
    },
    refetchInterval: 15000,
    staleTime: 0,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/admin/orders/${id}/status`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({ title: "Order status updated" });
    },
    onError: () => {
      toast({ title: "Failed to update status", variant: "destructive" });
    },
  });

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customerName.toLowerCase().includes(search.toLowerCase()) ||
      order.phone.includes(search);
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Orders</h1>
        <p className="text-muted-foreground">View and manage customer orders</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-orders"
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
      ) : filteredOrders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No orders found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const StatusIcon = statusConfig[order.status as keyof typeof statusConfig]?.icon || Clock;
            const statusColor = statusConfig[order.status as keyof typeof statusConfig]?.color || "text-gray-500";
            const statusBg = statusConfig[order.status as keyof typeof statusConfig]?.bg || "bg-gray-500/20";

            return (
              <Card key={order.id}>
                <CardHeader className="pb-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-lg">{order.customerName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{order.phone}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`flex items-center gap-1 text-sm px-3 py-1 rounded-full ${statusBg} ${statusColor}`}>
                        <StatusIcon className="h-3 w-3" />
                        <span className="capitalize">{order.status}</span>
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedOrder(order)}
                        data-testid={`button-view-order-${order.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 text-sm">
                      <p>
                        <span className="text-muted-foreground">Items:</span>{" "}
                        {(order.items as any[]).length} items
                      </p>
                      <p>
                        <span className="text-muted-foreground">Total:</span>{" "}
                        <span className="font-medium text-primary">${(order.subtotal / 100).toFixed(2)}</span>
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {order.createdAt && format(new Date(order.createdAt), "MMM d, yyyy h:mm a")}
                      </p>
                    </div>
                    <Select
                      value={order.status}
                      onValueChange={(status) => updateStatusMutation.mutate({ id: order.id, status })}
                    >
                      <SelectTrigger className="w-40" data-testid={`select-status-${order.id}`}>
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
            );
          })}
        </div>
      )}

      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Customer</p>
                  <p className="font-medium">{selectedOrder.customerName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedOrder.phone}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Preferred Date/Time</p>
                  <p className="font-medium">{selectedOrder.preferredDateTime || "Not specified"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total</p>
                  <p className="font-medium text-primary">${(selectedOrder.subtotal / 100).toFixed(2)}</p>
                </div>
              </div>

              {selectedOrder.deliveryNote && (
                <div>
                  <p className="text-muted-foreground text-sm">Delivery Note</p>
                  <p className="text-sm">{selectedOrder.deliveryNote}</p>
                </div>
              )}

              {selectedOrder.orderNotes && (
                <div>
                  <p className="text-muted-foreground text-sm">Order Notes</p>
                  <p className="text-sm">{selectedOrder.orderNotes}</p>
                </div>
              )}

              <div>
                <p className="text-muted-foreground text-sm mb-2">Items</p>
                <div className="space-y-2">
                  {(selectedOrder.items as any[]).map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm p-2 bg-muted/50 rounded">
                      <div>
                        <span className="font-medium">{item.foodName}</span>
                        <span className="text-muted-foreground"> ({item.size})</span>
                        <span className="text-muted-foreground"> x{item.quantity}</span>
                      </div>
                      <span>${((item.price * item.quantity) / 100).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

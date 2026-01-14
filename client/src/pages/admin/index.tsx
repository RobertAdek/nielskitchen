import { useQuery } from "@tanstack/react-query";
import { useAdminAuth } from "@/lib/admin-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingCart, ChefHat, Wine, UtensilsCrossed, TrendingUp, Clock } from "lucide-react";

export default function AdminDashboard() {
  const { headers } = useAdminAuth();

  const { data: orders = [] } = useQuery({
    queryKey: ["/api/admin/orders"],
    queryFn: async () => {
      const res = await fetch("/api/admin/orders", { headers });
      if (!res.ok) throw new Error("Failed to fetch orders");
      return res.json();
    },
  });

  const { data: cateringRequests = [] } = useQuery({
    queryKey: ["/api/admin/catering"],
    queryFn: async () => {
      const res = await fetch("/api/admin/catering", { headers });
      if (!res.ok) throw new Error("Failed to fetch catering requests");
      return res.json();
    },
  });

  const { data: mocktailRequests = [] } = useQuery({
    queryKey: ["/api/admin/mocktail-requests"],
    queryFn: async () => {
      const res = await fetch("/api/admin/mocktail-requests", { headers });
      if (!res.ok) throw new Error("Failed to fetch mocktail requests");
      return res.json();
    },
  });

  const { data: menuItems = [] } = useQuery({
    queryKey: ["/api/admin/menu-items"],
    queryFn: async () => {
      const res = await fetch("/api/admin/menu-items", { headers });
      if (!res.ok) throw new Error("Failed to fetch menu items");
      return res.json();
    },
  });

  const pendingOrders = orders.filter((o: any) => o.status === "pending").length;
  const pendingCatering = cateringRequests.filter((r: any) => r.status === "pending").length;
  const pendingMocktails = mocktailRequests.filter((r: any) => r.status === "pending").length;

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      pending: pendingOrders,
      icon: ShoppingCart,
      color: "text-blue-500",
    },
    {
      title: "Catering Requests",
      value: cateringRequests.length,
      pending: pendingCatering,
      icon: ChefHat,
      color: "text-orange-500",
    },
    {
      title: "Mocktail Requests",
      value: mocktailRequests.length,
      pending: pendingMocktails,
      icon: Wine,
      color: "text-purple-500",
    },
    {
      title: "Menu Items",
      value: menuItems.length,
      icon: UtensilsCrossed,
      color: "text-green-500",
    },
  ];

  const recentOrders = orders.slice(0, 5);
  const recentCatering = cateringRequests.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to Niel's Kitchen admin panel</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              {stat.pending !== undefined && stat.pending > 0 && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <Clock className="h-3 w-3" />
                  {stat.pending} pending
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Recent Orders
            </CardTitle>
            <CardDescription>Latest food orders from customers</CardDescription>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order: any) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{order.customerName}</p>
                      <p className="text-sm text-muted-foreground">{order.phone}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${(order.subtotal / 100).toFixed(2)}</p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          order.status === "pending"
                            ? "bg-yellow-500/20 text-yellow-500"
                            : order.status === "confirmed"
                            ? "bg-blue-500/20 text-blue-500"
                            : order.status === "completed"
                            ? "bg-green-500/20 text-green-500"
                            : "bg-red-500/20 text-red-500"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ChefHat className="h-5 w-5 text-primary" />
              Recent Catering Requests
            </CardTitle>
            <CardDescription>Latest catering consultation requests</CardDescription>
          </CardHeader>
          <CardContent>
            {recentCatering.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No requests yet</p>
            ) : (
              <div className="space-y-3">
                {recentCatering.map((request: any) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{request.firstName} {request.lastName}</p>
                      <p className="text-sm text-muted-foreground">{request.eventName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">{request.exactGuests} guests</p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          request.status === "pending"
                            ? "bg-yellow-500/20 text-yellow-500"
                            : request.status === "confirmed"
                            ? "bg-blue-500/20 text-blue-500"
                            : "bg-green-500/20 text-green-500"
                        }`}
                      >
                        {request.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

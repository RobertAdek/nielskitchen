import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAdminAuth } from "@/lib/admin-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ShoppingCart, ChefHat, Wine, UtensilsCrossed, TrendingUp, Clock,
  Bell, BellRing, PartyPopper, RefreshCw, Circle, BellOff, Smartphone
} from "lucide-react";
import { subscribeToPush, unsubscribeFromPush, isPushSubscribed, isPushSupported } from "@/lib/push-notifications";

const POLL_INTERVAL = 15000;

function timeAgo(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

type ActivityItem = {
  id: string;
  type: "order" | "catering" | "mocktail" | "event";
  title: string;
  subtitle: string;
  status: string;
  time: string;
  isNew: boolean;
};

export default function AdminDashboard() {
  const { headers } = useAdminAuth();
  const [newCount, setNewCount] = useState(0);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);
  const [seenIds, setSeenIds] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem("nk_admin_seen_ids");
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });
  const prevCountsRef = useRef<{ orders: number; catering: number; mocktails: number; events: number } | null>(null);
  const isFirstLoad = useRef(true);

  useEffect(() => {
    isPushSupported().then(supported => {
      setPushSupported(supported);
      if (supported) isPushSubscribed().then(setPushSubscribed);
    });
  }, []);

  const handlePushToggle = async () => {
    setPushLoading(true);
    try {
      if (pushSubscribed) {
        await unsubscribeFromPush();
        setPushSubscribed(false);
      } else {
        const ok = await subscribeToPush("admin");
        setPushSubscribed(ok);
      }
    } finally {
      setPushLoading(false);
    }
  };

  const { data: orders = [], dataUpdatedAt: ordersUpdated } = useQuery({
    queryKey: ["/api/admin/orders"],
    queryFn: async () => {
      const res = await fetch("/api/admin/orders", { headers });
      if (!res.ok) throw new Error("Failed to fetch orders");
      return res.json();
    },
    refetchInterval: POLL_INTERVAL,
  });

  const { data: cateringRequests = [], dataUpdatedAt: cateringUpdated } = useQuery({
    queryKey: ["/api/admin/catering"],
    queryFn: async () => {
      const res = await fetch("/api/admin/catering", { headers });
      if (!res.ok) throw new Error("Failed to fetch catering requests");
      return res.json();
    },
    refetchInterval: POLL_INTERVAL,
  });

  const { data: mocktailRequests = [], dataUpdatedAt: mocktailsUpdated } = useQuery({
    queryKey: ["/api/admin/mocktail-requests"],
    queryFn: async () => {
      const res = await fetch("/api/admin/mocktail-requests", { headers });
      if (!res.ok) throw new Error("Failed to fetch mocktail requests");
      return res.json();
    },
    refetchInterval: POLL_INTERVAL,
  });

  const { data: eventRequests = [], dataUpdatedAt: eventsUpdated } = useQuery({
    queryKey: ["/api/admin/event-requests"],
    queryFn: async () => {
      const res = await fetch("/api/admin/event-requests", { headers });
      if (!res.ok) throw new Error("Failed to fetch event requests");
      return res.json();
    },
    refetchInterval: POLL_INTERVAL,
  });

  const { data: menuItems = [] } = useQuery({
    queryKey: ["/api/admin/menu-items"],
    queryFn: async () => {
      const res = await fetch("/api/admin/menu-items", { headers });
      if (!res.ok) throw new Error("Failed to fetch menu items");
      return res.json();
    },
  });

  useEffect(() => {
    if (isFirstLoad.current) {
      const allIds = [
        ...orders.map((o: any) => `order-${o.id}`),
        ...cateringRequests.map((r: any) => `catering-${r.id}`),
        ...mocktailRequests.map((r: any) => `mocktail-${r.id}`),
        ...eventRequests.map((r: any) => `event-${r.id}`),
      ];
      if (allIds.length > 0) {
        setSeenIds(new Set(allIds));
        localStorage.setItem("nk_admin_seen_ids", JSON.stringify(allIds));
        isFirstLoad.current = false;
      }
      prevCountsRef.current = {
        orders: orders.length,
        catering: cateringRequests.length,
        mocktails: mocktailRequests.length,
        events: eventRequests.length,
      };
      return;
    }

    const allCurrentIds = [
      ...orders.map((o: any) => `order-${o.id}`),
      ...cateringRequests.map((r: any) => `catering-${r.id}`),
      ...mocktailRequests.map((r: any) => `mocktail-${r.id}`),
      ...eventRequests.map((r: any) => `event-${r.id}`),
    ];

    const newItems = allCurrentIds.filter((id) => !seenIds.has(id));
    setNewCount(newItems.length);
  }, [orders, cateringRequests, mocktailRequests, eventRequests]);

  const markAllSeen = useCallback(() => {
    const allIds = [
      ...orders.map((o: any) => `order-${o.id}`),
      ...cateringRequests.map((r: any) => `catering-${r.id}`),
      ...mocktailRequests.map((r: any) => `mocktail-${r.id}`),
      ...eventRequests.map((r: any) => `event-${r.id}`),
    ];
    const updated = new Set(allIds);
    setSeenIds(updated);
    setNewCount(0);
    localStorage.setItem("nk_admin_seen_ids", JSON.stringify(allIds));
  }, [orders, cateringRequests, mocktailRequests, eventRequests]);

  const pendingOrders = orders.filter((o: any) => o.status === "pending").length;
  const pendingCatering = cateringRequests.filter((r: any) => r.status === "pending").length;
  const pendingMocktails = mocktailRequests.filter((r: any) => r.status === "pending").length;
  const pendingEvents = eventRequests.filter((r: any) => r.status === "pending").length;

  const totalRevenue = orders.reduce((sum: number, o: any) => sum + (o.subtotal || 0), 0);

  const stats = [
    { title: "Total Orders", value: orders.length, pending: pendingOrders, icon: ShoppingCart, color: "text-blue-500", bgColor: "bg-blue-500/10" },
    { title: "Catering Requests", value: cateringRequests.length, pending: pendingCatering, icon: ChefHat, color: "text-orange-500", bgColor: "bg-orange-500/10" },
    { title: "Mocktail Requests", value: mocktailRequests.length, pending: pendingMocktails, icon: Wine, color: "text-purple-500", bgColor: "bg-purple-500/10" },
    { title: "Event Bookings", value: eventRequests.length, pending: pendingEvents, icon: PartyPopper, color: "text-pink-500", bgColor: "bg-pink-500/10" },
  ];

  const activityFeed: ActivityItem[] = [
    ...orders.map((o: any) => ({
      id: `order-${o.id}`,
      type: "order" as const,
      title: o.customerName || "Food Order",
      subtitle: `$${(o.subtotal / 100).toFixed(2)} - ${o.phone || ""}`,
      status: o.status,
      time: o.createdAt,
      isNew: !seenIds.has(`order-${o.id}`),
    })),
    ...cateringRequests.map((r: any) => ({
      id: `catering-${r.id}`,
      type: "catering" as const,
      title: `${r.firstName} ${r.lastName}`,
      subtitle: `${r.eventName || "Catering"} - ${r.exactGuests || "?"} guests`,
      status: r.status,
      time: r.createdAt,
      isNew: !seenIds.has(`catering-${r.id}`),
    })),
    ...mocktailRequests.map((r: any) => ({
      id: `mocktail-${r.id}`,
      type: "mocktail" as const,
      title: r.fullName || r.name || "Mocktail Request",
      subtitle: r.eventType || r.phone || "Mocktail service",
      status: r.status,
      time: r.createdAt,
      isNew: !seenIds.has(`mocktail-${r.id}`),
    })),
    ...eventRequests.map((r: any) => ({
      id: `event-${r.id}`,
      type: "event" as const,
      title: r.fullName || "Event Booking",
      subtitle: `${r.eventType || "Event"} - ${r.guestCount || "?"} guests`,
      status: r.status,
      time: r.createdAt,
      isNew: !seenIds.has(`event-${r.id}`),
    })),
  ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 15);

  const typeConfig = {
    order: { label: "Order", icon: ShoppingCart, color: "bg-blue-500/20 text-blue-400" },
    catering: { label: "Catering", icon: ChefHat, color: "bg-orange-500/20 text-orange-400" },
    mocktail: { label: "Mocktail", icon: Wine, color: "bg-purple-500/20 text-purple-400" },
    event: { label: "Event", icon: PartyPopper, color: "bg-pink-500/20 text-pink-400" },
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-500/20 text-yellow-500";
      case "confirmed": return "bg-blue-500/20 text-blue-500";
      case "completed": return "bg-green-500/20 text-green-500";
      case "cancelled": return "bg-red-500/20 text-red-500";
      default: return "bg-gray-500/20 text-gray-500";
    }
  };

  const lastUpdated = Math.max(ordersUpdated || 0, cateringUpdated || 0, mocktailsUpdated || 0, eventsUpdated || 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary" data-testid="text-dashboard-title">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to Niel's Kitchen admin panel</p>
        </div>
        <div className="flex items-center gap-3">
          {newCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={markAllSeen}
              className="border-primary/30 text-primary animate-pulse"
              data-testid="button-mark-all-seen"
            >
              <BellRing className="h-4 w-4 mr-1.5" />
              {newCount} New
            </Button>
          )}
          {pushSupported && (
            <Button
              variant="outline"
              size="sm"
              onClick={handlePushToggle}
              disabled={pushLoading}
              className={pushSubscribed ? "border-green-500/30 text-green-500" : "border-muted-foreground/30 text-muted-foreground"}
              data-testid="button-push-toggle"
            >
              {pushSubscribed ? <Bell className="h-4 w-4 mr-1.5" /> : <BellOff className="h-4 w-4 mr-1.5" />}
              {pushSubscribed ? "Notifications On" : "Enable Notifications"}
            </Button>
          )}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <div className="relative">
              <Circle className="h-2 w-2 fill-green-500 text-green-500" />
            </div>
            <span>Live</span>
            {lastUpdated > 0 && (
              <span className="hidden sm:inline">
                · updated {timeAgo(new Date(lastUpdated).toISOString())}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} data-testid={`card-stat-${stat.title.toLowerCase().replace(/\s/g, "-")}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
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

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary" data-testid="text-total-revenue">
              ${(totalRevenue / 100).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">From {orders.length} orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Menu Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-menu-items-count">{menuItems.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Active items</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500" data-testid="text-total-pending">
              {pendingOrders + pendingCatering + pendingMocktails + pendingEvents}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Across all categories</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2" data-testid="text-live-activity-title">
                  {newCount > 0 ? (
                    <BellRing className="h-5 w-5 text-primary animate-bounce" />
                  ) : (
                    <Bell className="h-5 w-5 text-primary" />
                  )}
                  Live Activity Feed
                </CardTitle>
                <CardDescription>Real-time orders and bookings from customers</CardDescription>
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="h-3 w-3 text-muted-foreground animate-spin" style={{ animationDuration: "3s" }} />
                <span className="text-xs text-muted-foreground">Auto-refresh</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {activityFeed.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8" data-testid="text-no-activity">
                No activity yet. Orders and bookings will appear here in real time.
              </p>
            ) : (
              <div className="space-y-2">
                {activityFeed.map((item) => {
                  const config = typeConfig[item.type];
                  const ItemIcon = config.icon;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-500 ${
                        item.isNew
                          ? "bg-primary/5 border border-primary/20 shadow-[0_0_12px_hsl(45_90%_55%/0.08)]"
                          : "bg-muted/50"
                      }`}
                      data-testid={`activity-item-${item.id}`}
                    >
                      <div className={`p-2 rounded-lg shrink-0 ${config.color}`}>
                        <ItemIcon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm truncate">{item.title}</p>
                          {item.isNew && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/40 text-primary shrink-0">
                              NEW
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{item.subtitle}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColor(item.status)}`}>
                          {item.status}
                        </span>
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                          {item.time ? timeAgo(item.time) : ""}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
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
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 5).map((order: any) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    data-testid={`row-order-${order.id}`}
                  >
                    <div>
                      <p className="font-medium">{order.customerName}</p>
                      <p className="text-sm text-muted-foreground">{order.phone}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${(order.subtotal / 100).toFixed(2)}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${statusColor(order.status)}`}>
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
            {cateringRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No requests yet</p>
            ) : (
              <div className="space-y-3">
                {cateringRequests.slice(0, 5).map((request: any) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    data-testid={`row-catering-${request.id}`}
                  >
                    <div>
                      <p className="font-medium">{request.firstName} {request.lastName}</p>
                      <p className="text-sm text-muted-foreground">{request.eventName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">{request.exactGuests} guests</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${statusColor(request.status)}`}>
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

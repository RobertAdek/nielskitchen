import { ReactNode, useEffect, useState, useRef } from "react";
import { useLocation, Link } from "wouter";
import { useAdmin } from "@/lib/admin-context";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { AuthModal } from "@/components/auth-modal";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingCart,
  ChefHat,
  Wine,
  PartyPopper,
  Settings,
  Users,
  FileText,
  LogOut,
  User,
  Menu,
  Image,
  Bell,
  BellOff,
  Loader2,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import logoImage from "@assets/ChatGPT_Image_Jan_14,_2026,_12_17_50_PM_1768411696856.png";
import {
  subscribeToPush,
  unsubscribeFromPush,
  isPushSubscribed,
  isPushSupported,
} from "@/lib/push-notifications";

interface AdminLayoutProps {
  children: ReactNode;
}

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/menu", label: "Menu Items", icon: UtensilsCrossed },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/catering", label: "Catering Requests", icon: ChefHat },
  { href: "/admin/mocktails", label: "Mocktail Requests", icon: Wine },
  { href: "/admin/event-requests", label: "Event Requests", icon: PartyPopper },
  { href: "/admin/gallery", label: "Gallery", icon: Image },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/profile", label: "Profile", icon: User },
];

const superAdminItems = [
  { href: "/admin/admins", label: "Admin Users", icon: Users },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: FileText },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { admin, isLoading, logout } = useAdmin();
  const [location, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { toast } = useToast();

  const [pushSupported, setPushSupported] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);
  const autoPromptedRef = useRef(false);

  const handleSubscribe = async () => {
    setPushLoading(true);
    try {
      const ok = await subscribeToPush("admin");
      setPushSubscribed(ok);
      if (ok) {
        toast({ title: "Notifications enabled", description: "You'll receive alerts for new orders and bookings." });
      } else {
        toast({ title: "Could not enable notifications", description: "Please allow notification permission in your browser settings.", variant: "destructive" });
      }
    } finally {
      setPushLoading(false);
    }
  };

  const handlePushToggle = async () => {
    setPushLoading(true);
    try {
      if (pushSubscribed) {
        await unsubscribeFromPush();
        setPushSubscribed(false);
        toast({ title: "Notifications disabled" });
      } else {
        await handleSubscribe();
      }
    } finally {
      setPushLoading(false);
    }
  };

  useEffect(() => {
    if (!admin) return;
    isPushSupported().then(async (supported) => {
      setPushSupported(supported);
      if (!supported) return;
      const subscribed = await isPushSubscribed();
      setPushSubscribed(subscribed);
      if (!subscribed && !autoPromptedRef.current) {
        autoPromptedRef.current = true;
        toast({
          title: "Enable order notifications",
          description: "Turn on browser notifications to get alerted instantly when new orders or bookings arrive.",
          duration: 8000,
          action: (
            <ToastAction altText="Enable notifications" onClick={handleSubscribe}>
              Enable
            </ToastAction>
          ),
        });
      }
    });
  }, [admin]);

  useEffect(() => {
    if (!isLoading && !admin) {
      setShowAuthModal(true);
    }
  }, [admin, isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-6 p-4">
        <img
          src={logoImage}
          alt="Niels Kitchen Logo"
          className="w-24 h-24 object-contain"
        />
        <div className="text-center">
          <h1 className="text-2xl font-serif text-primary mb-2">Admin Access Required</h1>
          <p className="text-muted-foreground mb-6">Please login with your admin credentials to continue.</p>
          <Button
            onClick={() => setShowAuthModal(true)}
            className="bg-primary text-primary-foreground"
            data-testid="button-admin-login-prompt"
          >
            Login as Admin
          </Button>
        </div>
        <AuthModal
          open={showAuthModal}
          onOpenChange={(open) => {
            setShowAuthModal(open);
            if (!open && !admin) {
              setLocation("/");
            }
          }}
          initialMode="login"
        />
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const allNavItems =
    admin.role === "super_admin"
      ? [...navItems, ...superAdminItems]
      : navItems;

  const NotificationButton = () => (
    pushSupported ? (
      <Button
        variant="ghost"
        size="icon"
        onClick={handlePushToggle}
        disabled={pushLoading}
        title={pushSubscribed ? "Notifications on – click to disable" : "Enable order notifications"}
        className={pushSubscribed ? "text-primary" : "text-muted-foreground"}
        data-testid="button-push-toggle"
      >
        {pushLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : pushSubscribed ? (
          <Bell className="h-4 w-4" />
        ) : (
          <BellOff className="h-4 w-4" />
        )}
      </Button>
    ) : null
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <Link href="/">
          <div className="flex items-center gap-3 cursor-pointer">
            <img
              src={logoImage}
              alt="Niels Kitchen Logo"
              className="w-10 h-10 object-contain"
            />
            <div>
              <h2 className="font-serif text-primary font-semibold">Niel's Kitchen</h2>
              <p className="text-xs text-muted-foreground">Admin Dashboard</p>
            </div>
          </div>
        </Link>
      </div>

      <ScrollArea className="flex-1 py-4">
        <nav className="space-y-1 px-2">
          {allNavItems.map((item) => {
            const isActive =
              location === item.href ||
              (item.href !== "/admin" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className="w-full justify-start gap-3"
                  onClick={() => setSidebarOpen(false)}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      <Separator />

      <div className="p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{admin.name}</p>
            <p className="text-xs text-muted-foreground capitalize">
              {admin.role.replace("_", " ")}
            </p>
          </div>
        </div>
        {pushSupported && (
          <Button
            variant="outline"
            size="sm"
            className={`w-full justify-start gap-2 ${pushSubscribed ? "border-primary/40 text-primary" : "border-muted-foreground/30 text-muted-foreground"}`}
            onClick={handlePushToggle}
            disabled={pushLoading}
            data-testid="button-push-toggle-sidebar"
          >
            {pushLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : pushSubscribed ? (
              <Bell className="h-4 w-4" />
            ) : (
              <BellOff className="h-4 w-4" />
            )}
            {pushSubscribed ? "Notifications On" : "Enable Notifications"}
          </Button>
        )}
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={handleLogout}
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-background border-b border-border p-4 flex items-center justify-between">
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <SidebarContent />
          </SheetContent>
        </Sheet>
        <div className="flex items-center gap-2">
          <img
            src={logoImage}
            alt="Niels Kitchen Logo"
            className="w-8 h-8 object-contain"
          />
          <span className="text-sm font-medium">Admin</span>
        </div>
        <NotificationButton />
      </div>

      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:flex lg:w-64 lg:flex-col border-r border-border bg-card">
        <SidebarContent />
      </aside>

      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}

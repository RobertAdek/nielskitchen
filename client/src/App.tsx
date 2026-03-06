import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/lib/cart-context";
import { AdminProvider } from "@/lib/admin-context";
import { CustomerProvider } from "@/lib/customer-context";
import { Navigation } from "@/components/navigation";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { PWAPromptBanner } from "@/components/pwa-prompt-banner";
import Home from "@/pages/home";
import Catering from "@/pages/catering";
import Mocktails from "@/pages/mocktails";
import Terms from "@/pages/terms";
import Privacy from "@/pages/privacy";
import About from "@/pages/about";
import FAQ from "@/pages/faq";
import Gallery from "@/pages/gallery";
import EventPlanning from "@/pages/event-planning";
import Account from "@/pages/account";
import NotFound from "@/pages/not-found";

import AdminLayout from "@/pages/admin/layout";
import AdminDashboard from "@/pages/admin/index";
import AdminMenu from "@/pages/admin/menu";
import AdminOrders from "@/pages/admin/orders";
import AdminCatering from "@/pages/admin/catering";
import AdminMocktailRequests from "@/pages/admin/mocktail-requests";
import AdminSettings from "@/pages/admin/settings";
import AdminProfile from "@/pages/admin/profile";
import AdminUsers from "@/pages/admin/admins";
import AuditLogs from "@/pages/admin/audit-logs";
import AdminEventRequests from "@/pages/admin/event-requests";
import AdminGallery from "@/pages/admin/gallery";

function PublicRouter() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/catering" component={Catering} />
      <Route path="/mocktails" component={Mocktails} />
      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/about" component={About} />
      <Route path="/faq" component={FAQ} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/event-planning" component={EventPlanning} />
      <Route path="/account" component={Account} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AdminRouter() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/menu" component={AdminMenu} />
        <Route path="/admin/orders" component={AdminOrders} />
        <Route path="/admin/catering" component={AdminCatering} />
        <Route path="/admin/mocktails" component={AdminMocktailRequests} />
        <Route path="/admin/settings" component={AdminSettings} />
        <Route path="/admin/profile" component={AdminProfile} />
        <Route path="/admin/admins" component={AdminUsers} />
        <Route path="/admin/audit-logs" component={AuditLogs} />
        <Route path="/admin/event-requests" component={AdminEventRequests} />
        <Route path="/admin/gallery" component={AdminGallery} />
        <Route component={NotFound} />
      </Switch>
    </AdminLayout>
  );
}

function App() {
  const [location] = useLocation();
  const isAdminRoute = location.startsWith("/admin");

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CustomerProvider>
          <AdminProvider>
            <CartProvider>
              {isAdminRoute ? (
                <AdminRouter />
              ) : (
                <div className="min-h-screen flex flex-col bg-background">
                  <Navigation />
                  <main className="flex-1">
                    <PublicRouter />
                  </main>
                  <Footer />
                  <CartDrawer />
                  <PWAPromptBanner />
                </div>
              )}
              <Toaster />
            </CartProvider>
          </AdminProvider>
        </CustomerProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

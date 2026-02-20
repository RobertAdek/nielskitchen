import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, ShoppingCart, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/cart-context";
import { useCustomer } from "@/lib/customer-context";
import { AuthModal } from "@/components/auth-modal";
import logoImage from "@assets/ChatGPT_Image_Jan_14,_2026,_12_17_50_PM_1768411696856.png";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/catering", label: "Catering" },
  { href: "/mocktails", label: "Mocktails" },
  { href: "/event-planning", label: "Event Planning" },
  { href: "/gallery", label: "Gallery" },
];

export function Navigation() {
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { itemCount, setCartOpen } = useCart();
  const { customer, isLoggedIn, logout } = useCustomer();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register">("login");

  const openLogin = () => {
    setAuthModalMode("login");
    setAuthModalOpen(true);
  };

  const openRegister = () => {
    setAuthModalMode("register");
    setAuthModalOpen(true);
  };

  const handleLogout = () => {
    logout();
    if (location === "/account") {
      setLocation("/");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-[hsl(45_30%_15%/0.3)] bg-black/95 backdrop-blur-md supports-[backdrop-filter]:bg-black/85">
        <nav className="container mx-auto flex h-16 md:h-20 items-center justify-between gap-3 md:gap-4 px-3 md:px-6">
          <Link href="/" className="flex items-center" data-testid="link-home-logo">
            <img 
              src={logoImage} 
              alt="Niels Kitchen Logo" 
              className="w-[52px] h-[52px] md:w-[77px] md:h-[77px] object-contain"
              data-testid="logo-image"
            />
          </Link>

          <div className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium tracking-wide transition-colors duration-300 ${
                  location === link.href
                    ? "text-gold"
                    : "text-[hsl(40_10%_55%)] hover:text-cream"
                }`}
                data-testid={`link-nav-${link.label.toLowerCase()}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <>
                <Link href="/account">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="hidden md:flex text-cream hover:text-gold hover:bg-[hsl(45_50%_20%/0.2)] gap-2"
                    data-testid="button-my-account"
                  >
                    <User className="h-4 w-4" />
                    My Account
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden md:flex text-cream hover:text-gold hover:bg-[hsl(45_50%_20%/0.2)] gap-2"
                  onClick={handleLogout}
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden md:flex text-cream hover:text-gold hover:bg-[hsl(45_50%_20%/0.2)]"
                  onClick={openLogin}
                  data-testid="button-login"
                >
                  Login
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden md:flex border-gold text-gold hover:bg-gold hover:text-black"
                  onClick={openRegister}
                  data-testid="button-create-account"
                >
                  Create Account
                </Button>
              </>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="relative text-gold hover:text-[hsl(45_90%_70%)] hover:bg-[hsl(45_50%_20%/0.2)]"
              onClick={() => setCartOpen(true)}
              data-testid="button-cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <Badge
                  className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-[hsl(45_90%_55%)] text-black font-bold border-0"
                  data-testid="badge-cart-count"
                >
                  {itemCount}
                </Badge>
              )}
            </Button>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" className="text-cream" data-testid="button-mobile-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] bg-black border-l border-[hsl(45_30%_15%/0.3)] p-0">
                <div className="flex flex-col h-full">
                  <div className="flex items-center gap-3 p-5 border-b border-[hsl(45_30%_15%/0.3)]">
                    <img 
                      src={logoImage} 
                      alt="Niels Kitchen Logo" 
                      className="w-12 h-12 object-contain"
                    />
                    <span className="font-serif text-lg font-bold text-gradient-gold">Nielskitchen</span>
                  </div>
                  <nav className="flex flex-col py-4">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`px-5 py-3.5 text-base font-medium transition-colors duration-300 ${
                          location === link.href
                            ? "text-gold bg-[hsl(45_50%_20%/0.15)] border-r-2 border-[hsl(45_90%_55%)]"
                            : "text-[hsl(40_10%_55%)] hover:text-cream hover:bg-[hsl(0_0%_8%)]"
                        }`}
                        data-testid={`link-mobile-nav-${link.label.toLowerCase()}`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </nav>
                  
                  <div className="mt-auto border-t border-[hsl(45_30%_15%/0.3)] p-5 flex flex-col gap-3">
                    {isLoggedIn ? (
                      <>
                        <Link href="/account" onClick={() => setMobileMenuOpen(false)}>
                          <Button
                            variant="outline"
                            className="w-full border-gold text-gold gap-2"
                            data-testid="button-mobile-account"
                          >
                            <User className="h-4 w-4" />
                            My Account
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          className="w-full text-cream gap-2"
                          onClick={() => {
                            handleLogout();
                            setMobileMenuOpen(false);
                          }}
                          data-testid="button-mobile-logout"
                        >
                          <LogOut className="h-4 w-4" />
                          Logout
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="outline"
                          className="w-full border-gold text-gold"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            openLogin();
                          }}
                          data-testid="button-mobile-login"
                        >
                          Login
                        </Button>
                        <Button
                          className="w-full bg-gold text-black"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            openRegister();
                          }}
                          data-testid="button-mobile-register"
                        >
                          Create Account
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </nav>
      </header>

      <AuthModal 
        open={authModalOpen} 
        onOpenChange={setAuthModalOpen}
        initialMode={authModalMode}
      />
    </>
  );
}

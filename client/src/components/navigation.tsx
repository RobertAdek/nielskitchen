import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/cart-context";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/catering", label: "Catering" },
  { href: "/mocktails", label: "Mocktails" },
];

export function Navigation() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { itemCount, setCartOpen } = useCart();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[hsl(35_20%_18%)] bg-[hsl(30_10%_7%/0.95)] backdrop-blur-md supports-[backdrop-filter]:bg-[hsl(30_10%_7%/0.85)]">
      <nav className="container mx-auto flex h-16 items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-3" data-testid="link-home-logo">
          <div className="w-10 h-10 rounded-md bg-[hsl(35_20%_15%)] border border-[hsl(42_40%_30%/0.3)] flex items-center justify-center" data-testid="logo-placeholder">
            <span className="text-[hsl(42_70%_55%)] font-serif font-bold text-lg">N</span>
          </div>
          <span className="font-serif text-xl font-bold text-gradient-gold">Nielskitchen</span>
        </Link>

        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium tracking-wide transition-colors duration-300 ${
                location === link.href
                  ? "text-[hsl(42_70%_60%)]"
                  : "text-[hsl(35_12%_55%)] hover:text-[hsl(40_30%_80%)]"
              }`}
              data-testid={`link-nav-${link.label.toLowerCase()}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="relative text-[hsl(42_60%_55%)] hover:text-[hsl(42_80%_65%)] hover:bg-[hsl(35_20%_15%)]"
            onClick={() => setCartOpen(true)}
            data-testid="button-cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <Badge
                className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-[hsl(42_80%_50%)] text-[hsl(30_15%_10%)] font-bold border-0"
                data-testid="badge-cart-count"
              >
                {itemCount}
              </Badge>
            )}
          </Button>

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="text-[hsl(40_20%_70%)]" data-testid="button-mobile-menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] bg-[hsl(28_10%_8%)] border-l border-[hsl(35_15%_18%)]">
              <div className="flex flex-col gap-8 mt-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-[hsl(35_20%_15%)] border border-[hsl(42_40%_30%/0.3)] flex items-center justify-center">
                    <span className="text-[hsl(42_70%_55%)] font-serif font-bold text-lg">N</span>
                  </div>
                  <span className="font-serif text-xl font-bold text-gradient-gold">Nielskitchen</span>
                </div>
                <nav className="flex flex-col gap-5">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-lg font-medium transition-colors duration-300 ${
                        location === link.href
                          ? "text-[hsl(42_70%_60%)]"
                          : "text-[hsl(35_12%_55%)] hover:text-[hsl(40_30%_80%)]"
                      }`}
                      data-testid={`link-mobile-nav-${link.label.toLowerCase()}`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}

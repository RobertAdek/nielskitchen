import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/cart-context";
import logoImage from "@assets/ChatGPT_Image_Jan_14,_2026,_12_21_06_PM_1768411304066.png";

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
    <header className="sticky top-0 z-50 w-full border-b border-[hsl(45_30%_15%/0.3)] bg-black/95 backdrop-blur-md supports-[backdrop-filter]:bg-black/85">
      <nav className="container mx-auto flex h-16 items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-3" data-testid="link-home-logo">
          <img 
            src={logoImage} 
            alt="Niels Kitchen Logo" 
            className="w-12 h-12 object-contain"
            data-testid="logo-image"
          />
          <span className="font-serif text-xl font-bold text-gradient-gold hidden sm:inline">Nielskitchen</span>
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
            <SheetContent side="right" className="w-[280px] bg-black border-l border-[hsl(45_30%_15%/0.3)]">
              <div className="flex flex-col gap-8 mt-8">
                <div className="flex items-center gap-3">
                  <img 
                    src={logoImage} 
                    alt="Niels Kitchen Logo" 
                    className="w-12 h-12 object-contain"
                  />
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
                          ? "text-gold"
                          : "text-[hsl(40_10%_55%)] hover:text-cream"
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

import { Link } from "wouter";
import { Phone, Mail, MapPin, Facebook, Instagram, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-primary/20 bg-card/50">
      <div className="container px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <span className="font-serif text-2xl font-bold text-primary">
                Nielskitchen
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Premium Nigerian catering and food trays made with love. Experience
              authentic flavors crafted for your special moments.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="font-serif text-lg font-semibold text-foreground">
              Quick Links
            </h4>
            <nav className="flex flex-col gap-2">
              <Link
                href="/"
                className="text-muted-foreground hover:text-primary transition-colors text-sm"
                data-testid="link-footer-home"
              >
                Home
              </Link>
              <Link
                href="/catering"
                className="text-muted-foreground hover:text-primary transition-colors text-sm"
                data-testid="link-footer-catering"
              >
                Catering
              </Link>
              <Link
                href="/mocktails"
                className="text-muted-foreground hover:text-primary transition-colors text-sm"
                data-testid="link-footer-mocktails"
              >
                Mocktails
              </Link>
            </nav>
          </div>

          <div className="space-y-4">
            <h4 className="font-serif text-lg font-semibold text-foreground">
              Contact Us
            </h4>
            <div className="space-y-3">
              <a
                href="tel:+15551234567"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors text-sm"
                data-testid="link-phone"
              >
                <Phone className="h-4 w-4 text-primary" />
                (555) 123-4567
              </a>
              <a
                href="mailto:info@nielskitchen.com"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors text-sm"
                data-testid="link-email"
              >
                <Mail className="h-4 w-4 text-primary" />
                info@nielskitchen.com
              </a>
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <MapPin className="h-4 w-4 text-primary" />
                Houston, TX
              </div>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Facebook"
                data-testid="link-facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Instagram"
                data-testid="link-instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Twitter"
                data-testid="link-twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-primary/10 text-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} Nielskitchen. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

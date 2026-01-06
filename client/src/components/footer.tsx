import { Link } from "wouter";
import { Phone, Mail, MapPin, Facebook, Instagram, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[hsl(35_15%_16%)] bg-[hsl(28_10%_7%)]">
      <div className="container px-4 md:px-6 py-14 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16">
          <div className="space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-[hsl(35_20%_15%)] border border-[hsl(42_40%_30%/0.3)] flex items-center justify-center">
                <span className="text-[hsl(42_70%_55%)] font-serif font-bold text-lg">N</span>
              </div>
              <span className="font-serif text-2xl font-bold text-gradient-gold">
                Nielskitchen
              </span>
            </Link>
            <p className="text-[hsl(35_10%_50%)] text-sm leading-relaxed">
              Bespoke private dining & event catering crafted to delight. 
              Where every dish tells a story and every event becomes unforgettable.
            </p>
          </div>

          <div className="space-y-5">
            <h4 className="font-serif text-lg font-semibold text-[hsl(40_20%_85%)]">
              Quick Links
            </h4>
            <nav className="flex flex-col gap-3">
              <Link
                href="/"
                className="text-[hsl(35_10%_50%)] hover:text-[hsl(42_60%_60%)] transition-colors text-sm"
                data-testid="link-footer-home"
              >
                Home
              </Link>
              <Link
                href="/catering"
                className="text-[hsl(35_10%_50%)] hover:text-[hsl(42_60%_60%)] transition-colors text-sm"
                data-testid="link-footer-catering"
              >
                Catering
              </Link>
              <Link
                href="/mocktails"
                className="text-[hsl(35_10%_50%)] hover:text-[hsl(42_60%_60%)] transition-colors text-sm"
                data-testid="link-footer-mocktails"
              >
                Mocktails
              </Link>
            </nav>
          </div>

          <div className="space-y-5">
            <h4 className="font-serif text-lg font-semibold text-[hsl(40_20%_85%)]">
              Contact Us
            </h4>
            <div className="space-y-4">
              <a
                href="tel:+1234567890"
                className="flex items-center gap-3 text-[hsl(35_10%_50%)] hover:text-[hsl(42_60%_60%)] transition-colors text-sm"
                data-testid="link-phone"
              >
                <Phone className="h-4 w-4 text-[hsl(42_55%_50%)]" />
                <span>(123) 456-7890</span>
              </a>
              <a
                href="mailto:hello@nielskitchen.com"
                className="flex items-center gap-3 text-[hsl(35_10%_50%)] hover:text-[hsl(42_60%_60%)] transition-colors text-sm"
                data-testid="link-email"
              >
                <Mail className="h-4 w-4 text-[hsl(42_55%_50%)]" />
                <span>hello@nielskitchen.com</span>
              </a>
              <div className="flex items-start gap-3 text-[hsl(35_10%_50%)] text-sm">
                <MapPin className="h-4 w-4 mt-0.5 text-[hsl(42_55%_50%)]" />
                <span>Serving events worldwide</span>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-3">
              <a
                href="#"
                className="text-[hsl(35_12%_40%)] hover:text-[hsl(42_60%_60%)] transition-colors"
                data-testid="link-facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-[hsl(35_12%_40%)] hover:text-[hsl(42_60%_60%)] transition-colors"
                data-testid="link-instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-[hsl(35_12%_40%)] hover:text-[hsl(42_60%_60%)] transition-colors"
                data-testid="link-twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[hsl(35_12%_14%)] mt-12 pt-8 text-center">
          <p className="text-[hsl(35_8%_40%)] text-sm">
            &copy; {new Date().getFullYear()} Nielskitchen. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

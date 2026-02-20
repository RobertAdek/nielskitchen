import { Link } from "wouter";
import { Phone, Mail, MapPin } from "lucide-react";
import { SiInstagram, SiTiktok, SiSnapchat, SiWhatsapp } from "react-icons/si";
import logoImage from "@assets/ChatGPT_Image_Jan_14,_2026,_12_17_50_PM_1768411696856.png";

export function Footer() {
  return (
    <footer className="border-t border-[hsl(45_30%_15%/0.3)] bg-black">
      <div className="container mx-auto px-4 md:px-6 py-10 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-16">
          <div className="space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <img 
                src={logoImage} 
                alt="Niels Kitchen Logo" 
                className="w-14 h-14 object-contain"
              />
              <span className="font-serif text-2xl font-bold text-gradient-gold">
                Nielskitchen
              </span>
            </Link>
            <p className="text-[hsl(40_10%_45%)] text-sm leading-relaxed">
              Bespoke private dining & event catering crafted to delight. 
              Where every dish tells a story and every event becomes unforgettable.
            </p>
          </div>

          <div className="space-y-5">
            <h4 className="font-serif text-lg font-semibold text-cream">
              Quick Links
            </h4>
            <nav className="flex flex-col gap-3">
              <Link
                href="/"
                className="text-[hsl(40_10%_45%)] hover:text-gold transition-colors text-sm"
                data-testid="link-footer-home"
              >
                Home
              </Link>
              <Link
                href="/catering"
                className="text-[hsl(40_10%_45%)] hover:text-gold transition-colors text-sm"
                data-testid="link-footer-catering"
              >
                Catering
              </Link>
              <Link
                href="/mocktails"
                className="text-[hsl(40_10%_45%)] hover:text-gold transition-colors text-sm"
                data-testid="link-footer-mocktails"
              >
                Mocktails
              </Link>
              <Link
                href="/event-planning"
                className="text-[hsl(40_10%_45%)] hover:text-gold transition-colors text-sm"
                data-testid="link-footer-event-planning"
              >
                Event Planning
              </Link>
              <Link
                href="/gallery"
                className="text-[hsl(40_10%_45%)] hover:text-gold transition-colors text-sm"
                data-testid="link-footer-gallery"
              >
                Gallery
              </Link>
              <Link
                href="/about"
                className="text-[hsl(40_10%_45%)] hover:text-gold transition-colors text-sm"
                data-testid="link-footer-about"
              >
                About Us
              </Link>
              <Link
                href="/faq"
                className="text-[hsl(40_10%_45%)] hover:text-gold transition-colors text-sm"
                data-testid="link-footer-faq"
              >
                FAQ
              </Link>
              <Link
                href="/terms"
                className="text-[hsl(40_10%_45%)] hover:text-gold transition-colors text-sm"
                data-testid="link-footer-terms"
              >
                Terms of Service
              </Link>
              <Link
                href="/privacy"
                className="text-[hsl(40_10%_45%)] hover:text-gold transition-colors text-sm"
                data-testid="link-footer-privacy"
              >
                Privacy Policy
              </Link>
            </nav>
          </div>

          <div className="space-y-5">
            <h4 className="font-serif text-lg font-semibold text-cream">
              Contact Us
            </h4>
            <div className="space-y-4">
              <a
                href="https://wa.me/13177601549"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(145_70%_35%)] hover:bg-[hsl(145_70%_40%)] text-white rounded-md transition-colors text-sm font-medium"
                data-testid="link-whatsapp"
              >
                <SiWhatsapp className="h-4 w-4" />
                <span>Contact via WhatsApp</span>
              </a>
              <a
                href="mailto:nielskitchenllc@gmail.com"
                className="flex items-center gap-3 text-[hsl(40_10%_45%)] hover:text-gold transition-colors text-sm"
                data-testid="link-email"
              >
                <Mail className="h-4 w-4 text-gold" />
                <span>nielskitchenllc@gmail.com</span>
              </a>
              <div className="flex items-start gap-3 text-[hsl(40_10%_45%)] text-sm">
                <MapPin className="h-4 w-4 mt-0.5 text-gold" />
                <span>Serving events worldwide</span>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-3">
              <a
                href="https://www.instagram.com/nielskitchen/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[hsl(40_10%_35%)] hover:text-gold transition-colors"
                data-testid="link-instagram"
              >
                <SiInstagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-[hsl(40_10%_35%)] hover:text-gold transition-colors"
                data-testid="link-tiktok"
              >
                <SiTiktok className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-[hsl(40_10%_35%)] hover:text-gold transition-colors"
                data-testid="link-snapchat"
              >
                <SiSnapchat className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[hsl(45_20%_12%/0.3)] mt-12 pt-8 text-center">
          <p className="text-[hsl(40_10%_35%)] text-sm">
            &copy; {new Date().getFullYear()} Nielskitchen. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

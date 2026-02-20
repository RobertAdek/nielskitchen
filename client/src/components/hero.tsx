import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, UtensilsCrossed, ChefHat, GlassWater, PartyPopper, Image, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

import logoImage from "@assets/ChatGPT_Image_Jan_14,_2026,_12_17_50_PM_1768411696856.png";
import cateringImg from "@assets/stock_images/elegant_catering_foo_9d04d48f.jpg";
import privateDiningImg from "@assets/stock_images/private_dining_elega_68333dac.jpg";
import foodTraysImg from "@assets/stock_images/food_platter_appetiz_841579e2.jpg";
import eventPlanningImg from "@assets/stock_images/elegant_event_setup__291e4f92.jpg";
import mocktailsImg from "@assets/stock_images/colorful_mocktails_c_afeade27.jpg";
import customMenusImg from "@assets/stock_images/chef_preparing_gourm_ba652b31.jpg";

const quickLinks = [
  { label: "Food Menu", icon: UtensilsCrossed, action: "scroll-menu" },
  { label: "Catering", icon: ChefHat, href: "/catering" },
  { label: "Mocktails", icon: GlassWater, href: "/mocktails" },
  { label: "Event Planning", icon: PartyPopper, href: "/event-planning" },
  { label: "Gallery", icon: Image, href: "/gallery" },
  { label: "About Us", icon: BookOpen, href: "/about" },
];

const services = [
  { title: "Catering", description: "Full-service catering for events of all sizes", image: cateringImg, href: "/catering" },
  { title: "Private Dining", description: "Intimate culinary experiences at your venue", image: privateDiningImg, href: "/catering" },
  { title: "Food Trays", description: "Delicious prepared trays for any gathering", image: foodTraysImg, href: "/catering" },
  { title: "Event Planning", description: "Sweet & savory stations for your events", image: eventPlanningImg, href: "/event-planning" },
  { title: "Mocktails & Drinks", description: "Signature non-alcoholic beverages", image: mocktailsImg, href: "/mocktails" },
  { title: "Custom Menus", description: "Personalized menus tailored to your taste", image: customMenusImg, href: "/catering" },
];

export function Hero() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");

  const scrollToMenu = () => {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleNewsletterSignup = () => {
    if (!email) {
      toast({
        title: "Please enter your email",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Thanks for signing up!",
      description: "You'll receive updates and special promotions.",
    });
    setEmail("");
  };

  return (
    <>
      <section className="relative min-h-[65vh] sm:min-h-[75vh] md:min-h-[85vh] flex items-center justify-center overflow-hidden bg-black">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(218,180,90,0.12),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_100%,rgba(218,180,90,0.08),transparent)]" />
        
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[hsl(45_90%_55%/0.6)] to-transparent" />
        
        <div className="container mx-auto relative z-10 px-4 md:px-6 text-center">
          <div className="max-w-4xl mx-auto space-y-6 md:space-y-8 fade-in">
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-serif font-bold leading-tight tracking-tight">
              <span className="text-cream">Creating exceptional</span>
              <br />
              <span className="text-gradient-gold">culinary experiences</span>
              <br />
              <span className="text-cream">one bite at a time.</span>
            </h1>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-4 sm:pt-8">
              <Button
                size="lg"
                className="w-full sm:w-auto sm:min-w-[200px] text-base bg-gradient-to-r from-[hsl(45_90%_55%)] to-[hsl(42_85%_50%)] text-black font-semibold shadow-lg transition-all duration-300"
                onClick={scrollToMenu}
                data-testid="button-order-food"
              >
                View Menu
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Link href="/catering" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto sm:min-w-[200px] text-base border-[hsl(45_90%_55%/0.5)] text-[hsl(45_90%_60%)] bg-transparent"
                  data-testid="button-request-catering"
                >
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent" />
      </section>

      <section className="py-6 md:py-8 bg-black border-b border-[hsl(45_30%_15%/0.2)]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory md:flex-wrap md:justify-center md:gap-3">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              if (link.action === "scroll-menu") {
                return (
                  <button
                    key={link.label}
                    onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-[hsl(0_0%_8%)] border border-[hsl(45_30%_20%/0.4)] text-cream text-sm font-medium whitespace-nowrap snap-start transition-colors duration-200 hover:border-[hsl(45_90%_55%/0.5)] hover:text-gold shrink-0"
                    data-testid={`quicklink-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Icon className="h-4 w-4 text-gold" />
                    {link.label}
                  </button>
                );
              }
              return (
                <Link
                  key={link.label}
                  href={link.href!}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-[hsl(0_0%_8%)] border border-[hsl(45_30%_20%/0.4)] text-cream text-sm font-medium whitespace-nowrap snap-start transition-colors duration-200 hover:border-[hsl(45_90%_55%/0.5)] hover:text-gold shrink-0"
                  data-testid={`quicklink-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon className="h-4 w-4 text-gold" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-28 bg-black">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-center">
            <div className="space-y-5 md:space-y-6 fade-in">
              <p className="text-gold text-sm font-medium tracking-widest uppercase">Behind The Brand</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-cream">
                The Nielskitchen Story
              </h2>
              <div className="space-y-4 text-[hsl(40_15%_60%)] leading-relaxed">
                <p>
                  Nielskitchen truly encompasses all things culinary from catering and private dining, 
                  to everything in between. We fused our love of cooking, passion for excellence, 
                  and belief in bringing people together through exceptional food.
                </p>
                <p>
                  As your culinary partner, we believe food plays an essential role in family, 
                  community, and celebration. Our mission is simple - to create exceptional 
                  culinary experiences one bite at a time.
                </p>
                <p className="text-cream font-medium italic">
                  Nielskitchen is far more than a catering company; we are an unforgettable experience.
                </p>
              </div>
              <Link href="/catering">
                <Button
                  variant="outline"
                  className="border-[hsl(45_90%_55%/0.4)] text-gold hover:bg-[hsl(45_90%_55%/0.1)] mt-4"
                  data-testid="button-contact-story"
                >
                  Contact Us
                </Button>
              </Link>
            </div>
            
            <div className="relative fade-in">
              <div className="aspect-[4/5] rounded-md bg-[hsl(0_0%_8%)] border border-[hsl(45_50%_30%/0.3)] flex items-center justify-center overflow-hidden">
                <img 
                  src={logoImage} 
                  alt="Nielskitchen Logo" 
                  className="w-3/4 h-auto object-contain"
                  data-testid="hero-logo-image"
                />
              </div>
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-gradient-to-br from-[hsl(45_90%_55%/0.15)] to-transparent rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-28 bg-[hsl(0_0%_3%)]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-10 md:mb-16 fade-in">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-cream mb-4">
              Services
            </h2>
            <p className="text-[hsl(40_10%_50%)] max-w-2xl mx-auto text-lg">
              We offer a wide array of services, perfect for any occasion. Whether you're interested 
              in catering, private dining, or more, we're here to deliver!
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {services.map((service, index) => (
              <div 
                key={index}
                className="group relative overflow-hidden rounded-md bg-[hsl(0_0%_6%)] border border-[hsl(45_30%_20%/0.3)] transition-all duration-400 fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
                data-testid={`card-service-${index}`}
              >
                <div className="aspect-[3/4] sm:aspect-[4/5] flex flex-col">
                  <div className="flex-1 relative overflow-hidden">
                    <img 
                      src={service.image} 
                      alt={service.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                  </div>
                  <div className="p-3 sm:p-6 text-center bg-[hsl(0_0%_6%)]">
                    <h3 className="font-serif text-base sm:text-xl font-semibold text-cream mb-1 sm:mb-2 group-hover:text-gold transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-[hsl(40_10%_45%)] text-xs sm:text-sm mb-2 sm:mb-4 line-clamp-2">{service.description}</p>
                    <Link href={service.href}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-[hsl(45_90%_55%/0.3)] text-gold text-xs sm:text-sm"
                      >
                        Learn More
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-28 bg-black">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center fade-in">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-cream mb-8 md:mb-12">
              What Our Clients Say
            </h2>
            <div className="relative">
              <div className="text-4xl md:text-6xl text-gold/30 font-serif absolute -top-4 md:-top-8 left-0">"</div>
              <blockquote className="text-lg md:text-2xl text-[hsl(42_25%_75%)] italic leading-relaxed px-6 md:px-8">
                Nielskitchen is fantastic! The food was absolutely incredible and the service was impeccable. 
                Every dish was prepared with such care and attention to detail. I highly recommend them 
                for any event!
              </blockquote>
              <div className="text-4xl md:text-6xl text-gold/30 font-serif absolute -bottom-4 md:-bottom-8 right-0">"</div>
            </div>
            <p className="mt-6 md:mt-8 text-gold font-medium">— Happy Customer</p>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-[hsl(0_0%_3%)]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-2xl mx-auto text-center fade-in">
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-cream mb-4">
              Stay Updated
            </h2>
            <p className="text-[hsl(40_10%_50%)] mb-8">
              Join our list and be the first to get access to updates, special promotions, & more!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-4 py-3 rounded-md bg-[hsl(0_0%_8%)] border border-[hsl(45_30%_20%/0.3)] text-cream placeholder:text-[hsl(40_10%_35%)] focus:outline-none focus:border-[hsl(45_90%_55%/0.5)] flex-1 max-w-sm"
                data-testid="input-newsletter-email"
              />
              <Button
                onClick={handleNewsletterSignup}
                className="bg-gradient-to-r from-[hsl(45_90%_55%)] to-[hsl(42_85%_50%)] text-black font-semibold px-8"
                data-testid="button-newsletter-signup"
              >
                Sign Up
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

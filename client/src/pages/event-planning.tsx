import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, Sparkles, Users, Calendar, DollarSign, Zap, PartyPopper } from "lucide-react";
import eventHeroImg from "@assets/stock_images/elegant_event_setup__291e4f92.jpg";

const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSejgGMziLksNPevhTTFNVKyaVS6tGapXLsg3MCO3wHpLb5kkA/viewform";

const services = [
  { name: "Mini Pancakes", icon: Sparkles },
  { name: "Waffle Pops", icon: Sparkles },
  { name: "Crepes", icon: Sparkles },
  { name: "Churros", icon: Sparkles },
  { name: "Ice Cream Sundaes", icon: Sparkles },
  { name: "Banana Splits", icon: Sparkles },
  { name: "Cotton Candy", icon: PartyPopper },
  { name: "Fun Popcorn", icon: PartyPopper },
  { name: "Fruit Bar", icon: Sparkles },
  { name: "Nachos", icon: Sparkles },
  { name: "Hot Dogs", icon: Sparkles },
  { name: "Chicken Bites w/ Fries", icon: Sparkles },
];

const highlights = [
  { icon: Users, title: "Any Event Size", description: "From intimate gatherings to grand celebrations" },
  { icon: Calendar, title: "72-Hour Quotes", description: "Quick turnaround on custom event quotes" },
  { icon: DollarSign, title: "$500 Minimum", description: "Premium event service starting at $500" },
  { icon: Zap, title: "On-Site Setup", description: "Full setup with dedicated equipment and staff" },
];

export default function EventPlanning() {
  return (
    <div className="min-h-screen">
      <section className="relative min-h-[50vh] md:min-h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={eventHeroImg}
            alt="Elegant event setup"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black" />
        </div>
        <div className="container mx-auto relative z-10 px-4 md:px-6 text-center py-20">
          <p className="text-gold text-sm font-medium tracking-widest uppercase mb-4" data-testid="text-event-subtitle">
            Powered by Kairos Luxe Eventz
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-cream mb-4" data-testid="text-event-title">
            Event Planning & <span className="text-gradient-gold">Sweet Catering</span>
          </h1>
          <p className="text-[hsl(40_15%_60%)] text-lg max-w-2xl mx-auto mb-8">
            Elevate your events with our exclusive dessert and specialty food stations.
            From mini pancakes to cotton candy, we bring the sweetness to your celebration.
          </p>
          <a href={GOOGLE_FORM_URL} target="_blank" rel="noopener noreferrer">
            <Button
              size="lg"
              className="bg-gradient-to-r from-[hsl(45_90%_55%)] to-[hsl(42_85%_50%)] text-black font-semibold shadow-lg"
              data-testid="button-book-event"
            >
              Book Your Event
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </a>
        </div>
      </section>

      <section className="py-14 md:py-24 bg-black">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {highlights.map((item, index) => (
              <Card key={index} className="bg-[hsl(0_0%_7%)] border-[hsl(45_30%_20%/0.3)]" data-testid={`card-highlight-${index}`}>
                <CardContent className="p-5 md:p-6 text-center">
                  <item.icon className="h-8 w-8 text-gold mx-auto mb-3" />
                  <h3 className="font-serif text-sm md:text-base font-semibold text-cream mb-1">{item.title}</h3>
                  <p className="text-[hsl(40_10%_45%)] text-xs md:text-sm">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-24 bg-[hsl(0_0%_3%)]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-10 md:mb-16">
            <p className="text-gold text-sm font-medium tracking-widest uppercase mb-3">What We Offer</p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-cream mb-4">
              Sweet & Savory Stations
            </h2>
            <p className="text-[hsl(40_10%_50%)] max-w-xl mx-auto">
              Choose from our curated selection of dessert and food stations to create the perfect event experience.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {services.map((service, index) => (
              <Card key={index} className="bg-[hsl(0_0%_7%)] border-[hsl(45_30%_20%/0.3)]" data-testid={`card-event-service-${index}`}>
                <CardContent className="p-4 md:p-5 text-center">
                  <service.icon className="h-6 w-6 text-gold mx-auto mb-2" />
                  <p className="font-medium text-cream text-sm md:text-base">{service.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 md:py-24 bg-black">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-cream mb-4">
              How It Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
              <div className="space-y-3" data-testid="step-1">
                <div className="w-12 h-12 rounded-full bg-[hsl(45_90%_55%/0.15)] border border-[hsl(45_90%_55%/0.3)] flex items-center justify-center mx-auto">
                  <span className="text-gold font-serif font-bold text-lg">1</span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-cream">Submit Your Request</h3>
                <p className="text-[hsl(40_10%_45%)] text-sm">Fill out our booking form with your event details and preferred services.</p>
              </div>
              <div className="space-y-3" data-testid="step-2">
                <div className="w-12 h-12 rounded-full bg-[hsl(45_90%_55%/0.15)] border border-[hsl(45_90%_55%/0.3)] flex items-center justify-center mx-auto">
                  <span className="text-gold font-serif font-bold text-lg">2</span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-cream">Receive Your Quote</h3>
                <p className="text-[hsl(40_10%_45%)] text-sm">We'll send you a custom quote within 72 hours based on your requirements.</p>
              </div>
              <div className="space-y-3" data-testid="step-3">
                <div className="w-12 h-12 rounded-full bg-[hsl(45_90%_55%/0.15)] border border-[hsl(45_90%_55%/0.3)] flex items-center justify-center mx-auto">
                  <span className="text-gold font-serif font-bold text-lg">3</span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-cream">Enjoy Your Event</h3>
                <p className="text-[hsl(40_10%_45%)] text-sm">Secure your date with a $100 deposit and let us handle the rest.</p>
              </div>
            </div>

            <div className="mt-12">
              <a href={GOOGLE_FORM_URL} target="_blank" rel="noopener noreferrer">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-[hsl(45_90%_55%)] to-[hsl(42_85%_50%)] text-black font-semibold shadow-lg"
                  data-testid="button-book-event-bottom"
                >
                  Book Your Event Now
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <p className="text-[hsl(40_10%_40%)] text-xs mt-4">
                A $100 non-refundable deposit is required to reserve your date.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-24 bg-[hsl(0_0%_3%)]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-cream mb-4">
              Looking for Full Catering?
            </h2>
            <p className="text-[hsl(40_10%_50%)] mb-6">
              We also offer complete catering services for events of all sizes through Nielskitchen.
            </p>
            <Link href="/catering">
              <Button
                variant="outline"
                size="lg"
                className="border-[hsl(45_90%_55%/0.4)] text-gold"
                data-testid="button-view-catering"
              >
                View Catering Services
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

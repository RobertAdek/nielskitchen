import { Link } from "wouter";
import { ArrowLeft, Camera, Calendar, Users, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const pastEvents = [
  {
    id: 1,
    title: "Elegant Wedding Reception",
    type: "Wedding",
    date: "December 2025",
    guests: "150 guests",
    location: "Indianapolis, IN",
    description: "A beautiful winter wedding reception featuring our signature rice dishes, premium proteins, and custom dessert spread.",
    highlights: ["Full Catering Service", "Professional Servers", "Custom Menu"]
  },
  {
    id: 2,
    title: "Corporate Holiday Celebration",
    type: "Corporate Event",
    date: "December 2025",
    guests: "200 guests",
    location: "Indianapolis, IN",
    description: "An upscale holiday party for a Fortune 500 company featuring elegant appetizers, main courses, and our signature mocktail bar.",
    highlights: ["Mocktail Bar", "Appetizer Station", "Premium Dining Ware"]
  },
  {
    id: 3,
    title: "Golden Anniversary Dinner",
    type: "Anniversary",
    date: "November 2025",
    guests: "75 guests",
    location: "Carmel, IN",
    description: "An intimate celebration of 50 years of love, with a carefully curated menu featuring the couple's favorite dishes.",
    highlights: ["Custom Menu", "Personalized Service", "Dessert Table"]
  },
  {
    id: 4,
    title: "Sweet 16 Birthday Bash",
    type: "Birthday Party",
    date: "October 2025",
    guests: "100 guests",
    location: "Fishers, IN",
    description: "A glamorous sweet 16 celebration with small chops, signature mocktails, and an impressive food display.",
    highlights: ["Small Chops Station", "Mocktail Service", "Kids-Friendly Options"]
  },
  {
    id: 5,
    title: "Baby Shower Brunch",
    type: "Baby Shower",
    date: "September 2025",
    guests: "50 guests",
    location: "Noblesville, IN",
    description: "A beautiful pastel-themed baby shower featuring brunch favorites, fresh salads, and elegant presentation.",
    highlights: ["Brunch Menu", "Beautiful Presentation", "Custom Decorations"]
  },
  {
    id: 6,
    title: "Graduation Celebration",
    type: "Graduation",
    date: "May 2025",
    guests: "120 guests",
    location: "Indianapolis, IN",
    description: "A proud celebration of academic achievement featuring a full buffet spread with diverse menu options.",
    highlights: ["Full Buffet", "Multiple Proteins", "Dessert Station"]
  }
];

const getEventTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    "Wedding": "bg-[hsl(350_70%_40%)]",
    "Corporate Event": "bg-[hsl(220_70%_45%)]",
    "Anniversary": "bg-[hsl(42_70%_45%)]",
    "Birthday Party": "bg-[hsl(280_60%_50%)]",
    "Baby Shower": "bg-[hsl(330_60%_60%)]",
    "Graduation": "bg-[hsl(145_60%_40%)]"
  };
  return colors[type] || "bg-[hsl(42_70%_45%)]";
};

export default function Gallery() {
  return (
    <div className="min-h-screen bg-black">
      <div className="container px-4 md:px-6 py-12 md:py-20">
        <Link href="/">
          <Button variant="ghost" className="mb-8 text-[hsl(42_60%_60%)] hover:text-gold" data-testid="button-back-home">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="text-center mb-16">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-gradient-gold mb-4">
            Our Portfolio
          </h1>
          <p className="text-[hsl(40_10%_55%)] max-w-2xl mx-auto text-lg">
            Celebrating memorable moments through exceptional catering. Here's a glimpse of the events we've had the honor to serve.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pastEvents.map((event) => (
            <Card 
              key={event.id} 
              className="bg-[hsl(28_12%_9%)] border-[hsl(35_15%_18%)] overflow-hidden group"
            >
              <div className="h-48 bg-gradient-to-br from-[hsl(28_15%_15%)] to-[hsl(25_10%_10%)] flex items-center justify-center relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <Camera className="h-16 w-16 text-[hsl(35_15%_25%)]" />
                <Badge className={`absolute top-4 right-4 ${getEventTypeColor(event.type)} text-white border-0`}>
                  {event.type}
                </Badge>
              </div>
              <CardContent className="p-6 space-y-4">
                <h3 className="font-serif text-xl text-cream group-hover:text-gold transition-colors">
                  {event.title}
                </h3>
                
                <div className="flex flex-wrap gap-3 text-sm text-[hsl(40_10%_50%)]">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{event.date}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{event.guests}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{event.location}</span>
                  </div>
                </div>

                <p className="text-[hsl(40_10%_55%)] text-sm">
                  {event.description}
                </p>

                <div className="flex flex-wrap gap-2">
                  {event.highlights.map((highlight, index) => (
                    <Badge 
                      key={index} 
                      variant="outline" 
                      className="border-[hsl(42_40%_30%)] text-[hsl(42_50%_55%)] text-xs"
                    >
                      {highlight}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-16 text-center bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_8%)] border border-[hsl(35_15%_18%)] rounded-lg p-10">
          <h2 className="font-serif text-3xl text-cream mb-4">
            Let Us Create Your Next Celebration
          </h2>
          <p className="text-[hsl(40_10%_55%)] mb-8 max-w-xl mx-auto">
            Your special event deserves exceptional catering. Let Niel's Kitchen bring your vision to life with our premium services.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/catering">
              <Button className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold px-8" data-testid="button-request-catering">
                Request Catering Quote
              </Button>
            </Link>
            <a href="https://wa.me/13177601549" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="border-[hsl(42_50%_35%)] text-gold hover:bg-[hsl(42_50%_25%/0.2)] px-8" data-testid="button-contact-us">
                Contact Us
              </Button>
            </a>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-[hsl(40_10%_40%)] text-sm">
            Note: Photos from actual events coming soon. Contact us for references from past clients.
          </p>
        </div>
      </div>
    </div>
  );
}

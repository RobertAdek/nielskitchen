import { Link } from "wouter";
import { ArrowLeft, ChefHat, Heart, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import logoImage from "@assets/ChatGPT_Image_Jan_14,_2026,_12_17_50_PM_1768411696856.png";

export default function About() {
  const values = [
    {
      icon: ChefHat,
      title: "Culinary Excellence",
      description: "Every dish is crafted with premium ingredients and meticulous attention to detail, ensuring an unforgettable dining experience."
    },
    {
      icon: Heart,
      title: "Passion & Care",
      description: "We pour our heart into every event, treating each celebration as if it were our own family gathering."
    },
    {
      icon: Users,
      title: "Personalized Service",
      description: "Your vision is our mission. We tailor every menu and service to match your unique preferences and event requirements."
    },
    {
      icon: Star,
      title: "Premium Quality",
      description: "From sourcing the finest ingredients to presentation, we maintain the highest standards of quality in everything we do."
    }
  ];

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
        <Link href="/">
          <Button variant="ghost" className="mb-8 text-[hsl(42_60%_60%)] hover:text-gold" data-testid="button-back-home">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <div className="flex justify-center mb-6">
              <img 
                src={logoImage} 
                alt="Niels Kitchen Logo" 
                className="w-32 h-32 object-contain"
              />
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-gradient-gold mb-6">
              About Niel's Kitchen
            </h1>
            <p className="text-xl text-[hsl(40_10%_60%)] max-w-2xl mx-auto">
              Where culinary artistry meets heartfelt hospitality
            </p>
          </div>

          <div className="space-y-12">
            <section className="space-y-6">
              <h2 className="font-serif text-3xl text-cream text-center">Our Story</h2>
              <div className="prose prose-lg max-w-none text-[hsl(40_10%_70%)] space-y-4">
                <p>
                  Niel's Kitchen was born from a deep passion for bringing people together through exceptional food. What started as a love for cooking for family and friends has blossomed into a premier catering service dedicated to making every event extraordinary.
                </p>
                <p>
                  We believe that food is more than sustenance - it's an experience, a memory, a celebration. Every dish we create tells a story, and every event we cater becomes a cherished moment for our clients and their guests.
                </p>
                <p>
                  Our commitment to excellence extends beyond the kitchen. From the first consultation to the last bite, we ensure every detail is perfect, every flavor is memorable, and every guest leaves with a smile.
                </p>
              </div>
            </section>

            <section className="space-y-8">
              <h2 className="font-serif text-3xl text-cream text-center">Our Values</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {values.map((value, index) => (
                  <Card key={index} className="bg-[hsl(28_12%_9%)] border-[hsl(35_15%_18%)]">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[hsl(42_70%_45%/0.2)] to-[hsl(42_70%_35%/0.1)] flex items-center justify-center flex-shrink-0">
                          <value.icon className="h-6 w-6 text-gold" />
                        </div>
                        <div>
                          <h3 className="font-serif text-xl text-cream mb-2">{value.title}</h3>
                          <p className="text-[hsl(40_10%_55%)] text-sm">{value.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section className="space-y-6">
              <h2 className="font-serif text-3xl text-cream text-center">What We Offer</h2>
              <div className="bg-[hsl(28_12%_9%)] border border-[hsl(35_15%_18%)] rounded-lg p-8">
                <ul className="space-y-4 text-[hsl(40_10%_70%)]">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-gold mt-2 flex-shrink-0" />
                    <span><strong className="text-cream">Private Dining:</strong> Intimate meals crafted for special occasions</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-gold mt-2 flex-shrink-0" />
                    <span><strong className="text-cream">Event Catering:</strong> Full-service catering for weddings, parties, and corporate events</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-gold mt-2 flex-shrink-0" />
                    <span><strong className="text-cream">Mocktail Services:</strong> Premium non-alcoholic beverages and on-ground bar service</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-gold mt-2 flex-shrink-0" />
                    <span><strong className="text-cream">Custom Menus:</strong> Personalized menus tailored to your preferences and dietary needs</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-gold mt-2 flex-shrink-0" />
                    <span><strong className="text-cream">Professional Staff:</strong> Trained servers and bartenders for seamless event execution</span>
                  </li>
                </ul>
              </div>
            </section>

            <section className="text-center space-y-6 py-8">
              <h2 className="font-serif text-3xl text-cream">Ready to Create Something Special?</h2>
              <p className="text-[hsl(40_10%_60%)] max-w-xl mx-auto">
                Let us bring your vision to life. Whether it's an intimate dinner or a grand celebration, we're here to make it unforgettable.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/catering">
                  <Button className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold px-8" data-testid="button-catering-cta">
                    Request Catering
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="border-[hsl(42_50%_35%)] text-gold hover:bg-[hsl(42_50%_25%/0.2)] px-8" data-testid="button-menu-cta">
                    View Our Menu
                  </Button>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

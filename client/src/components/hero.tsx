import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

import cateringImg from "@assets/stock_images/elegant_catering_foo_9d04d48f.jpg";
import privateDiningImg from "@assets/stock_images/private_dining_elega_68333dac.jpg";
import foodTraysImg from "@assets/stock_images/food_platter_appetiz_841579e2.jpg";
import eventPlanningImg from "@assets/stock_images/elegant_event_setup__291e4f92.jpg";
import mocktailsImg from "@assets/stock_images/colorful_mocktails_c_afeade27.jpg";
import customMenusImg from "@assets/stock_images/chef_preparing_gourm_ba652b31.jpg";

const services = [
  { title: "Catering", description: "Full-service catering for events of all sizes", image: cateringImg },
  { title: "Private Dining", description: "Intimate culinary experiences at your venue", image: privateDiningImg },
  { title: "Food Trays", description: "Delicious prepared trays for any gathering", image: foodTraysImg },
  { title: "Event Planning", description: "Complete event coordination and setup", image: eventPlanningImg },
  { title: "Mocktails & Drinks", description: "Signature non-alcoholic beverages", image: mocktailsImg },
  { title: "Custom Menus", description: "Personalized menus tailored to your taste", image: customMenusImg },
];

export function Hero() {
  const scrollToMenu = () => {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(25_20%_8%)] via-[hsl(28_18%_10%)] to-[hsl(30_15%_12%)]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNkNGFmMzciIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[hsl(42_70%_50%/0.5)] to-transparent" />
        
        <div className="container relative z-10 px-4 md:px-6 text-center">
          <div className="max-w-4xl mx-auto space-y-8 fade-in">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold leading-tight tracking-tight">
              <span className="text-[hsl(40_25%_90%)]">Creating exceptional</span>
              <br />
              <span className="text-gradient-gold">culinary experiences</span>
              <br />
              <span className="text-[hsl(40_25%_90%)]">one bite at a time.</span>
            </h1>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Button
                size="lg"
                className="min-w-[200px] text-base bg-gradient-to-r from-[hsl(42_80%_50%)] to-[hsl(38_75%_45%)] text-[hsl(30_15%_8%)] font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                onClick={scrollToMenu}
                data-testid="button-order-food"
              >
                View Menu
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Link href="/catering">
                <Button
                  variant="outline"
                  size="lg"
                  className="min-w-[200px] text-base border-[hsl(42_50%_45%/0.5)] text-[hsl(42_70%_65%)] bg-transparent hover:bg-[hsl(42_50%_50%/0.1)]"
                  data-testid="button-request-catering"
                >
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[hsl(28_14%_10%)] to-transparent" />
      </section>

      <section className="py-20 md:py-28 bg-[hsl(28_14%_10%)]">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="space-y-6 fade-in">
              <p className="text-[hsl(42_60%_55%)] text-sm font-medium tracking-widest uppercase">Behind The Brand</p>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-[hsl(40_20%_90%)]">
                The Nielskitchen Story
              </h2>
              <div className="space-y-4 text-[hsl(35_12%_60%)] leading-relaxed">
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
                <p className="text-[hsl(40_20%_75%)] font-medium italic">
                  Nielskitchen is far more than a catering company; we are an unforgettable experience.
                </p>
              </div>
              <Button
                variant="outline"
                className="border-[hsl(42_50%_45%/0.4)] text-[hsl(42_70%_60%)] hover:bg-[hsl(42_50%_50%/0.1)] mt-4"
                data-testid="button-contact-story"
              >
                Contact Us
              </Button>
            </div>
            
            <div className="relative fade-in">
              <div className="aspect-[4/5] rounded-md bg-gradient-to-br from-[hsl(30_20%_18%)] to-[hsl(25_15%_12%)] border border-[hsl(42_30%_25%/0.3)] flex items-center justify-center overflow-hidden">
                <div className="text-center p-8">
                  <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[hsl(42_60%_40%/0.2)] to-[hsl(38_50%_30%/0.1)] flex items-center justify-center">
                    <span className="text-[hsl(42_70%_55%)] font-serif font-bold text-4xl">N</span>
                  </div>
                  <p className="text-[hsl(35_15%_45%)] text-sm">Your image here</p>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-gradient-to-br from-[hsl(42_70%_50%/0.1)] to-transparent rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-[hsl(26_12%_9%)]">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-16 fade-in">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-[hsl(40_20%_90%)] mb-4">
              Services
            </h2>
            <p className="text-[hsl(35_12%_55%)] max-w-2xl mx-auto text-lg">
              We offer a wide array of services, perfect for any occasion. Whether you're interested 
              in catering, private dining, or more, we're here to deliver!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <div 
                key={index}
                className="group relative overflow-hidden rounded-md bg-[hsl(28_15%_11%)] border border-[hsl(35_20%_20%)] hover:border-[hsl(42_40%_35%/0.5)] transition-all duration-400 fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
                data-testid={`card-service-${index}`}
              >
                <div className="aspect-[4/5] flex flex-col">
                  <div className="flex-1 relative overflow-hidden">
                    <img 
                      src={service.image} 
                      alt={service.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[hsl(28_15%_8%)] via-[hsl(28_15%_8%/0.3)] to-transparent" />
                  </div>
                  <div className="p-6 text-center bg-[hsl(28_15%_11%)]">
                    <h3 className="font-serif text-xl font-semibold text-[hsl(40_20%_88%)] mb-2 group-hover:text-[hsl(42_70%_65%)] transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-[hsl(35_10%_50%)] text-sm mb-4">{service.description}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-[hsl(42_40%_40%/0.3)] text-[hsl(42_60%_55%)] hover:bg-[hsl(42_50%_50%/0.1)]"
                    >
                      Learn More
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-[hsl(28_14%_10%)]">
        <div className="container px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center fade-in">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-[hsl(40_20%_90%)] mb-12">
              What Our Clients Say
            </h2>
            <div className="relative">
              <div className="text-6xl text-[hsl(42_50%_40%/0.3)] font-serif absolute -top-8 left-0">"</div>
              <blockquote className="text-xl md:text-2xl text-[hsl(38_15%_70%)] italic leading-relaxed px-8">
                Nielskitchen is fantastic! The food was absolutely incredible and the service was impeccable. 
                Every dish was prepared with such care and attention to detail. I highly recommend them 
                for any event!
              </blockquote>
              <div className="text-6xl text-[hsl(42_50%_40%/0.3)] font-serif absolute -bottom-8 right-0">"</div>
            </div>
            <p className="mt-8 text-[hsl(42_60%_55%)] font-medium">— Happy Customer</p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-gradient-to-b from-[hsl(26_12%_9%)] to-[hsl(28_14%_10%)]">
        <div className="container px-4 md:px-6">
          <div className="max-w-2xl mx-auto text-center fade-in">
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-[hsl(40_20%_90%)] mb-4">
              Stay Updated
            </h2>
            <p className="text-[hsl(35_12%_55%)] mb-8">
              Join our list and be the first to get access to updates, special promotions, & more!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <input
                type="email"
                placeholder="Enter your email"
                className="px-4 py-3 rounded-md bg-[hsl(28_12%_12%)] border border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)] focus:outline-none focus:border-[hsl(42_50%_40%)] flex-1 max-w-sm"
                data-testid="input-newsletter-email"
              />
              <Button
                className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold px-8"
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

import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Utensils } from "lucide-react";

export function Hero() {
  const scrollToMenu = () => {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
      
      <div className="absolute top-20 right-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-primary/3 rounded-full blur-3xl" />

      <div className="container relative z-10 px-4 md:px-6 text-center">
        <div className="max-w-4xl mx-auto space-y-8 fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm">
            <Utensils className="h-4 w-4" />
            <span>Premium Nigerian Cuisine</span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight">
            <span className="text-primary">Niels</span>
            <span className="text-foreground">kitchen</span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Fresh Nigerian catering & trays made with love. Experience authentic flavors crafted for your special moments.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button
              size="lg"
              className="min-w-[200px] text-lg gold-glow"
              onClick={scrollToMenu}
              data-testid="button-order-food"
            >
              Order Food
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Link href="/catering">
              <Button
                variant="outline"
                size="lg"
                className="min-w-[200px] text-lg border-primary/50 text-primary hover:bg-primary/10"
                data-testid="button-request-catering"
              >
                Request Catering
              </Button>
            </Link>
          </div>

          <div className="pt-12 flex items-center justify-center gap-8 md:gap-12 text-muted-foreground">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-serif font-bold text-primary">500+</div>
              <div className="text-sm">Happy Customers</div>
            </div>
            <div className="h-12 w-px bg-border" />
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-serif font-bold text-primary">50+</div>
              <div className="text-sm">Menu Items</div>
            </div>
            <div className="h-12 w-px bg-border" />
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-serif font-bold text-primary">100%</div>
              <div className="text-sm">Fresh Ingredients</div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}

import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Star } from "lucide-react";

export function Hero() {
  const scrollToMenu = () => {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[hsl(30_12%_8%)] to-[hsl(30_8%_6%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(218,180,90,0.12),transparent)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_60%,rgba(139,90,43,0.08),transparent)]" />
      
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-[hsl(42_85%_55%/0.06)] to-transparent rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-gradient-to-tr from-[hsl(28_70%_40%/0.05)] to-transparent rounded-full blur-3xl" />

      <div className="container relative z-10 px-4 md:px-6 text-center">
        <div className="max-w-4xl mx-auto space-y-10 fade-in">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[hsl(42_50%_40%/0.3)] bg-[hsl(35_30%_15%/0.5)] backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-[hsl(42_85%_60%)]" />
            <span className="text-[hsl(40_30%_80%)] text-sm font-medium tracking-wide">Exceptional Catering Experiences</span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight">
            <span className="text-gradient-gold">Niels</span>
            <span className="text-[hsl(40_20%_90%)]">kitchen</span>
          </h1>

          <p className="text-xl md:text-2xl text-[hsl(35_15%_60%)] max-w-2xl mx-auto leading-relaxed font-light">
            Artfully curated menus for unforgettable gatherings. Where culinary excellence meets impeccable service.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <Button
              size="lg"
              className="min-w-[220px] text-lg bg-gradient-to-r from-[hsl(42_80%_50%)] to-[hsl(38_75%_45%)] text-[hsl(30_15%_8%)] font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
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
                className="min-w-[220px] text-lg border-[hsl(42_50%_45%/0.4)] text-[hsl(42_70%_65%)] bg-[hsl(35_20%_12%/0.5)] backdrop-blur-sm"
                data-testid="button-request-catering"
              >
                Request Catering
              </Button>
            </Link>
          </div>

          <div className="pt-16 flex items-center justify-center gap-10 md:gap-16">
            <div className="text-center group">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Star className="h-5 w-5 text-[hsl(42_80%_55%)] fill-[hsl(42_80%_55%)]" />
                <Star className="h-5 w-5 text-[hsl(42_80%_55%)] fill-[hsl(42_80%_55%)]" />
                <Star className="h-5 w-5 text-[hsl(42_80%_55%)] fill-[hsl(42_80%_55%)]" />
                <Star className="h-5 w-5 text-[hsl(42_80%_55%)] fill-[hsl(42_80%_55%)]" />
                <Star className="h-5 w-5 text-[hsl(42_80%_55%)] fill-[hsl(42_80%_55%)]" />
              </div>
              <div className="text-sm text-[hsl(35_12%_55%)]">500+ Reviews</div>
            </div>
            <div className="h-10 w-px bg-gradient-to-b from-transparent via-[hsl(35_20%_30%)] to-transparent" />
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-serif font-bold text-[hsl(40_25%_85%)]">50+</div>
              <div className="text-sm text-[hsl(35_12%_55%)]">Menu Items</div>
            </div>
            <div className="h-10 w-px bg-gradient-to-b from-transparent via-[hsl(35_20%_30%)] to-transparent" />
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-serif font-bold text-[hsl(40_25%_85%)]">100%</div>
              <div className="text-sm text-[hsl(35_12%_55%)]">Fresh Daily</div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[hsl(30_8%_6%)] to-transparent" />
    </section>
  );
}

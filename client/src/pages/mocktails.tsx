import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MOCKTAILS } from "@shared/schema";
import { GlassWater } from "lucide-react";

export default function Mocktails() {
  return (
    <div className="min-h-screen py-16 md:py-24">
      <div className="container px-4 md:px-6">
        <div className="text-center mb-14 md:mb-20 fade-in">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[hsl(42_50%_40%/0.3)] bg-[hsl(35_30%_15%/0.5)] backdrop-blur-sm mb-8">
            <GlassWater className="h-4 w-4 text-[hsl(42_85%_60%)]" />
            <span className="text-[hsl(40_30%_80%)] text-sm font-medium tracking-wide">Non-Alcoholic</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-6">
            Mocktails & <span className="text-gradient-gold">Specialty Drinks</span>
          </h1>
          <p className="text-[hsl(35_12%_55%)] max-w-2xl mx-auto text-lg">
            Refreshing, beautifully crafted non-alcoholic beverages to complement
            your dining experience.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {MOCKTAILS.map((drink, index) => (
            <Card
              key={drink.id}
              className="group border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)] hover:border-[hsl(42_50%_35%/0.4)] hover-glow transition-all duration-400 overflow-visible fade-in"
              style={{ animationDelay: `${index * 0.08}s` }}
              data-testid={`card-mocktail-${drink.id}`}
            >
              <div className="h-1 bg-gradient-to-r from-[hsl(42_70%_45%/0.3)] via-[hsl(42_80%_55%)] to-[hsl(42_70%_45%/0.3)]" />
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-xl font-semibold text-[hsl(40_20%_90%)] group-hover:text-[hsl(42_70%_65%)] transition-colors duration-300">
                      {drink.name}
                    </h3>
                    <Badge
                      variant="outline"
                      className="border-[hsl(145_40%_35%/0.4)] text-[hsl(145_50%_55%)] bg-[hsl(145_40%_25%/0.15)] shrink-0"
                    >
                      Fresh
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm text-[hsl(35_12%_50%)] font-medium">
                      Ingredients:
                    </p>
                    <ul className="space-y-1.5">
                      {drink.ingredients.map((ingredient, idx) => (
                        <li
                          key={idx}
                          className="text-sm text-[hsl(40_15%_75%)] flex items-start gap-2"
                        >
                          <span className="text-[hsl(42_60%_50%)] mt-1.5 text-[8px]">●</span>
                          <span>{ingredient}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-20 text-center">
          <Card className="inline-block border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)] max-w-lg">
            <CardContent className="p-8">
              <h3 className="font-serif text-xl font-semibold text-[hsl(40_20%_88%)] mb-3">
                Custom Drinks Available
              </h3>
              <p className="text-[hsl(35_10%_50%)] text-sm leading-relaxed">
                Looking for a specific mocktail or want to customize ingredients?
                Contact us to discuss your preferences.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

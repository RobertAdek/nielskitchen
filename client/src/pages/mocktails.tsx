import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MOCKTAILS } from "@shared/schema";
import { GlassWater } from "lucide-react";

export default function Mocktails() {
  return (
    <div className="min-h-screen py-12 md:py-20">
      <div className="container px-4 md:px-6">
        <div className="text-center mb-12 md:mb-16 fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm mb-6">
            <GlassWater className="h-4 w-4" />
            <span>Non-Alcoholic</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-4">
            Mocktails & <span className="text-primary">Specialty Drinks</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Refreshing, beautifully crafted non-alcoholic beverages to complement
            your dining experience.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {MOCKTAILS.map((drink, index) => (
            <Card
              key={drink.id}
              className="group border-card-border bg-card gold-border-glow transition-all duration-300 overflow-hidden fade-in"
              style={{ animationDelay: `${index * 0.08}s` }}
              data-testid={`card-mocktail-${drink.id}`}
            >
              <div className="h-2 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                      {drink.name}
                    </h3>
                    <Badge
                      variant="outline"
                      className="border-primary/30 text-primary bg-primary/5 shrink-0"
                    >
                      Fresh
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground font-medium">
                      Ingredients:
                    </p>
                    <ul className="space-y-1">
                      {drink.ingredients.map((ingredient, idx) => (
                        <li
                          key={idx}
                          className="text-sm text-foreground/80 flex items-start gap-2"
                        >
                          <span className="text-primary mt-1.5 text-xs">•</span>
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

        <div className="mt-16 text-center">
          <Card className="inline-block border-primary/20 bg-card/50 max-w-lg">
            <CardContent className="p-6">
              <h3 className="font-serif text-lg font-semibold text-foreground mb-2">
                Custom Drinks Available
              </h3>
              <p className="text-muted-foreground text-sm">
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

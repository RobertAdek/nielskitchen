import { useState } from "react";
import { Plus, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCart } from "@/lib/cart-context";
import type { FoodItem } from "@shared/schema";

interface FoodCardProps {
  food: FoodItem;
}

export function FoodCard({ food }: FoodCardProps) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>(
    food.priceOptions[0]?.size || ""
  );
  const [justAdded, setJustAdded] = useState(false);

  const selectedOption = food.priceOptions.find((o) => o.size === selectedSize);

  const handleAddToCart = () => {
    if (!selectedOption) return;
    addItem({
      foodId: food.id,
      foodName: food.name,
      size: selectedOption.size,
      price: selectedOption.price,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <Card
      className="group border-card-border bg-card gold-border-glow transition-all duration-300"
      data-testid={`card-food-${food.id}`}
    >
      <CardContent className="p-5">
        <div className="space-y-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
              {food.name}
            </h3>
            {food.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {food.description}
              </p>
            )}
          </div>

          {food.isPriceOnRequest ? (
            <div className="flex items-center justify-between gap-3">
              <Badge
                variant="outline"
                className="border-primary/50 text-primary bg-primary/5"
                data-testid={`badge-price-request-${food.id}`}
              >
                Price on Request
              </Badge>
              <Button
                variant="outline"
                size="sm"
                className="border-primary/50 text-primary hover:bg-primary/10"
                data-testid={`button-request-quote-${food.id}`}
              >
                Request Quote
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {food.priceOptions.map((option) => (
                  <Badge
                    key={option.size}
                    variant="secondary"
                    className="bg-primary/10 text-primary border-0"
                  >
                    {option.size}: ${option.price}
                  </Badge>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {food.priceOptions.length > 1 ? (
                  <Select value={selectedSize} onValueChange={setSelectedSize}>
                    <SelectTrigger
                      className="flex-1 bg-secondary border-input"
                      data-testid={`select-size-${food.id}`}
                    >
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      {food.priceOptions.map((option) => (
                        <SelectItem key={option.size} value={option.size}>
                          {option.size} - ${option.price}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="flex-1 text-lg font-bold text-primary">
                    ${food.priceOptions[0]?.price}
                  </div>
                )}

                <Button
                  onClick={handleAddToCart}
                  className={`${
                    justAdded
                      ? "bg-green-600 hover:bg-green-600"
                      : "bg-primary hover:bg-primary/90"
                  } transition-colors`}
                  data-testid={`button-add-cart-${food.id}`}
                >
                  {justAdded ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-1" />
                      Add
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

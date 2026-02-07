import { useState } from "react";
import { Plus, Check } from "lucide-react";
import { Link } from "wouter";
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
      className="group border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)] hover:border-[hsl(42_50%_35%/0.4)] hover-glow transition-all duration-400"
      data-testid={`card-food-${food.id}`}
    >
      <CardContent className="p-4 sm:p-5">
        <div className="space-y-3 sm:space-y-4">
          <div>
            <h3 className="font-serif text-base sm:text-lg font-semibold text-[hsl(40_20%_90%)] group-hover:text-[hsl(42_70%_65%)] transition-colors duration-300">
              {food.name}
            </h3>
            {food.description && (
              <p className="text-xs sm:text-sm text-[hsl(35_10%_50%)] mt-1 sm:mt-1.5 leading-relaxed">
                {food.description}
              </p>
            )}
          </div>

          {food.isPriceOnRequest ? (
            <div className="flex items-center justify-between gap-3">
              <Badge
                variant="outline"
                className="border-[hsl(42_40%_40%/0.4)] text-[hsl(42_60%_60%)] bg-[hsl(42_30%_20%/0.3)]"
                data-testid={`badge-price-request-${food.id}`}
              >
                Price on Request
              </Badge>
              <Link href="/catering">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-[hsl(42_40%_40%/0.4)] text-[hsl(42_60%_60%)] bg-transparent"
                  data-testid={`button-request-quote-${food.id}`}
                >
                  Request Quote
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {food.priceOptions.map((option) => (
                  <Badge
                    key={option.size}
                    variant="secondary"
                    className="bg-[hsl(35_20%_16%)] text-[hsl(40_25%_75%)] border-0 font-medium"
                  >
                    {option.size}: ${option.price}
                  </Badge>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {food.priceOptions.length > 1 ? (
                  <Select value={selectedSize} onValueChange={setSelectedSize}>
                    <SelectTrigger
                      className="flex-1 bg-[hsl(30_12%_14%)] border-[hsl(35_15%_22%)] text-[hsl(40_15%_85%)]"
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
                  <div className="flex-1 text-xl font-bold text-[hsl(42_75%_60%)]">
                    ${food.priceOptions[0]?.price}
                  </div>
                )}

                <Button
                  onClick={handleAddToCart}
                  className={`${
                    justAdded
                      ? "bg-[hsl(145_60%_40%)] text-white"
                      : "bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)]"
                  } font-semibold transition-all duration-300`}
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

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FoodCard } from "@/components/food-card";
import type { FoodItem } from "@shared/schema";
import type { MenuItem } from "@shared/schema";

function dbItemToFoodItem(item: MenuItem): FoodItem {
  return {
    id: String(item.id),
    name: item.name,
    category: item.category,
    description: item.description ?? undefined,
    priceOptions: (item.priceOptions as { size: string; price: number }[]) ?? [],
    isPriceOnRequest: item.isPriceOnRequest ?? false,
  };
}

export function FoodMenu() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const { data: rawItems = [], isLoading } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu-items"],
    staleTime: 60 * 1000,
  });

  const menuItems = useMemo(() => rawItems.map(dbItemToFoodItem), [rawItems]);

  const categories = useMemo(() => {
    const cats = [...new Set(menuItems.map((item) => item.category))];
    return ["All", ...cats];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === "All" || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [menuItems, searchQuery, activeCategory]);

  const groupedItems = useMemo(() => {
    if (activeCategory !== "All") {
      return { [activeCategory]: filteredItems };
    }
    return filteredItems.reduce(
      (acc, item) => {
        if (!acc[item.category]) acc[item.category] = [];
        acc[item.category].push(item);
        return acc;
      },
      {} as Record<string, FoodItem[]>
    );
  }, [filteredItems, activeCategory]);

  return (
    <section id="menu" className="py-14 md:py-28">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-8 md:mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-serif font-bold mb-3 md:mb-5">
            Our <span className="text-gradient-gold">Menu</span>
          </h2>
          <p className="text-[hsl(40_10%_50%)] max-w-2xl mx-auto text-sm sm:text-lg">
            Explore our curated selection of signature dishes, freshly prepared
            with the finest ingredients.
          </p>
        </div>

        <div className="space-y-5 md:space-y-8 mb-8 md:mb-14">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[hsl(40_10%_40%)]" />
            <Input
              type="search"
              placeholder="Search menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 py-3 bg-[hsl(0_0%_8%)] border-[hsl(45_30%_15%/0.3)] text-cream placeholder:text-[hsl(40_10%_35%)] focus-visible:ring-[hsl(45_90%_55%/0.5)] focus-visible:border-[hsl(45_90%_55%/0.4)]"
              data-testid="input-search-menu"
            />
          </div>

          <div className="flex overflow-x-auto md:flex-wrap md:justify-center gap-2 pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
            {categories.map((category) => (
              <Button
                key={category}
                variant={activeCategory === category ? "default" : "secondary"}
                size="sm"
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 ${
                  activeCategory === category
                    ? "bg-gradient-to-r from-[hsl(45_90%_55%)] to-[hsl(42_85%_50%)] text-black font-semibold"
                    : "bg-[hsl(0_0%_10%)] text-[hsl(40_15%_60%)] border-[hsl(45_30%_15%/0.3)]"
                }`}
                data-testid={`button-category-${category.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-[hsl(42_70%_55%)]" />
            <p className="text-[hsl(40_10%_50%)]">Loading menu...</p>
          </div>
        ) : Object.keys(groupedItems).length === 0 ? (
          <div className="text-center py-16">
            <p className="text-[hsl(40_10%_50%)] text-lg">
              No items found matching your search.
            </p>
          </div>
        ) : (
          <div className="space-y-10 md:space-y-16">
            {Object.entries(groupedItems).map(([category, items]) => (
              <div key={category} className="space-y-5 md:space-y-8">
                <div className="flex items-center gap-4 md:gap-6">
                  <h3 className="text-lg md:text-2xl font-serif font-semibold text-gold shrink-0">
                    {category}
                  </h3>
                  <div className="flex-1 h-px bg-gradient-to-r from-[hsl(45_90%_55%/0.3)] to-transparent" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
                  {items.map((food, index) => (
                    <div
                      key={food.id}
                      className="fade-in"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <FoodCard food={food} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

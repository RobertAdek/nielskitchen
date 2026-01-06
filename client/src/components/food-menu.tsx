import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FoodCard } from "@/components/food-card";
import { ALL_FOOD_ITEMS, FOOD_CATEGORIES } from "@shared/schema";

export function FoodMenu() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = ["All", ...FOOD_CATEGORIES];

  const filteredItems = useMemo(() => {
    return ALL_FOOD_ITEMS.filter((item) => {
      const matchesSearch = item.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory =
        activeCategory === "All" || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  const groupedItems = useMemo(() => {
    if (activeCategory !== "All") {
      return { [activeCategory]: filteredItems };
    }
    return filteredItems.reduce(
      (acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = [];
        }
        acc[item.category].push(item);
        return acc;
      },
      {} as Record<string, typeof filteredItems>
    );
  }, [filteredItems, activeCategory]);

  return (
    <section id="menu" className="py-20 md:py-28">
      <div className="container px-4 md:px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-5xl font-serif font-bold mb-5">
            Our <span className="text-gradient-gold">Menu</span>
          </h2>
          <p className="text-[hsl(35_12%_55%)] max-w-2xl mx-auto text-lg">
            Explore our selection of authentic Nigerian dishes, freshly prepared
            with the finest ingredients.
          </p>
        </div>

        <div className="space-y-8 mb-14">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[hsl(35_15%_45%)]" />
            <Input
              type="search"
              placeholder="Search menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 py-3 bg-[hsl(28_12%_11%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)] focus-visible:ring-[hsl(42_70%_50%/0.5)] focus-visible:border-[hsl(42_50%_40%)]"
              data-testid="input-search-menu"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={activeCategory === category ? "default" : "secondary"}
                size="sm"
                onClick={() => setActiveCategory(category)}
                className={
                  activeCategory === category
                    ? "bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold"
                    : "bg-[hsl(32_15%_15%)] text-[hsl(38_20%_65%)] border-[hsl(35_15%_22%)]"
                }
                data-testid={`button-category-${category.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {Object.keys(groupedItems).length === 0 ? (
          <div className="text-center py-16">
            <p className="text-[hsl(35_12%_50%)] text-lg">
              No items found matching your search.
            </p>
          </div>
        ) : (
          <div className="space-y-16">
            {Object.entries(groupedItems).map(([category, items]) => (
              <div key={category} className="space-y-8">
                <div className="flex items-center gap-6">
                  <h3 className="text-xl md:text-2xl font-serif font-semibold text-[hsl(42_65%_60%)]">
                    {category}
                  </h3>
                  <div className="flex-1 h-px bg-gradient-to-r from-[hsl(42_50%_40%/0.3)] to-transparent" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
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

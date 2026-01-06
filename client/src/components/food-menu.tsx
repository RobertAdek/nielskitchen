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
    <section id="menu" className="py-16 md:py-24">
      <div className="container px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
            Our <span className="text-primary">Menu</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Explore our selection of authentic Nigerian dishes, freshly prepared
            with the finest ingredients.
          </p>
        </div>

        <div className="space-y-6 mb-12">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-card border-input focus-visible:ring-primary"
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
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }
                data-testid={`button-category-${category.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {Object.keys(groupedItems).length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              No items found matching your search.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(groupedItems).map(([category, items]) => (
              <div key={category} className="space-y-6">
                <div className="flex items-center gap-4">
                  <h3 className="text-xl md:text-2xl font-serif font-semibold text-primary">
                    {category}
                  </h3>
                  <div className="flex-1 h-px bg-primary/20" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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

import { Hero } from "@/components/hero";
import { FoodMenu } from "@/components/food-menu";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Hero />
      <FoodMenu />
    </div>
  );
}

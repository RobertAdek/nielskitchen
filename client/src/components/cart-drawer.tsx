import { useState } from "react";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCart } from "@/lib/cart-context";
import { CheckoutModal } from "@/components/checkout-modal";

export function CartDrawer() {
  const { items, updateQuantity, removeItem, subtotal, isCartOpen, setCartOpen } =
    useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  return (
    <>
      <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
        <SheetContent className="w-full sm:max-w-md bg-[hsl(28_10%_8%)] border-l border-[hsl(35_15%_18%)] flex flex-col">
          <SheetHeader className="border-b border-[hsl(35_15%_18%)] pb-4">
            <SheetTitle className="flex items-center gap-3 font-serif text-xl text-[hsl(40_20%_90%)]">
              <ShoppingBag className="h-5 w-5 text-[hsl(42_70%_55%)]" />
              Your Cart
            </SheetTitle>
          </SheetHeader>

          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <ShoppingBag className="h-16 w-16 text-[hsl(35_12%_25%)] mb-4" />
              <h3 className="text-lg font-medium text-[hsl(40_15%_80%)] mb-2">
                Your cart is empty
              </h3>
              <p className="text-[hsl(35_10%_50%)] text-sm">
                Add some delicious Nigerian dishes to get started.
              </p>
            </div>
          ) : (
            <>
              <ScrollArea className="flex-1 py-4">
                <div className="space-y-4 pr-4">
                  {items.map((item) => (
                    <div
                      key={`${item.foodId}-${item.size}`}
                      className="flex gap-4 p-4 rounded-md bg-[hsl(28_12%_11%)] border border-[hsl(35_15%_18%)]"
                      data-testid={`cart-item-${item.foodId}-${item.size}`}
                    >
                      <div className="flex-1 space-y-1">
                        <h4 className="font-medium text-[hsl(40_20%_88%)]">
                          {item.foodName}
                        </h4>
                        <p className="text-sm text-[hsl(35_10%_50%)]">
                          {item.size}
                        </p>
                        <p className="text-[hsl(42_70%_58%)] font-semibold">
                          ${item.price}
                        </p>
                      </div>

                      <div className="flex flex-col items-end justify-between">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-[hsl(35_10%_45%)] hover:text-[hsl(0_65%_55%)] hover:bg-[hsl(0_50%_20%/0.2)]"
                          onClick={() => removeItem(item.foodId, item.size)}
                          data-testid={`button-remove-${item.foodId}-${item.size}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 border-[hsl(35_20%_22%)] bg-[hsl(30_12%_14%)] text-[hsl(42_60%_55%)]"
                            onClick={() =>
                              updateQuantity(
                                item.foodId,
                                item.size,
                                item.quantity - 1
                              )
                            }
                            data-testid={`button-decrease-${item.foodId}-${item.size}`}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span
                            className="w-8 text-center font-medium text-[hsl(40_15%_85%)]"
                            data-testid={`text-quantity-${item.foodId}-${item.size}`}
                          >
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 border-[hsl(35_20%_22%)] bg-[hsl(30_12%_14%)] text-[hsl(42_60%_55%)]"
                            onClick={() =>
                              updateQuantity(
                                item.foodId,
                                item.size,
                                item.quantity + 1
                              )
                            }
                            data-testid={`button-increase-${item.foodId}-${item.size}`}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="border-t border-[hsl(35_15%_18%)] pt-5 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-[hsl(35_12%_55%)]">Subtotal</span>
                  <span
                    className="text-2xl font-bold text-[hsl(42_75%_58%)]"
                    data-testid="text-subtotal"
                  >
                    ${subtotal}
                  </span>
                </div>

                <Button
                  className="w-full text-lg bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold shadow-lg"
                  size="lg"
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}
                  data-testid="button-place-order"
                >
                  Place Order
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <CheckoutModal open={checkoutOpen} onOpenChange={setCheckoutOpen} />
    </>
  );
}

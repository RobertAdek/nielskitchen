import { useState } from "react";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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
        <SheetContent className="w-full sm:max-w-md bg-background border-l border-primary/20 flex flex-col">
          <SheetHeader className="border-b border-primary/20 pb-4">
            <SheetTitle className="flex items-center gap-2 font-serif text-xl">
              <ShoppingBag className="h-5 w-5 text-primary" />
              Your Cart
            </SheetTitle>
          </SheetHeader>

          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <ShoppingBag className="h-16 w-16 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                Your cart is empty
              </h3>
              <p className="text-muted-foreground text-sm">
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
                      className="flex gap-4 p-4 rounded-md bg-card border border-card-border"
                      data-testid={`cart-item-${item.foodId}-${item.size}`}
                    >
                      <div className="flex-1 space-y-1">
                        <h4 className="font-medium text-foreground">
                          {item.foodName}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {item.size}
                        </p>
                        <p className="text-primary font-semibold">
                          ${item.price}
                        </p>
                      </div>

                      <div className="flex flex-col items-end justify-between">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => removeItem(item.foodId, item.size)}
                          data-testid={`button-remove-${item.foodId}-${item.size}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 border-primary/30"
                            onClick={() =>
                              updateQuantity(
                                item.foodId,
                                item.size,
                                item.quantity - 1
                              )
                            }
                            data-testid={`button-decrease-${item.foodId}-${item.size}`}
                          >
                            <Minus className="h-3 w-3 text-primary" />
                          </Button>
                          <span
                            className="w-8 text-center font-medium"
                            data-testid={`text-quantity-${item.foodId}-${item.size}`}
                          >
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 border-primary/30"
                            onClick={() =>
                              updateQuantity(
                                item.foodId,
                                item.size,
                                item.quantity + 1
                              )
                            }
                            data-testid={`button-increase-${item.foodId}-${item.size}`}
                          >
                            <Plus className="h-3 w-3 text-primary" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="border-t border-primary/20 pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span
                    className="text-2xl font-bold text-primary"
                    data-testid="text-subtotal"
                  >
                    ${subtotal}
                  </span>
                </div>

                <Button
                  className="w-full text-lg gold-glow"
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

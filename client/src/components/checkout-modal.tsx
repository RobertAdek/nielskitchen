import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useCart } from "@/lib/cart-context";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  deliveryNote: z.string().optional(),
  preferredDateTime: z.string().optional(),
  orderNotes: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

interface CheckoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CheckoutModal({ open, onOpenChange }: CheckoutModalProps) {
  const { items, subtotal, clearCart } = useCart();
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      email: "",
      phone: "",
      deliveryNote: "",
      preferredDateTime: "",
      orderNotes: "",
    },
  });

  const submitOrder = useMutation({
    mutationFn: async (data: CheckoutFormData) => {
      return apiRequest("POST", "/api/orders", {
        ...data,
        items,
        subtotal,
      });
    },
    onSuccess: () => {
      setSubmitted(true);
      clearCart();
    },
  });

  const onSubmit = (data: CheckoutFormData) => {
    submitOrder.mutate(data);
  };

  const handleClose = () => {
    if (submitted) {
      setSubmitted(false);
      form.reset();
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-[hsl(28_10%_9%)] border-[hsl(35_15%_18%)]">
        {submitted ? (
          <div className="py-8 text-center space-y-6">
            <div className="flex justify-center">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[hsl(145_50%_35%/0.2)] to-[hsl(145_50%_25%/0.1)] flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-[hsl(145_55%_50%)]" />
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-serif font-bold text-[hsl(40_20%_90%)]">
                Order Received!
              </h3>
              <p className="text-[hsl(35_10%_55%)]">
                We'll contact you shortly to confirm your order and send payment
                instructions.
              </p>
            </div>
            <Button 
              onClick={handleClose} 
              className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)]"
              data-testid="button-close-success"
            >
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-xl text-[hsl(40_20%_88%)]">
                Complete Your Order
              </DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="customerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[hsl(38_15%_70%)]">Your Name *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="John Doe"
                          className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]"
                          {...field}
                          data-testid="input-customer-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[hsl(38_15%_70%)]">Email Address *</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="john@example.com"
                          className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]"
                          {...field}
                          data-testid="input-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[hsl(38_15%_70%)]">Phone Number *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="(555) 123-4567"
                          className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]"
                          {...field}
                          data-testid="input-phone"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="deliveryNote"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[hsl(38_15%_70%)]">Pickup/Delivery Note</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Pickup at store or delivery address"
                          className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]"
                          {...field}
                          data-testid="input-delivery-note"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="preferredDateTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[hsl(38_15%_70%)]">Preferred Date/Time</FormLabel>
                      <FormControl>
                        <Input
                          type="datetime-local"
                          className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)]"
                          {...field}
                          data-testid="input-datetime"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="orderNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[hsl(38_15%_70%)]">Order Notes</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Any special requests or dietary requirements..."
                          className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)] resize-none"
                          rows={3}
                          {...field}
                          data-testid="input-order-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex items-center justify-between pt-5 border-t border-[hsl(35_15%_18%)]">
                  <div>
                    <span className="text-[hsl(35_10%_50%)] text-sm">Total</span>
                    <p className="text-2xl font-bold text-[hsl(42_75%_58%)]">
                      ${subtotal}
                    </p>
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold shadow-lg"
                    disabled={submitOrder.isPending}
                    data-testid="button-submit-order"
                  >
                    {submitOrder.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Order"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

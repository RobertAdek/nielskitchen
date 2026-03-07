import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle, Loader2, Printer, Bell, BellOff } from "lucide-react";
import { subscribeToPush, isPushSubscribed, isPushSupported } from "@/lib/push-notifications";
import emailjs from "@emailjs/browser";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useCart } from "@/lib/cart-context";
import { useCustomer } from "@/lib/customer-context";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Invoice } from "./invoice";
import type { CartItem } from "@shared/schema";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  deliveryNote: z.string().optional(),
  preferredDateTime: z.string().optional(),
  orderNotes: z.string().optional(),
  paymentConsent: z.boolean().refine((val) => val === true, {
    message: "You must agree to the payment terms to proceed",
  }),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

interface CheckoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CheckoutModal({ open, onOpenChange }: CheckoutModalProps) {
  const { items, subtotal, clearCart } = useCart();
  const { customer } = useCustomer();
  const [submitted, setSubmitted] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);
  const [lastPhone, setLastPhone] = useState("");
  const [orderData, setOrderData] = useState<{
    customerName: string;
    phone: string;
    items: CartItem[];
    subtotal: number;
    deliveryDate: string;
  } | null>(null);
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    isPushSupported().then(supported => {
      setPushSupported(supported);
      if (supported) isPushSubscribed().then(setPushSubscribed);
    });
  }, []);

  const handleNotifyMe = async () => {
    setPushLoading(true);
    try {
      const ok = await subscribeToPush("client", lastPhone);
      setPushSubscribed(ok);
    } finally {
      setPushLoading(false);
    }
  };

  const savedCustomer = (() => {
    try {
      const raw = localStorage.getItem("nk_customer_info");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: savedCustomer.customerName || "",
      email: savedCustomer.email || "",
      phone: savedCustomer.phone || "",
      deliveryNote: "",
      preferredDateTime: "",
      orderNotes: "",
      paymentConsent: false,
    },
  });

  const sendEmails = async (data: CheckoutFormData) => {
    const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const CLIENT_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_CLIENT_TEMPLATE_ID;
    const ADMIN_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_ADMIN_TEMPLATE_ID;
    const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!SERVICE_ID || !CLIENT_TEMPLATE_ID || !ADMIN_TEMPLATE_ID || !PUBLIC_KEY) {
      console.warn("EmailJS credentials not configured, skipping email");
      return;
    }

    const orderItemsList = items
      .map((item) => `${item.foodName}${item.size !== "default" ? ` (${item.size})` : ""} x${item.quantity} - $${item.price * item.quantity}`)
      .join("\n");

    const sharedParams = {
      customer_name: data.customerName,
      customer_email: data.email,
      customer_phone: data.phone,
      order_items: orderItemsList,
      subtotal: `$${subtotal}`,
      delivery_note: data.deliveryNote || "Not specified",
      preferred_datetime: data.preferredDateTime || "Not specified",
      order_notes: data.orderNotes || "None",
    };

    try {
      await emailjs.send(SERVICE_ID, CLIENT_TEMPLATE_ID, {
        ...sharedParams,
        to_email: data.email,
        to_name: data.customerName,
      }, { publicKey: PUBLIC_KEY });
      await emailjs.send(SERVICE_ID, ADMIN_TEMPLATE_ID, {
        ...sharedParams,
        to_email: "nielskitchenllc@gmail.com",
        to_name: "Nielskitchen Admin",
        reply_to: data.email,
      }, { publicKey: PUBLIC_KEY });
    } catch (error) {
      console.error("EmailJS error:", error);
    }
  };

  const submitOrder = useMutation({
    mutationFn: async (data: CheckoutFormData) => {
      const response = await apiRequest("POST", "/api/orders", {
        ...data,
        items,
        subtotal,
        customerId: customer?.id ?? null,
      });
      await sendEmails(data);
      return response;
    },
    onSuccess: (_, variables) => {
      try {
        localStorage.setItem("nk_customer_info", JSON.stringify({
          customerName: variables.customerName,
          email: variables.email,
          phone: variables.phone,
        }));
      } catch {}
      setOrderData({
        customerName: variables.customerName,
        phone: variables.phone,
        items: [...items],
        subtotal,
        deliveryDate: variables.preferredDateTime || new Date().toISOString().split("T")[0],
      });
      setLastPhone(variables.phone);
      setSubmitted(true);
      clearCart();
      // Auto-attempt push subscription after a short delay so client can read the invoice first
      setTimeout(async () => {
        if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
        const alreadySubscribed = await isPushSubscribed().catch(() => false);
        if (alreadySubscribed) {
          setPushSubscribed(true);
          return;
        }
        setPushLoading(true);
        try {
          const phone = variables.phone;
          const ok = await subscribeToPush("client", phone).catch(() => false);
          if (ok) setPushSubscribed(true);
        } finally {
          setPushLoading(false);
        }
      }, 1500);
    },
  });

  const onSubmit = (data: CheckoutFormData) => {
    submitOrder.mutate(data);
  };

  const handleClose = () => {
    if (submitted) {
      setSubmitted(false);
      setOrderData(null);
      const saved = (() => {
        try { return JSON.parse(localStorage.getItem("nk_customer_info") || "{}"); }
        catch { return {}; }
      })();
      form.reset({
        customerName: saved.customerName || "",
        email: saved.email || "",
        phone: saved.phone || "",
        deliveryNote: "",
        preferredDateTime: "",
        orderNotes: "",
        paymentConsent: false,
      });
    }
    onOpenChange(false);
  };

  const handlePrint = () => {
    if (invoiceRef.current) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        const styleSheets = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
          .map((el) => el.outerHTML)
          .join("\n");
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Invoice - Niels Kitchen</title>
              ${styleSheets}
              <style>
                * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                body { margin: 0; padding: 20px; background: #0a0a0a !important; }
                @media print { body { background: #0a0a0a !important; } }
              </style>
            </head>
            <body>
              ${invoiceRef.current.outerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        setTimeout(() => { printWindow.focus(); printWindow.print(); }, 800);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className={`bg-[hsl(28_10%_9%)] border-[hsl(35_15%_18%)] max-h-[85vh] sm:max-h-[90vh] overflow-y-auto w-[calc(100%-2rem)] sm:w-full ${submitted ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}>
        {submitted && orderData ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[hsl(145_50%_35%/0.2)] to-[hsl(145_50%_25%/0.1)] flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-[hsl(145_55%_50%)]" />
                </div>
                <div>
                  <h3 className="text-lg font-serif font-bold text-[hsl(40_20%_90%)]">
                    Order Received!
                  </h3>
                  <p className="text-sm text-[hsl(35_10%_55%)]">
                    We'll contact you shortly to confirm.
                  </p>
                </div>
              </div>
              <Button 
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="border-[hsl(42_50%_35%/0.4)] text-[hsl(42_60%_60%)] hover:bg-[hsl(42_50%_25%/0.2)]"
                data-testid="button-print-invoice"
              >
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
            </div>

            <Invoice 
              ref={invoiceRef}
              customerName={orderData.customerName}
              phone={orderData.phone}
              items={orderData.items}
              subtotal={orderData.subtotal}
              deliveryDate={orderData.deliveryDate}
            />

            {pushSupported && !pushSubscribed && (
              <div className="rounded-xl border border-[hsl(42_60%_40%/0.4)] bg-gradient-to-br from-[hsl(42_40%_10%/0.6)] to-[hsl(38_30%_8%/0.6)] p-5 text-center space-y-3">
                <div className="flex justify-center">
                  <div className="h-12 w-12 rounded-full bg-[hsl(42_60%_35%/0.2)] border border-[hsl(42_60%_40%/0.3)] flex items-center justify-center">
                    <Bell className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div>
                  <p className="text-[hsl(40_20%_88%)] font-semibold text-sm">Stay updated on your order</p>
                  <p className="text-xs text-[hsl(35_10%_55%)] mt-1">
                    Allow notifications so we can alert you when your order is confirmed, being prepared, or ready.
                  </p>
                </div>
                <Button
                  onClick={handleNotifyMe}
                  disabled={pushLoading}
                  className="w-full bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold"
                  data-testid="button-notify-me"
                >
                  {pushLoading ? (
                    <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Setting up notifications…</>
                  ) : (
                    <><Bell className="h-4 w-4 mr-2" /> Enable Order Notifications</>
                  )}
                </Button>
              </div>
            )}
            {pushSupported && pushSubscribed && (
              <div className="rounded-xl border border-[hsl(145_50%_35%/0.3)] bg-[hsl(145_50%_8%/0.4)] p-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-[hsl(145_50%_25%/0.2)] flex items-center justify-center shrink-0">
                  <Bell className="h-5 w-5 text-[hsl(145_55%_50%)]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[hsl(145_55%_60%)]">Notifications enabled</p>
                  <p className="text-xs text-[hsl(145_30%_45%)]">You'll be notified when your order status changes.</p>
                </div>
              </div>
            )}

            <div className="flex justify-center pt-2">
              <Button 
                onClick={handleClose} 
                className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)]"
                data-testid="button-close-success"
              >
                Close
              </Button>
            </div>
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

                <div className="pt-4 border-t border-[hsl(35_15%_18%)] space-y-4">
                  <h4 className="font-serif text-lg text-[hsl(40_20%_88%)]">Payment Method</h4>
                  
                  <div className="space-y-3 bg-[hsl(28_12%_10%)] p-4 rounded-md border border-[hsl(35_15%_18%)]">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 border border-[hsl(42_50%_40%)] rounded flex items-center justify-center mt-0.5">
                        <div className="w-2.5 h-2.5 bg-[hsl(42_70%_55%)] rounded-sm" />
                      </div>
                      <div>
                        <p className="font-medium text-[hsl(42_60%_60%)]">Zelle (Manual Payment)</p>
                        <p className="text-sm text-[hsl(35_10%_55%)] mt-1">
                          Send payment to: <span className="text-[hsl(42_50%_65%)] font-medium">nielskitchenllc@gmail.com</span>
                        </p>
                        <p className="text-xs text-[hsl(35_10%_45%)] mt-2">
                          Payments made via Zelle must be completed before service confirmation. Niel's Kitchen will verify all payments manually.
                        </p>
                      </div>
                    </div>
                    
                    <div className="border-t border-[hsl(35_15%_15%)] pt-3">
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 border border-[hsl(35_15%_25%)] rounded flex items-center justify-center mt-0.5">
                        </div>
                        <div>
                          <p className="font-medium text-[hsl(35_10%_55%)]">CashApp</p>
                          <p className="text-xs text-[hsl(35_10%_45%)] mt-1">
                            CashApp details coming soon
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="paymentConsent"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="border-[hsl(42_50%_40%)] data-[state=checked]:bg-[hsl(42_70%_50%)] data-[state=checked]:border-[hsl(42_70%_50%)]"
                            data-testid="checkbox-payment-consent"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-[hsl(38_15%_70%)] text-sm font-normal cursor-pointer">
                            I understand that payment must be completed via Zelle or CashApp before my order is confirmed. I agree to the payment terms.
                          </FormLabel>
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />
                </div>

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

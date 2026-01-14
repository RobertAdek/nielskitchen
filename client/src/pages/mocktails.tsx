import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { MOCKTAILS, MOCKTAIL_SERVING_SIZES, type Mocktail } from "@shared/schema";
import { GlassWater, CheckCircle, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const mocktailRequestSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  eventDate: z.string().min(1, "Event date is required"),
  quantity: z.number().min(1, "Quantity is required"),
  servingSize: z.string().min(1, "Serving size is required"),
  additionalNotes: z.string().optional(),
});

type MocktailRequestFormData = z.infer<typeof mocktailRequestSchema>;

export default function Mocktails() {
  const [selectedMocktail, setSelectedMocktail] = useState<Mocktail | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const form = useForm<MocktailRequestFormData>({
    resolver: zodResolver(mocktailRequestSchema),
    defaultValues: {
      customerName: "",
      email: "",
      phone: "",
      eventDate: "",
      quantity: 1,
      servingSize: "",
      additionalNotes: "",
    },
  });

  const submitRequest = useMutation({
    mutationFn: async (data: MocktailRequestFormData & { mocktailId: string; mocktailName: string }) => {
      return apiRequest("POST", "/api/mocktails", data);
    },
    onSuccess: () => {
      setShowSuccess(true);
      form.reset();
    },
  });

  const onSubmit = (data: MocktailRequestFormData) => {
    if (!selectedMocktail) return;
    submitRequest.mutate({
      ...data,
      mocktailId: selectedMocktail.id,
      mocktailName: selectedMocktail.name,
    });
  };

  const handleCloseDialog = () => {
    setSelectedMocktail(null);
    setShowSuccess(false);
    form.reset();
  };

  return (
    <div className="min-h-screen py-16 md:py-24">
      <div className="container px-4 md:px-6">
        <div className="text-center mb-14 md:mb-20 fade-in">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[hsl(42_50%_40%/0.3)] bg-[hsl(35_30%_15%/0.5)] backdrop-blur-sm mb-8">
            <GlassWater className="h-4 w-4 text-[hsl(42_85%_60%)]" />
            <span className="text-[hsl(40_30%_80%)] text-sm font-medium tracking-wide">Non-Alcoholic</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-6">
            Mocktails & <span className="text-gradient-gold">Specialty Drinks</span>
          </h1>
          <p className="text-[hsl(35_12%_55%)] max-w-2xl mx-auto text-lg">
            Refreshing, beautifully crafted non-alcoholic beverages to complement
            your dining experience. Click on any drink to request it for your event.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {MOCKTAILS.map((drink, index) => (
            <Card
              key={drink.id}
              className="group border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)] hover:border-[hsl(42_50%_35%/0.4)] hover-glow transition-all duration-400 overflow-visible fade-in cursor-pointer"
              style={{ animationDelay: `${index * 0.08}s` }}
              onClick={() => setSelectedMocktail(drink)}
              data-testid={`card-mocktail-${drink.id}`}
            >
              <div className="h-1 bg-gradient-to-r from-[hsl(42_70%_45%/0.3)] via-[hsl(42_80%_55%)] to-[hsl(42_70%_45%/0.3)]" />
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-xl font-semibold text-[hsl(40_20%_90%)] group-hover:text-[hsl(42_70%_65%)] transition-colors duration-300">
                      {drink.name}
                    </h3>
                    <Badge
                      variant="outline"
                      className="border-[hsl(145_40%_35%/0.4)] text-[hsl(145_50%_55%)] bg-[hsl(145_40%_25%/0.15)] shrink-0"
                    >
                      Fresh
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm text-[hsl(35_12%_50%)] font-medium">
                      Ingredients:
                    </p>
                    <ul className="space-y-1.5">
                      {drink.ingredients.map((ingredient, idx) => (
                        <li
                          key={idx}
                          className="text-sm text-[hsl(40_15%_75%)] flex items-start gap-2"
                        >
                          <span className="text-[hsl(42_60%_50%)] mt-1.5 text-[8px]">●</span>
                          <span>{ingredient}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button 
                    className="w-full mt-4 bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMocktail(drink);
                    }}
                    data-testid={`button-request-${drink.id}`}
                  >
                    Request This Drink
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-20 text-center">
          <Card className="inline-block border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)] max-w-lg">
            <CardContent className="p-8">
              <h3 className="font-serif text-xl font-semibold text-[hsl(40_20%_88%)] mb-3">
                Custom Drinks Available
              </h3>
              <p className="text-[hsl(35_10%_50%)] text-sm leading-relaxed">
                Looking for a specific mocktail or want to customize ingredients?
                Contact us to discuss your preferences.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={!!selectedMocktail} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-lg bg-[hsl(20_10%_8%)] border-[hsl(35_15%_18%)]">
          {showSuccess ? (
            <div className="py-8 text-center space-y-6">
              <div className="flex justify-center">
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[hsl(145_50%_35%/0.2)] to-[hsl(145_50%_25%/0.1)] flex items-center justify-center">
                  <CheckCircle className="h-10 w-10 text-[hsl(145_55%_50%)]" />
                </div>
              </div>
              <div className="space-y-3">
                <h2 className="text-2xl font-serif font-bold text-[hsl(40_20%_90%)]">
                  Request Received!
                </h2>
                <p className="text-[hsl(35_10%_55%)]">
                  Thanks for your interest in {selectedMocktail?.name}! We'll contact you shortly to confirm your order.
                </p>
              </div>
              <Button
                onClick={handleCloseDialog}
                className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)]"
                data-testid="button-close-success"
              >
                Close
              </Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl text-[hsl(42_65%_60%)]">
                  Request {selectedMocktail?.name}
                </DialogTitle>
              </DialogHeader>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                            data-testid="input-mocktail-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Email *</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="john@example.com"
                              className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]"
                              {...field}
                              data-testid="input-mocktail-email"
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
                          <FormLabel className="text-[hsl(38_15%_70%)]">Phone *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="(555) 123-4567"
                              className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]"
                              {...field}
                              data-testid="input-mocktail-phone"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="eventDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Event Date *</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)]"
                              {...field}
                              data-testid="input-mocktail-date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Quantity *</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              placeholder="1"
                              className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)]"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                              data-testid="input-mocktail-quantity"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="servingSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[hsl(38_15%_70%)]">Serving Size *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-1 md:grid-cols-2 gap-2"
                          >
                            {MOCKTAIL_SERVING_SIZES.map((size) => (
                              <FormItem
                                key={size.value}
                                className="flex items-center space-x-3 space-y-0"
                              >
                                <FormControl>
                                  <RadioGroupItem
                                    value={size.value}
                                    data-testid={`radio-size-${size.value}`}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal cursor-pointer text-[hsl(40_15%_75%)]">
                                  {size.label}
                                </FormLabel>
                              </FormItem>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="additionalNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[hsl(38_15%_70%)]">Additional Notes</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Any special requests or dietary restrictions..."
                            className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)] resize-none"
                            rows={3}
                            {...field}
                            data-testid="textarea-mocktail-notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold"
                    disabled={submitRequest.isPending}
                    data-testid="button-submit-mocktail"
                  >
                    {submitRequest.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Request"
                    )}
                  </Button>
                </form>
              </Form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

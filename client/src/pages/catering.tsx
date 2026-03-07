import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle, Loader2, ChefHat, Users, Calendar, UtensilsCrossed, Sparkles } from "lucide-react";
import emailjs from "@emailjs/browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  GUEST_RANGES,
  BUDGET_RANGES,
  MEAL_TYPES,
  MAIN_DISH_OPTIONS,
  PROTEIN_OPTIONS,
  SIDE_OPTIONS,
  SAUCE_OPTIONS,
  APPETIZER_OPTIONS,
  DINING_WARE_OPTIONS,
  SERVER_OPTIONS,
  DRINK_OPTIONS,
  KIDS_MEAL_OPTIONS,
} from "@shared/schema";

const cateringFormSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  appointmentDateTime: z.string().min(1, "Appointment date/time is required"),
  eventName: z.string().min(2, "Event name is required"),
  eventLocation: z.string().min(5, "Event location is required"),
  guestEatingTime: z.string().min(1, "Guest eating time is required"),
  eventEndTime: z.string().min(1, "Event end time is required"),
  guestRange: z.string().min(1, "Guest range is required"),
  exactGuests: z.number().min(1, "Number of guests is required"),
  budget: z.string().min(1, "Budget is required"),
  mealType: z.string().min(1, "Meal type is required"),
  mainDishes: z.array(z.string()).min(1, "Select at least one main dish"),
  mainDishOther: z.string().optional(),
  proteins: z.array(z.string()).min(1, "Select at least one protein"),
  sides: z.array(z.string()).min(1, "Select at least one side"),
  sidesOther: z.string().optional(),
  sauces: z.array(z.string()).min(1, "Select at least one sauce"),
  saucesOther: z.string().optional(),
  appetizers: z.array(z.string()).min(1, "Select at least one appetizer"),
  appetizersOther: z.string().optional(),
  needsServers: z.string().min(1, "Please select an option"),
  needsDrinks: z.string().min(1, "Please select an option"),
  diningWare: z.string().min(1, "Dining ware selection is required"),
  dietaryRestrictions: z.string().optional(),
  additionalNotes: z.string().optional(),
  isKidsParty: z.boolean(),
  kidsMeals: z.array(z.string()).optional(),
});

type CateringFormData = z.infer<typeof cateringFormSchema>;

export default function Catering() {
  const [submitted, setSubmitted] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const form = useForm<CateringFormData>({
    resolver: zodResolver(cateringFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      appointmentDateTime: "",
      eventName: "",
      eventLocation: "",
      guestEatingTime: "",
      eventEndTime: "",
      guestRange: "",
      exactGuests: 0,
      budget: "",
      mealType: "",
      mainDishes: [],
      mainDishOther: "",
      proteins: [],
      sides: [],
      sidesOther: "",
      sauces: [],
      saucesOther: "",
      appetizers: [],
      appetizersOther: "",
      needsServers: "",
      needsDrinks: "",
      diningWare: "",
      dietaryRestrictions: "",
      additionalNotes: "",
      isKidsParty: false,
      kidsMeals: [],
    },
  });

  const isKidsParty = form.watch("isKidsParty");

  const sendCateringEmails = async (data: CateringFormData) => {
    const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const CLIENT_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_CLIENT_TEMPLATE_ID;
    const ADMIN_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_ADMIN_TEMPLATE_ID;
    const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!SERVICE_ID || !CLIENT_TEMPLATE_ID || !ADMIN_TEMPLATE_ID || !PUBLIC_KEY) {
      console.warn("EmailJS credentials not configured, skipping email");
      return;
    }

    const customerName = `${data.firstName} ${data.lastName}`;
    const sharedParams = {
      customer_name: customerName,
      customer_email: data.email,
      customer_phone: data.phone,
      event_name: data.eventName,
      event_location: data.eventLocation,
      event_date: data.appointmentDateTime,
      guest_count: data.exactGuests,
      budget: data.budget,
      meal_type: data.mealType,
      main_dishes: data.mainDishes.join(", "),
      proteins: data.proteins.join(", "),
      sides: data.sides.join(", "),
      sauces: data.sauces.join(", "),
      appetizers: data.appetizers.join(", "),
      needs_servers: data.needsServers,
      needs_drinks: data.needsDrinks,
      dining_ware: data.diningWare,
      dietary_restrictions: data.dietaryRestrictions || "None",
      additional_notes: data.additionalNotes || "None",
      is_kids_party: data.isKidsParty ? "Yes" : "No",
      kids_meals: data.kidsMeals?.join(", ") || "N/A",
    };

    try {
      await emailjs.send(SERVICE_ID, CLIENT_TEMPLATE_ID, {
        ...sharedParams,
        to_email: data.email,
        to_name: customerName,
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

  const submitCatering = useMutation({
    mutationFn: async (data: CateringFormData) => {
      const response = await apiRequest("POST", "/api/catering", data);
      await sendCateringEmails(data);
      return response;
    },
    onSuccess: () => {
      setSubmitted(true);
    },
  });

  const onSubmit = (data: CateringFormData) => {
    submitCatering.mutate(data);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)]">
          <CardContent className="py-12 text-center space-y-6">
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
                Thanks! Nielskitchen will contact you shortly to confirm your
                catering request.
              </p>
            </div>
            <Button
              onClick={() => {
                setSubmitted(false);
                setShowForm(false);
                form.reset();
              }}
              className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)]"
              data-testid="button-new-request"
            >
              Submit Another Request
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        {!showForm ? (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10 md:mb-14 fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[hsl(42_50%_40%/0.3)] bg-[hsl(35_30%_15%/0.5)] backdrop-blur-sm mb-6 md:mb-8">
                <ChefHat className="h-4 w-4 text-[hsl(42_85%_60%)]" />
                <span className="text-[hsl(40_30%_80%)] text-sm font-medium tracking-wide">Premium Catering</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-4 md:mb-6">
                Elevate Your <span className="text-gradient-gold">Event</span>
              </h1>
              <p className="text-[hsl(35_12%_55%)] max-w-2xl mx-auto text-base md:text-lg mb-8 md:mb-10">
                From intimate gatherings to grand celebrations, we bring
                exceptional culinary artistry to your special occasions with
                impeccable service.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-6 mb-10 md:mb-14">
              {[
                {
                  icon: Users,
                  title: "Any Size Event",
                  description: "From 10 to 500+ guests",
                },
                {
                  icon: UtensilsCrossed,
                  title: "Full Service",
                  description: "Setup, serving, and cleanup",
                },
                {
                  icon: Sparkles,
                  title: "Custom Menus",
                  description: "Tailored to your preferences",
                },
              ].map((feature, index) => (
                <Card
                  key={index}
                  className="border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)] fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardContent className="p-4 sm:p-8 text-center">
                    <div className="h-10 w-10 sm:h-14 sm:w-14 rounded-full bg-gradient-to-br from-[hsl(42_60%_40%/0.15)] to-[hsl(38_50%_30%/0.1)] flex items-center justify-center mx-auto mb-3 sm:mb-5">
                      <feature.icon className="h-5 w-5 sm:h-7 sm:w-7 text-[hsl(42_70%_58%)]" />
                    </div>
                    <h3 className="font-serif text-sm sm:text-base font-semibold text-[hsl(40_20%_88%)] mb-1 sm:mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[hsl(35_10%_50%)] hidden sm:block">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center">
              <Button
                size="lg"
                className="text-lg px-10 bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold shadow-lg"
                onClick={() => setShowForm(true)}
                data-testid="button-start-catering-request"
              >
                <Calendar className="mr-2 h-5 w-5" />
                Start Catering Request
              </Button>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-3">
                Catering <span className="text-gradient-gold">Request Form</span>
              </h2>
              <p className="text-[hsl(35_12%_55%)]">
                Fill out the form below and we'll get back to you shortly.
              </p>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-8"
              >
                <Card className="border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)]">
                  <CardHeader>
                    <CardTitle className="font-serif text-[hsl(42_65%_60%)] flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Customer Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">First Name *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="John"
                              className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]"
                              {...field}
                              data-testid="input-first-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Last Name *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Doe"
                              className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]"
                              {...field}
                              data-testid="input-last-name"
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
                          <FormLabel className="text-[hsl(38_15%_70%)]">Email *</FormLabel>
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
                              data-testid="input-catering-phone"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card className="border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)]">
                  <CardHeader>
                    <CardTitle className="font-serif text-[hsl(42_65%_60%)] flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Event Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="appointmentDateTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Appointment Date/Time *</FormLabel>
                          <FormControl>
                            <Input
                              type="datetime-local"
                              className="bg-secondary border-input"
                              {...field}
                              data-testid="input-appointment-datetime"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="eventName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name of Event *</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Wedding Reception"
                                className="bg-secondary border-input"
                                {...field}
                                data-testid="input-event-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="eventLocation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Event Location *</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="123 Main St, Houston, TX"
                                className="bg-secondary border-input"
                                {...field}
                                data-testid="input-event-location"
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
                        name="guestEatingTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>What time will guests start eating? *</FormLabel>
                            <FormControl>
                              <Input
                                type="time"
                                className="bg-secondary border-input"
                                {...field}
                                data-testid="input-eating-time"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="eventEndTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>What time does event end? *</FormLabel>
                            <FormControl>
                              <Input
                                type="time"
                                className="bg-secondary border-input"
                                {...field}
                                data-testid="input-end-time"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)]">
                  <CardHeader>
                    <CardTitle className="font-serif text-[hsl(42_65%_60%)] flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Guest Information & Budget
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="guestRange"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Guest Range *</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger
                                  className="bg-secondary border-input"
                                  data-testid="select-guest-range"
                                >
                                  <SelectValue placeholder="Select range" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {GUEST_RANGES.map((range) => (
                                  <SelectItem key={range} value={range}>
                                    {range}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="exactGuests"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Exact Number of Guests *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="75"
                                className="bg-secondary border-input"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(parseInt(e.target.value) || 0)
                                }
                                data-testid="input-exact-guests"
                              />
                            </FormControl>
                            <FormDescription className="text-xs">
                              Note: Less than 50 guests may cost more per person
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="budget"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Budget *</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger
                                  className="bg-secondary border-input"
                                  data-testid="select-budget"
                                >
                                  <SelectValue placeholder="Select budget" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {BUDGET_RANGES.map((range) => (
                                  <SelectItem key={range} value={range}>
                                    {range}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="mealType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Meal Type *</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger
                                  className="bg-secondary border-input"
                                  data-testid="select-meal-type"
                                >
                                  <SelectValue placeholder="Select meal type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {MEAL_TYPES.map((type) => (
                                  <SelectItem key={type} value={type}>
                                    {type}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)]">
                  <CardHeader>
                    <CardTitle className="font-serif text-[hsl(42_65%_60%)] flex items-center gap-2">
                      <UtensilsCrossed className="h-5 w-5" />
                      Menu Selections
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <FormField
                      control={form.control}
                      name="mainDishes"
                      render={() => (
                        <FormItem>
                          <FormLabel>Main Dishes *</FormLabel>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {MAIN_DISH_OPTIONS.map((dish) => (
                              <FormField
                                key={dish}
                                control={form.control}
                                name="mainDishes"
                                render={({ field }) => (
                                  <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(dish)}
                                        onCheckedChange={(checked) => {
                                          const current = field.value || [];
                                          if (checked) {
                                            field.onChange([...current, dish]);
                                          } else {
                                            field.onChange(
                                              current.filter((v) => v !== dish)
                                            );
                                          }
                                        }}
                                        data-testid={`checkbox-main-${dish.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                                      />
                                    </FormControl>
                                    <FormLabel className="text-sm font-normal cursor-pointer">
                                      {dish}
                                    </FormLabel>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                          <FormField
                            control={form.control}
                            name="mainDishOther"
                            render={({ field }) => (
                              <Input
                                placeholder="Other main dish..."
                                className="bg-secondary border-input mt-2"
                                {...field}
                                data-testid="input-main-dish-other"
                              />
                            )}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="proteins"
                      render={() => (
                        <FormItem>
                          <FormLabel>Proteins *</FormLabel>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {PROTEIN_OPTIONS.map((protein) => (
                              <FormField
                                key={protein}
                                control={form.control}
                                name="proteins"
                                render={({ field }) => (
                                  <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(protein)}
                                        onCheckedChange={(checked) => {
                                          const current = field.value || [];
                                          if (checked) {
                                            field.onChange([...current, protein]);
                                          } else {
                                            field.onChange(
                                              current.filter((v) => v !== protein)
                                            );
                                          }
                                        }}
                                        data-testid={`checkbox-protein-${protein.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                                      />
                                    </FormControl>
                                    <FormLabel className="text-sm font-normal cursor-pointer">
                                      {protein}
                                    </FormLabel>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="sides"
                      render={() => (
                        <FormItem>
                          <FormLabel>Sides *</FormLabel>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {SIDE_OPTIONS.map((side) => (
                              <FormField
                                key={side}
                                control={form.control}
                                name="sides"
                                render={({ field }) => (
                                  <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(side)}
                                        onCheckedChange={(checked) => {
                                          const current = field.value || [];
                                          if (checked) {
                                            field.onChange([...current, side]);
                                          } else {
                                            field.onChange(
                                              current.filter((v) => v !== side)
                                            );
                                          }
                                        }}
                                        data-testid={`checkbox-side-${side.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                                      />
                                    </FormControl>
                                    <FormLabel className="text-sm font-normal cursor-pointer">
                                      {side}
                                    </FormLabel>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                          <FormField
                            control={form.control}
                            name="sidesOther"
                            render={({ field }) => (
                              <Input
                                placeholder="Other sides..."
                                className="bg-secondary border-input mt-2"
                                {...field}
                                data-testid="input-sides-other"
                              />
                            )}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="sauces"
                      render={() => (
                        <FormItem>
                          <FormLabel>Sauces *</FormLabel>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {SAUCE_OPTIONS.map((sauce) => (
                              <FormField
                                key={sauce}
                                control={form.control}
                                name="sauces"
                                render={({ field }) => (
                                  <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(sauce)}
                                        onCheckedChange={(checked) => {
                                          const current = field.value || [];
                                          if (checked) {
                                            field.onChange([...current, sauce]);
                                          } else {
                                            field.onChange(
                                              current.filter((v) => v !== sauce)
                                            );
                                          }
                                        }}
                                        data-testid={`checkbox-sauce-${sauce.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                                      />
                                    </FormControl>
                                    <FormLabel className="text-sm font-normal cursor-pointer">
                                      {sauce}
                                    </FormLabel>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                          <FormField
                            control={form.control}
                            name="saucesOther"
                            render={({ field }) => (
                              <Input
                                placeholder="Other sauces..."
                                className="bg-secondary border-input mt-2"
                                {...field}
                                data-testid="input-sauces-other"
                              />
                            )}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="appetizers"
                      render={() => (
                        <FormItem>
                          <FormLabel>First Course Appetizer *</FormLabel>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {APPETIZER_OPTIONS.map((appetizer) => (
                              <FormField
                                key={appetizer}
                                control={form.control}
                                name="appetizers"
                                render={({ field }) => (
                                  <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(appetizer)}
                                        onCheckedChange={(checked) => {
                                          const current = field.value || [];
                                          if (checked) {
                                            field.onChange([...current, appetizer]);
                                          } else {
                                            field.onChange(
                                              current.filter((v) => v !== appetizer)
                                            );
                                          }
                                        }}
                                        data-testid={`checkbox-appetizer-${appetizer.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                                      />
                                    </FormControl>
                                    <FormLabel className="text-sm font-normal cursor-pointer">
                                      {appetizer}
                                    </FormLabel>
                                  </FormItem>
                                )}
                              />
                            ))}
                          </div>
                          <FormField
                            control={form.control}
                            name="appetizersOther"
                            render={({ field }) => (
                              <Input
                                placeholder="Other appetizers..."
                                className="bg-secondary border-input mt-2"
                                {...field}
                                data-testid="input-appetizers-other"
                              />
                            )}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card className="border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)]">
                  <CardHeader>
                    <CardTitle className="font-serif text-[hsl(42_65%_60%)] flex items-center gap-2">
                      <Sparkles className="h-5 w-5" />
                      Service Add-ons
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <FormField
                      control={form.control}
                      name="needsServers"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Do you need servers for your event? *</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="space-y-2"
                            >
                              {SERVER_OPTIONS.map((option) => (
                                <FormItem
                                  key={option.value}
                                  className="flex items-center space-x-3 space-y-0"
                                >
                                  <FormControl>
                                    <RadioGroupItem
                                      value={option.value}
                                      data-testid={`radio-servers-${option.value}`}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal cursor-pointer">
                                    {option.label}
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
                      name="needsDrinks"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Do you need drinks for your event? *</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="space-y-2"
                            >
                              {DRINK_OPTIONS.map((option) => (
                                <FormItem
                                  key={option.value}
                                  className="flex items-center space-x-3 space-y-0"
                                >
                                  <FormControl>
                                    <RadioGroupItem
                                      value={option.value}
                                      data-testid={`radio-drinks-${option.value}`}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal cursor-pointer">
                                    {option.label}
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
                      name="diningWare"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dining Ware *</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="grid grid-cols-1 md:grid-cols-2 gap-3"
                            >
                              {DINING_WARE_OPTIONS.map((option) => (
                                <FormItem
                                  key={option.value}
                                  className="flex items-center space-x-3 space-y-0"
                                >
                                  <FormControl>
                                    <RadioGroupItem
                                      value={option.value}
                                      data-testid={`radio-dining-${option.value}`}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal cursor-pointer">
                                    {option.label}
                                  </FormLabel>
                                </FormItem>
                              ))}
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card className="border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)]">
                  <CardHeader>
                    <CardTitle className="font-serif text-[hsl(42_65%_60%)]">
                      Additional Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="dietaryRestrictions"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Any Allergies/Dietary Restrictions?</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Please list any allergies or dietary requirements..."
                              className="bg-secondary border-input resize-none"
                              rows={3}
                              {...field}
                              data-testid="textarea-dietary"
                            />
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
                          <FormLabel>Anything Else We Should Know?</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Any other special requests or notes..."
                              className="bg-secondary border-input resize-none"
                              rows={3}
                              {...field}
                              data-testid="textarea-additional"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="isKidsParty"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-lg border border-input p-4">
                          <div className="space-y-0.5">
                            <FormLabel>Is this a Kids Party?</FormLabel>
                            <FormDescription>
                              Toggle on to show kids meal options
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-kids-party"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    {isKidsParty && (
                      <FormField
                        control={form.control}
                        name="kidsMeals"
                        render={() => (
                          <FormItem className="slide-up">
                            <FormLabel>Kids Meal Options</FormLabel>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              {KIDS_MEAL_OPTIONS.map((meal) => (
                                <FormField
                                  key={meal}
                                  control={form.control}
                                  name="kidsMeals"
                                  render={({ field }) => (
                                    <FormItem className="flex items-center space-x-2 space-y-0">
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value?.includes(meal)}
                                          onCheckedChange={(checked) => {
                                            const current = field.value || [];
                                            if (checked) {
                                              field.onChange([...current, meal]);
                                            } else {
                                              field.onChange(
                                                current.filter((v) => v !== meal)
                                              );
                                            }
                                          }}
                                          data-testid={`checkbox-kids-${meal.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                                        />
                                      </FormControl>
                                      <FormLabel className="text-sm font-normal cursor-pointer">
                                        {meal}
                                      </FormLabel>
                                    </FormItem>
                                  )}
                                />
                              ))}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </CardContent>
                </Card>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => setShowForm(false)}
                    className="border-primary/50 text-muted-foreground"
                    data-testid="button-back"
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    size="lg"
                    className="px-12 gold-glow"
                    disabled={submitCatering.isPending}
                    data-testid="button-submit-catering"
                  >
                    {submitCatering.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Catering Request"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        )}
      </div>
    </div>
  );
}

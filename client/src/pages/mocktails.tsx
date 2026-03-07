import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import emailjs from "@emailjs/browser";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { MOCKTAILS, type Mocktail } from "@shared/schema";
import { GlassWater, CheckCircle, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const EVENT_TYPES = [
  "Wedding",
  "Birthday Party",
  "Corporate Event",
  "Private Party",
  "Baby Shower",
  "Bridal Shower",
  "Anniversary",
  "Graduation",
  "Holiday Party",
  "Other",
] as const;

const mocktailServiceSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  eventDate: z.string().min(1, "Event date is required"),
  eventStartTime: z.string().min(1, "Start time is required"),
  eventEndTime: z.string().min(1, "End time is required"),
  eventLocation: z.string().min(5, "Event location is required"),
  guestCount: z.number().min(1, "Estimated guest count is required"),
  eventType: z.string().min(1, "Event type is required"),
  preferredMocktails: z.string().optional(),
  specialInstructions: z.string().optional(),
  confirmService: z.boolean().refine((val) => val === true, {
    message: "You must confirm you understand the service terms",
  }),
});

type MocktailServiceFormData = z.infer<typeof mocktailServiceSchema>;

export default function Mocktails() {
  const [selectedMocktail, setSelectedMocktail] = useState<Mocktail | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const form = useForm<MocktailServiceFormData>({
    resolver: zodResolver(mocktailServiceSchema),
    defaultValues: {
      customerName: "",
      email: "",
      phone: "",
      eventDate: "",
      eventStartTime: "",
      eventEndTime: "",
      eventLocation: "",
      guestCount: 50,
      eventType: "",
      preferredMocktails: "",
      specialInstructions: "",
      confirmService: false,
    },
  });

  const sendMocktailEmails = async (data: MocktailServiceFormData & { mocktailName: string }) => {
    const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const CLIENT_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_CLIENT_TEMPLATE_ID;
    const ADMIN_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_ADMIN_TEMPLATE_ID;
    const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!SERVICE_ID || !CLIENT_TEMPLATE_ID || !ADMIN_TEMPLATE_ID || !PUBLIC_KEY) {
      console.warn("EmailJS credentials not configured, skipping email");
      return;
    }

    const sharedParams = {
      customer_name: data.customerName,
      customer_email: data.email,
      customer_phone: data.phone,
      service_type: "Mocktail On-Ground Service",
      event_type: data.eventType,
      event_date: data.eventDate,
      event_time: `${data.eventStartTime} - ${data.eventEndTime}`,
      event_location: data.eventLocation,
      guest_count: data.guestCount,
      preferred_mocktails: data.preferredMocktails || "No preference",
      special_instructions: data.specialInstructions || "None",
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

  const submitRequest = useMutation({
    mutationFn: async (data: MocktailServiceFormData & { mocktailId: string; mocktailName: string }) => {
      const payload = {
        mocktailId: data.mocktailId,
        mocktailName: data.mocktailName,
        customerName: data.customerName,
        email: data.email,
        phone: data.phone,
        eventDate: data.eventDate,
        quantity: data.guestCount,
        servingSize: "full-service",
        additionalNotes: `Event Type: ${data.eventType}\nLocation: ${data.eventLocation}\nTime: ${data.eventStartTime} - ${data.eventEndTime}\nGuests: ${data.guestCount}\nPreferred Mocktails: ${data.preferredMocktails || "No preference"}\nSpecial Instructions: ${data.specialInstructions || "None"}`,
      };
      const response = await apiRequest("POST", "/api/mocktails", payload);
      await sendMocktailEmails({ ...data, mocktailName: data.mocktailName });
      return response;
    },
    onSuccess: () => {
      setShowSuccess(true);
      form.reset();
    },
  });

  const onSubmit = (data: MocktailServiceFormData) => {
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
    <div className="min-h-screen py-10 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-10 md:mb-20 fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[hsl(42_50%_40%/0.3)] bg-[hsl(35_30%_15%/0.5)] backdrop-blur-sm mb-6 md:mb-8">
            <GlassWater className="h-4 w-4 text-[hsl(42_85%_60%)]" />
            <span className="text-[hsl(40_30%_80%)] text-sm font-medium tracking-wide">Non-Alcoholic</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-4 md:mb-6">
            Mocktails & <span className="text-gradient-gold">Specialty Drinks</span>
          </h1>
          <p className="text-[hsl(35_12%_55%)] max-w-3xl mx-auto text-base md:text-lg mb-4 md:mb-6">
            Niel's Kitchen provides full on-ground mocktail and non-alcoholic drink service for your event.
          </p>
          <p className="text-[hsl(40_15%_70%)] max-w-2xl mx-auto text-sm md:text-base">
            Click on any drink to book our complete beverage service for your special occasion.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {MOCKTAILS.map((drink, index) => (
            <Card
              key={drink.id}
              className="group border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)] transition-all duration-400 overflow-visible fade-in cursor-pointer"
              style={{ animationDelay: `${index * 0.08}s` }}
              onClick={() => setSelectedMocktail(drink)}
              data-testid={`card-mocktail-${drink.id}`}
            >
              <div className="h-1 bg-gradient-to-r from-[hsl(42_70%_45%/0.3)] via-[hsl(42_80%_55%)] to-[hsl(42_70%_45%/0.3)]" />
              <CardContent className="p-3 sm:p-6">
                <div className="space-y-2 sm:space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-sm sm:text-xl font-semibold text-[hsl(40_20%_90%)] group-hover:text-[hsl(42_70%_65%)] transition-colors duration-300">
                      {drink.name}
                    </h3>
                    <Badge
                      variant="outline"
                      className="border-[hsl(145_40%_35%/0.4)] text-[hsl(145_50%_55%)] bg-[hsl(145_40%_25%/0.15)] shrink-0 text-[10px] sm:text-xs"
                    >
                      Fresh
                    </Badge>
                  </div>

                  <p className="text-xs sm:text-sm text-[hsl(35_12%_55%)] leading-relaxed hidden sm:block">
                    Premium handcrafted non-alcoholic beverage, professionally prepared and served at your event.
                  </p>

                  <Button 
                    className="w-full mt-2 sm:mt-4 bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold text-xs sm:text-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMocktail(drink);
                    }}
                    data-testid={`button-request-${drink.id}`}
                  >
                    Book Service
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
                Looking for a specific mocktail or want to customize your beverage menu?
                Contact us to discuss your preferences.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={!!selectedMocktail} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] sm:max-h-[90vh] overflow-y-auto bg-[hsl(20_10%_8%)] border-[hsl(35_15%_18%)] w-[calc(100%-2rem)] sm:w-full">
          {showSuccess ? (
            <div className="py-8 text-center space-y-6">
              <div className="flex justify-center">
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[hsl(145_50%_35%/0.2)] to-[hsl(145_50%_25%/0.1)] flex items-center justify-center">
                  <CheckCircle className="h-10 w-10 text-[hsl(145_55%_50%)]" />
                </div>
              </div>
              <div className="space-y-3">
                <h2 className="text-2xl font-serif font-bold text-[hsl(40_20%_90%)]">
                  Service Request Received!
                </h2>
                <p className="text-[hsl(35_10%_55%)]">
                  Thank you for booking our mocktail service! We'll contact you shortly to confirm your event details.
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
                  Book Mocktail Service
                </DialogTitle>
              </DialogHeader>

              <div className="bg-[hsl(35_20%_12%)] border border-[hsl(42_40%_25%/0.3)] rounded-lg p-4 mb-6">
                <p className="text-[hsl(40_20%_75%)] text-sm leading-relaxed">
                  By selecting this service, you are booking Niel's Kitchen as your dedicated drinks team for your event.
                </p>
                <p className="text-[hsl(40_15%_65%)] text-sm leading-relaxed mt-3">
                  We will be fully present on the ground to serve all mocktails and non-alcoholic drinks from the beginning to the end of your event. Our responsibility includes planning, preparing, setting up, and professionally serving drinks throughout the event duration.
                </p>
                <p className="text-[hsl(40_15%_65%)] text-sm leading-relaxed mt-3">
                  Your responsibility is to book and pay for the service. Our responsibility is to ensure that all mocktails and drinks are provided, managed, and served seamlessly on the event day.
                </p>
                <p className="text-[hsl(42_60%_55%)] text-sm font-medium mt-3">
                  All mocktails and drinks for this event will be provided exclusively by Niel's Kitchen.
                </p>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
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
                            data-testid="input-service-name"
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
                              data-testid="input-service-email"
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
                              data-testid="input-service-phone"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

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
                            data-testid="input-service-date"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="eventStartTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Event Start Time *</FormLabel>
                          <FormControl>
                            <Input
                              type="time"
                              className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)]"
                              {...field}
                              data-testid="input-service-start-time"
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
                          <FormLabel className="text-[hsl(38_15%_70%)]">Event End Time *</FormLabel>
                          <FormControl>
                            <Input
                              type="time"
                              className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)]"
                              {...field}
                              data-testid="input-service-end-time"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="eventLocation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[hsl(38_15%_70%)]">Event Location *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Venue name and address"
                            className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]"
                            {...field}
                            data-testid="input-service-location"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="guestCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Estimated Number of Guests *</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              placeholder="50"
                              className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)]"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                              data-testid="input-service-guests"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="eventType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Type of Event *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger 
                                className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)]"
                                data-testid="select-service-event-type"
                              >
                                <SelectValue placeholder="Select event type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-[hsl(25_10%_12%)] border-[hsl(35_15%_20%)]">
                              {EVENT_TYPES.map((type) => (
                                <SelectItem 
                                  key={type} 
                                  value={type}
                                  className="text-[hsl(40_15%_80%)] focus:bg-[hsl(42_40%_20%)] focus:text-[hsl(42_60%_70%)]"
                                >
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

                  <FormField
                    control={form.control}
                    name="preferredMocktails"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[hsl(38_15%_70%)]">Preferred Mocktail Selection (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="List any specific mocktails you'd like us to serve, or leave blank for our recommendation..."
                            className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)] resize-none"
                            rows={3}
                            {...field}
                            data-testid="textarea-service-mocktails"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="specialInstructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[hsl(38_15%_70%)]">Special Instructions or Requests</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Any dietary restrictions, allergies, or special requirements..."
                            className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)] resize-none"
                            rows={3}
                            {...field}
                            data-testid="textarea-service-instructions"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="confirmService"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-lg border border-[hsl(42_40%_25%/0.3)] bg-[hsl(35_20%_12%)] p-4">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="border-[hsl(42_40%_40%)] data-[state=checked]:bg-[hsl(42_70%_50%)] data-[state=checked]:border-[hsl(42_70%_50%)]"
                            data-testid="checkbox-confirm-service"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-[hsl(40_20%_75%)] text-sm font-normal cursor-pointer">
                            I understand that Niel's Kitchen will be responsible for providing and serving all mocktails and non-alcoholic drinks for my event on the selected date.
                          </FormLabel>
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold"
                    disabled={submitRequest.isPending}
                    data-testid="button-submit-service"
                  >
                    {submitRequest.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Service Request"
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

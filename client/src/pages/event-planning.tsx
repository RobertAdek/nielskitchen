import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
import emailjs from "@emailjs/browser";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, Loader2, Users, Calendar, Sparkles, DollarSign, Zap, PartyPopper, Printer } from "lucide-react";
import { EVENT_SERVICES, EVENT_CONTACT_METHODS, EVENT_REFERRAL_SOURCES } from "@shared/schema";
import { EventInvoice } from "@/components/event-invoice";
import eventHeroImg from "@assets/stock_images/elegant_event_setup__291e4f92.jpg";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));

const eventFormSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  email: z.string().email("Valid email is required"),
  dobMonth: z.string().min(1, "Month is required"),
  dobDay: z.string().min(1, "Day is required"),
  eventDate: z.string().min(1, "Event date is required"),
  eventLocation: z.string().min(3, "Event location is required"),
  preferredServingTime: z.string().min(1, "Preferred serving time is required"),
  services: z.array(z.string()).min(1, "Select at least one service"),
  guestCount: z.string().min(1, "Guest count is required"),
  eventType: z.string().min(2, "Event type is required"),
  preferredContact: z.string().min(1, "Select contact preference"),
  depositAgreed: z.boolean().refine((val) => val === true, "You must agree to the deposit requirement"),
  electricalAgreed: z.boolean(),
  socialMediaPermission: z.string().optional(),
  referralSource: z.string().optional(),
  additionalNotes: z.string().optional(),
});

type EventFormData = z.infer<typeof eventFormSchema>;

const highlights = [
  { icon: Users, title: "Any Event Size", description: "From intimate gatherings to grand celebrations" },
  { icon: Calendar, title: "72-Hour Quotes", description: "Quick turnaround on custom event quotes" },
  { icon: DollarSign, title: "$500 Minimum", description: "Premium event service starting at $500" },
  { icon: Zap, title: "On-Site Setup", description: "Full setup with dedicated equipment and staff" },
];

export default function EventPlanning() {
  const [submitted, setSubmitted] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [invoiceData, setInvoiceData] = useState<EventFormData | null>(null);
  const { toast } = useToast();

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      dobMonth: "",
      dobDay: "",
      eventDate: "",
      eventLocation: "",
      preferredServingTime: "",
      services: [],
      guestCount: "",
      eventType: "",
      preferredContact: "",
      depositAgreed: false,
      electricalAgreed: false,
      socialMediaPermission: "",
      referralSource: "",
      additionalNotes: "",
    },
  });

  const sendEventEmails = async (data: EventFormData) => {
    const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const CLIENT_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_CLIENT_TEMPLATE_ID;
    const ADMIN_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_ADMIN_TEMPLATE_ID;
    const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!SERVICE_ID || !CLIENT_TEMPLATE_ID || !ADMIN_TEMPLATE_ID || !PUBLIC_KEY) {
      console.warn("EmailJS credentials not configured, skipping email");
      return;
    }

    const formatTime = (t: string) => {
      if (!t) return "TBD";
      const [h, m] = t.split(":");
      const hour = parseInt(h);
      return `${hour % 12 || 12}:${m} ${hour >= 12 ? "PM" : "AM"}`;
    };

    const sharedParams = {
      customer_name: data.fullName,
      customer_email: data.email,
      customer_phone: data.phone,
      date_of_birth: data.dobMonth && data.dobDay ? `${data.dobMonth} ${data.dobDay}` : "Not provided",
      event_type: data.eventType,
      event_date: data.eventDate,
      event_location: data.eventLocation,
      serving_time: formatTime(data.preferredServingTime),
      guest_count: data.guestCount,
      services_requested: data.services.join(", "),
      preferred_contact: data.preferredContact,
      deposit_agreed: data.depositAgreed ? "Yes" : "No",
      electrical_access: data.electricalAgreed ? "Yes" : "No",
      social_media_permission: data.socialMediaPermission || "Not specified",
      referral_source: data.referralSource || "Not specified",
      additional_notes: data.additionalNotes || "None",
      deposit_amount: "$100",
      event_minimum: "$500",
    };

    try {
      await emailjs.send(SERVICE_ID, CLIENT_TEMPLATE_ID, {
        ...sharedParams,
        to_email: data.email,
        to_name: data.fullName,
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

  const submitEvent = useMutation({
    mutationFn: async (data: EventFormData) => {
      const { dobMonth, dobDay, ...rest } = data;
      const payload = {
        ...rest,
        dateOfBirth: dobMonth && dobDay ? `${dobMonth} ${dobDay}` : null,
      };
      const response = await apiRequest("POST", "/api/event-requests", payload);
      await sendEventEmails(data);
      return response;
    },
    onSuccess: (_, variables) => {
      setInvoiceData(variables);
      setSubmitted(true);
    },
    onError: () => {
      toast({ title: "Something went wrong", description: "Please try again.", variant: "destructive" });
    },
  });

  const onSubmit = (data: EventFormData) => {
    submitEvent.mutate(data);
  };

  const handlePrint = () => {
    const el = document.getElementById("event-invoice-container");
    if (el) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        const styleSheets = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
          .map((node) => node.outerHTML)
          .join("\n");
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Event Booking - Niels Kitchen</title>
              ${styleSheets}
              <style>
                * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                body { margin: 0; padding: 20px; background: #0a0a0a !important; }
                @media print { body { background: #0a0a0a !important; } }
              </style>
            </head>
            <body>
              ${el.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        setTimeout(() => { printWindow.focus(); printWindow.print(); }, 800);
      }
    }
  };

  if (submitted && invoiceData) {
    return (
      <div className="min-h-screen py-10 md:py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-2xl">
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[hsl(145_50%_35%/0.2)] to-[hsl(145_50%_25%/0.1)] flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-[hsl(145_55%_50%)]" />
                </div>
                <div>
                  <h3 className="text-lg font-serif font-bold text-[hsl(40_20%_90%)]" data-testid="text-event-success">
                    Booking Request Received!
                  </h3>
                  <p className="text-sm text-[hsl(35_10%_55%)]">
                    Your custom quote will arrive within 72 hours.
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="border-[hsl(42_50%_35%/0.4)] text-[hsl(42_60%_60%)]"
                data-testid="button-print-event-invoice"
              >
                <Printer className="h-4 w-4 mr-2" />
                Print Invoice
              </Button>
            </div>

            <div id="event-invoice-container">
              <EventInvoice
                fullName={invoiceData.fullName}
                phone={invoiceData.phone}
                email={invoiceData.email || undefined}
                dateOfBirth={invoiceData.dobMonth && invoiceData.dobDay ? `${invoiceData.dobMonth} ${invoiceData.dobDay}` : undefined}
                eventDate={invoiceData.eventDate}
                eventLocation={invoiceData.eventLocation}
                preferredServingTime={invoiceData.preferredServingTime}
                services={invoiceData.services}
                guestCount={invoiceData.guestCount}
                eventType={invoiceData.eventType}
                preferredContact={invoiceData.preferredContact}
                depositAgreed={invoiceData.depositAgreed}
                electricalAgreed={invoiceData.electricalAgreed}
                socialMediaPermission={invoiceData.socialMediaPermission || undefined}
                referralSource={invoiceData.referralSource || undefined}
                additionalNotes={invoiceData.additionalNotes || undefined}
              />
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
              <Button
                onClick={() => {
                  setSubmitted(false);
                  setShowForm(false);
                  setInvoiceData(null);
                  form.reset();
                }}
                className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)]"
                data-testid="button-new-event-request"
              >
                Submit Another Request
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {!showForm ? (
        <>
          <section className="relative min-h-[50vh] md:min-h-[60vh] flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0">
              <img src={eventHeroImg} alt="Elegant event setup" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black" />
            </div>
            <div className="container mx-auto relative z-10 px-4 md:px-6 text-center py-20">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-cream mb-4" data-testid="text-event-title">
                Kids <span className="text-gradient-gold">Party</span>
              </h1>
              <p className="text-[hsl(40_15%_60%)] text-lg max-w-2xl mx-auto mb-8">
                Elevate your events with our exclusive dessert and specialty food stations.
                From mini pancakes to cotton candy, we bring the sweetness to your celebration.
              </p>
              <Button
                size="lg"
                className="bg-gradient-to-r from-[hsl(45_90%_55%)] to-[hsl(42_85%_50%)] text-black font-semibold shadow-lg"
                onClick={() => setShowForm(true)}
                data-testid="button-book-event"
              >
                <PartyPopper className="mr-2 h-5 w-5" />
                Book Your Event
              </Button>
            </div>
          </section>

          <section className="py-14 md:py-24 bg-black">
            <div className="container mx-auto px-4 md:px-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {highlights.map((item, index) => (
                  <Card key={index} className="bg-[hsl(0_0%_7%)] border-[hsl(45_30%_20%/0.3)]" data-testid={`card-highlight-${index}`}>
                    <CardContent className="p-5 md:p-6 text-center">
                      <item.icon className="h-8 w-8 text-gold mx-auto mb-3" />
                      <h3 className="font-serif text-sm md:text-base font-semibold text-cream mb-1">{item.title}</h3>
                      <p className="text-[hsl(40_10%_45%)] text-xs md:text-sm">{item.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          <section className="py-14 md:py-24 bg-[hsl(0_0%_3%)]">
            <div className="container mx-auto px-4 md:px-6">
              <div className="text-center mb-10 md:mb-16">
                <p className="text-gold text-sm font-medium tracking-widest uppercase mb-3">What We Offer</p>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-cream mb-4">
                  Kids <span className="text-gradient-gold">Party</span>
                </h2>
                <p className="text-[hsl(40_10%_50%)] max-w-xl mx-auto">
                  Choose from our curated selection of dessert and food stations to create the perfect event experience.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                {EVENT_SERVICES.map((service, index) => (
                  <Card key={index} className="bg-[hsl(0_0%_7%)] border-[hsl(45_30%_20%/0.3)]" data-testid={`card-event-service-${index}`}>
                    <CardContent className="p-4 md:p-5 text-center">
                      <Sparkles className="h-6 w-6 text-gold mx-auto mb-2" />
                      <p className="font-medium text-cream text-sm md:text-base">{service}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          <section className="py-14 md:py-24 bg-black">
            <div className="container mx-auto px-4 md:px-6">
              <div className="max-w-3xl mx-auto text-center">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-cream mb-4">
                  How It Works
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
                  <div className="space-y-3" data-testid="step-1">
                    <div className="w-12 h-12 rounded-full bg-[hsl(45_90%_55%/0.15)] border border-[hsl(45_90%_55%/0.3)] flex items-center justify-center mx-auto">
                      <span className="text-gold font-serif font-bold text-lg">1</span>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-cream">Submit Your Request</h3>
                    <p className="text-[hsl(40_10%_45%)] text-sm">Fill out our booking form with your event details and preferred services.</p>
                  </div>
                  <div className="space-y-3" data-testid="step-2">
                    <div className="w-12 h-12 rounded-full bg-[hsl(45_90%_55%/0.15)] border border-[hsl(45_90%_55%/0.3)] flex items-center justify-center mx-auto">
                      <span className="text-gold font-serif font-bold text-lg">2</span>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-cream">Receive Your Quote</h3>
                    <p className="text-[hsl(40_10%_45%)] text-sm">We'll send you a custom quote within 72 hours based on your requirements.</p>
                  </div>
                  <div className="space-y-3" data-testid="step-3">
                    <div className="w-12 h-12 rounded-full bg-[hsl(45_90%_55%/0.15)] border border-[hsl(45_90%_55%/0.3)] flex items-center justify-center mx-auto">
                      <span className="text-gold font-serif font-bold text-lg">3</span>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-cream">Enjoy Your Event</h3>
                    <p className="text-[hsl(40_10%_45%)] text-sm">Secure your date with a $100 deposit and let us handle the rest.</p>
                  </div>
                </div>
                <div className="mt-12">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-[hsl(45_90%_55%)] to-[hsl(42_85%_50%)] text-black font-semibold shadow-lg"
                    onClick={() => setShowForm(true)}
                    data-testid="button-book-event-bottom"
                  >
                    <PartyPopper className="mr-2 h-5 w-5" />
                    Book Your Event Now
                  </Button>
                </div>
              </div>
            </div>
          </section>

          <section className="py-14 md:py-24 bg-[hsl(0_0%_3%)]">
            <div className="container mx-auto px-4 md:px-6">
              <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-2xl md:text-3xl font-serif font-bold text-cream mb-4">
                  Looking for Full Catering?
                </h2>
                <p className="text-[hsl(40_10%_50%)] mb-6">
                  We also offer complete catering services for events of all sizes.
                </p>
                <Link href="/catering">
                  <Button variant="outline" size="lg" className="border-[hsl(45_90%_55%/0.4)] text-gold" data-testid="button-view-catering">
                    View Catering Services
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        </>
      ) : (
        <div className="py-10 md:py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="text-3xl md:text-4xl font-serif font-bold mb-3">
                  Event <span className="text-gradient-gold">Booking Form</span>
                </h2>
                <p className="text-[hsl(35_12%_55%)]">
                  Fill out the form below and we'll send you a custom quote within 72 hours.
                </p>
                <p className="text-[hsl(40_10%_40%)] text-sm mt-2">
                  Event minimum is $500. Pricing varies based on service, guest count, and location.
                </p>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  <Card className="border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)]">
                    <CardHeader>
                      <CardTitle className="font-serif text-[hsl(42_65%_60%)] flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Your Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField control={form.control} name="fullName" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Full Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]" {...field} data-testid="input-event-fullname" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Phone Number *</FormLabel>
                          <FormControl>
                            <Input placeholder="(555) 123-4567" className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]" {...field} data-testid="input-event-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Email Address *</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="john@example.com" className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]" {...field} data-testid="input-event-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="preferredContact" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Best Way to Contact You *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)]" data-testid="select-event-contact">
                                <SelectValue placeholder="Select preference" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {EVENT_CONTACT_METHODS.map((method) => (
                                <SelectItem key={method} value={method}>{method}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />

                      <div className="md:col-span-2">
                        <p className="text-[hsl(38_15%_70%)] text-sm font-medium mb-2">Date of Birth (Day &amp; Month) *</p>
                        <div className="grid grid-cols-2 gap-3">
                          <FormField control={form.control} name="dobMonth" render={({ field }) => (
                            <FormItem>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)]" data-testid="select-dob-month">
                                    <SelectValue placeholder="Month" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {MONTHS.map((m) => (
                                    <SelectItem key={m} value={m}>{m}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <FormField control={form.control} name="dobDay" render={({ field }) => (
                            <FormItem>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)]" data-testid="select-dob-day">
                                    <SelectValue placeholder="Day" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {DAYS.map((d) => (
                                    <SelectItem key={d} value={d}>{d}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )} />
                        </div>
                      </div>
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
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField control={form.control} name="eventDate" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[hsl(38_15%_70%)]">Event Date *</FormLabel>
                            <FormControl>
                              <Input type="date" className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)]" {...field} data-testid="input-event-date" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="preferredServingTime" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[hsl(38_15%_70%)]">Preferred Time of Serving *</FormLabel>
                            <FormControl>
                              <Input type="time" className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)]" {...field} data-testid="input-event-time" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </div>
                      <FormField control={form.control} name="eventLocation" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Event Location *</FormLabel>
                          <FormControl>
                            <Input placeholder="123 Main St, City, State" className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]" {...field} data-testid="input-event-location" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField control={form.control} name="guestCount" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[hsl(38_15%_70%)]">Guest Count *</FormLabel>
                            <FormControl>
                              <Input placeholder="75" className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]" {...field} data-testid="input-event-guests" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="eventType" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[hsl(38_15%_70%)]">Event Type / Occasion *</FormLabel>
                            <FormControl>
                              <Input placeholder="Birthday, Wedding, Corporate, etc." className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)]" {...field} data-testid="input-event-type" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)]">
                    <CardHeader>
                      <CardTitle className="font-serif text-[hsl(42_65%_60%)] flex items-center gap-2">
                        <Sparkles className="h-5 w-5" />
                        Choose Your Services *
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <FormField control={form.control} name="services" render={() => (
                        <FormItem>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {EVENT_SERVICES.map((service) => (
                              <FormField key={service} control={form.control} name="services" render={({ field }) => (
                                <FormItem className="flex items-center gap-2 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(service)}
                                      onCheckedChange={(checked) => {
                                        const current = field.value || [];
                                        field.onChange(
                                          checked
                                            ? [...current, service]
                                            : current.filter((s: string) => s !== service)
                                        );
                                      }}
                                      data-testid={`checkbox-service-${service.toLowerCase().replace(/\s+/g, '-')}`}
                                    />
                                  </FormControl>
                                  <FormLabel className="text-[hsl(40_15%_70%)] text-sm font-normal cursor-pointer">{service}</FormLabel>
                                </FormItem>
                              )} />
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </CardContent>
                  </Card>

                  <Card className="border-[hsl(35_15%_18%)] bg-gradient-to-br from-[hsl(28_12%_11%)] to-[hsl(25_10%_9%)]">
                    <CardHeader>
                      <CardTitle className="font-serif text-[hsl(42_65%_60%)] flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        Agreements & Preferences
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <FormField control={form.control} name="depositAgreed" render={({ field }) => (
                        <FormItem className="flex items-start gap-3 space-y-0">
                          <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="checkbox-deposit" />
                          </FormControl>
                          <div>
                            <FormLabel className="text-[hsl(40_15%_70%)] cursor-pointer">
                              I understand a $100 non-refundable deposit is required to reserve my date. An invoice will be sent once all details are confirmed. *
                            </FormLabel>
                            <FormMessage />
                          </div>
                        </FormItem>
                      )} />

                      <FormField control={form.control} name="electricalAgreed" render={({ field }) => (
                        <FormItem className="flex items-start gap-3 space-y-0">
                          <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="checkbox-electrical" />
                          </FormControl>
                          <FormLabel className="text-[hsl(40_15%_70%)] cursor-pointer">
                            Our service requires a dedicated electrical outlet within 10 feet of the setup area (cannot be shared with other devices)
                          </FormLabel>
                        </FormItem>
                      )} />

                      <FormField control={form.control} name="socialMediaPermission" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Do we have your permission to post photos/videos from your event on social media?</FormLabel>
                          <FormControl>
                            <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-6 mt-2">
                              <div className="flex items-center gap-2">
                                <RadioGroupItem value="Yes" id="social-yes" data-testid="radio-social-yes" />
                                <label htmlFor="social-yes" className="text-[hsl(40_15%_70%)] text-sm cursor-pointer">Yes</label>
                              </div>
                              <div className="flex items-center gap-2">
                                <RadioGroupItem value="No" id="social-no" data-testid="radio-social-no" />
                                <label htmlFor="social-no" className="text-[hsl(40_15%_70%)] text-sm cursor-pointer">No</label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                        </FormItem>
                      )} />

                      <FormField control={form.control} name="referralSource" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">How did you hear about us?</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)]" data-testid="select-event-referral">
                                <SelectValue placeholder="Select one" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {EVENT_REFERRAL_SOURCES.map((source) => (
                                <SelectItem key={source} value={source}>{source}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )} />

                      <FormField control={form.control} name="additionalNotes" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[hsl(38_15%_70%)]">Any additional information we should know?</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Special requests, dietary restrictions, setup preferences..."
                              className="bg-[hsl(28_12%_12%)] border-[hsl(35_15%_20%)] text-[hsl(40_15%_85%)] placeholder:text-[hsl(35_10%_40%)] min-h-[100px]"
                              {...field}
                              data-testid="textarea-event-notes"
                            />
                          </FormControl>
                        </FormItem>
                      )} />
                    </CardContent>
                  </Card>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowForm(false)}
                      className="border-[hsl(45_90%_55%/0.3)] text-[hsl(40_15%_65%)]"
                      data-testid="button-back-event"
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      disabled={submitEvent.isPending}
                      className="bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold min-w-[200px]"
                      data-testid="button-submit-event"
                    >
                      {submitEvent.isPending ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</>
                      ) : (
                        "Submit Booking Request"
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

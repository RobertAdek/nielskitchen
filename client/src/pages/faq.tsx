import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    category: "Orders & Delivery",
    questions: [
      {
        question: "How do I place an order?",
        answer: "Simply browse our menu on the home page, add items to your cart, and proceed to checkout. Fill in your details including preferred pickup/delivery date and time, then submit your order. We'll contact you to confirm."
      },
      {
        question: "What are your delivery options?",
        answer: "We offer both pickup and delivery. Delivery availability and fees depend on your location and order size. Please include your address in the delivery note during checkout, and we'll confirm the delivery fee with you."
      },
      {
        question: "How far in advance should I order?",
        answer: "For regular food orders, we recommend ordering at least 24-48 hours in advance. For large orders or catering events, please contact us at least 1-2 weeks ahead to ensure availability."
      },
      {
        question: "Can I modify or cancel my order?",
        answer: "Orders can be modified or cancelled up to 24 hours before the scheduled pickup/delivery time. Please contact us via WhatsApp or phone as soon as possible if you need to make changes."
      }
    ]
  },
  {
    category: "Payment",
    questions: [
      {
        question: "What payment methods do you accept?",
        answer: "We accept payments via Zelle (nielskitchenllc@gmail.com) and CashApp. Payment must be completed before your order is confirmed."
      },
      {
        question: "When do I need to pay?",
        answer: "Payment should be made after you receive order confirmation from us. For catering events, a deposit may be required to secure your booking, with the remaining balance due before the event."
      },
      {
        question: "Do you offer refunds?",
        answer: "Refund policies depend on cancellation timing. Cancellations 72+ hours before: full refund minus processing fees. 24-72 hours: 50% refund. Less than 24 hours: no refund. See our Terms of Service for details."
      }
    ]
  },
  {
    category: "Catering Services",
    questions: [
      {
        question: "What types of events do you cater?",
        answer: "We cater all types of events including weddings, birthday parties, corporate events, baby showers, graduations, holiday parties, and private gatherings of any size."
      },
      {
        question: "How many guests can you serve?",
        answer: "We can accommodate events from intimate dinners (10-20 guests) to large celebrations (200+ guests). Fill out our catering request form with your guest count, and we'll create a customized proposal."
      },
      {
        question: "Do you provide servers and staff?",
        answer: "Yes! We offer professional servers at $15/hour per server. We also provide bartenders for our mocktail services. Let us know your needs in the catering request form."
      },
      {
        question: "Can you accommodate dietary restrictions?",
        answer: "Absolutely. Please inform us of any allergies or dietary restrictions (vegetarian, vegan, gluten-free, halal, etc.) in your request, and we'll customize the menu accordingly."
      },
      {
        question: "Do you provide dining ware and equipment?",
        answer: "Yes, we offer various dining ware options including disposable, standard, and premium options at different price points. Equipment rentals are also available - see our catering form for details."
      }
    ]
  },
  {
    category: "Mocktail Services",
    questions: [
      {
        question: "What is your mocktail service?",
        answer: "Our mocktail service provides premium non-alcoholic beverages for your events. We offer on-ground bar service with professional bartenders who craft signature mocktails for your guests."
      },
      {
        question: "Are your mocktails completely alcohol-free?",
        answer: "Yes, all our mocktails are 100% non-alcoholic. They're perfect for all ages and for guests who prefer not to consume alcohol."
      },
      {
        question: "How do I book mocktail service?",
        answer: "Visit our Mocktails page, browse our signature drinks, and click 'Book Service' on any mocktail. Fill out the service request form with your event details, and we'll get back to you with a quote."
      }
    ]
  },
  {
    category: "Menu & Food",
    questions: [
      {
        question: "What type of cuisine do you serve?",
        answer: "We specialize in premium comfort food and catering dishes, including rice dishes, proteins, soups, small chops, salads, and signature entrees. Our menu features carefully crafted recipes perfect for any celebration."
      },
      {
        question: "What does 'Price on Request' mean?",
        answer: "Items marked 'Price on Request' are typically larger catering portions or customizable dishes. The price depends on quantity, ingredients, and event requirements. Contact us for a personalized quote."
      },
      {
        question: "Can I request custom menu items?",
        answer: "Yes! We love creating custom dishes for special occasions. Let us know your preferences in the order notes or catering request, and we'll work with you to create something special."
      },
      {
        question: "How should I store and reheat the food?",
        answer: "For best results, refrigerate food within 2 hours of delivery. Most dishes can be reheated in the oven at 350°F for 15-20 minutes or in the microwave. Specific instructions will be provided with your order."
      }
    ]
  },
  {
    category: "Contact & Support",
    questions: [
      {
        question: "How can I contact you?",
        answer: "You can reach us via WhatsApp (click the button in our footer), email at nielskitchenllc@gmail.com, or call 317-760-1549. We typically respond within a few hours during business hours."
      },
      {
        question: "What are your business hours?",
        answer: "We accept orders 7 days a week. For same-day or urgent requests, please contact us directly via WhatsApp or phone for the fastest response."
      },
      {
        question: "Do you travel outside your local area?",
        answer: "Yes, we can accommodate events in various locations. Travel fees may apply depending on distance. Please include your event location in your request for an accurate quote."
      }
    ]
  }
];

export default function FAQ() {
  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-4xl">
        <Link href="/">
          <Button variant="ghost" className="mb-8 text-[hsl(42_60%_60%)] hover:text-gold" data-testid="button-back-home">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="text-center mb-12">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-gradient-gold mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-[hsl(40_10%_55%)] max-w-xl mx-auto">
            Find answers to common questions about our services, ordering, and catering
          </p>
        </div>

        <div className="space-y-8">
          {faqs.map((category, categoryIndex) => (
            <div key={categoryIndex} className="space-y-4">
              <h2 className="font-serif text-2xl text-cream border-b border-[hsl(45_20%_15%/0.5)] pb-2">
                {category.category}
              </h2>
              <Accordion type="single" collapsible className="space-y-2">
                {category.questions.map((faq, index) => (
                  <AccordionItem 
                    key={index} 
                    value={`${categoryIndex}-${index}`}
                    className="bg-[hsl(28_12%_9%)] border border-[hsl(35_15%_18%)] rounded-lg px-4"
                  >
                    <AccordionTrigger className="text-left text-cream hover:text-gold hover:no-underline py-4" data-testid={`faq-trigger-${categoryIndex}-${index}`}>
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-[hsl(40_10%_60%)] pb-4">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center bg-[hsl(28_12%_9%)] border border-[hsl(35_15%_18%)] rounded-lg p-8">
          <h3 className="font-serif text-2xl text-cream mb-4">Still Have Questions?</h3>
          <p className="text-[hsl(40_10%_55%)] mb-6">
            Can't find what you're looking for? We're here to help!
          </p>
          <a
            href="https://wa.me/13177601549"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button className="bg-[hsl(145_70%_35%)] hover:bg-[hsl(145_70%_40%)] text-white" data-testid="button-contact-whatsapp">
              Contact Us on WhatsApp
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}

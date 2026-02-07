import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Terms() {
  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-4xl">
        <Link href="/">
          <Button variant="ghost" className="mb-8 text-[hsl(42_60%_60%)] hover:text-gold" data-testid="button-back-home">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <h1 className="font-serif text-4xl md:text-5xl font-bold text-gradient-gold mb-8">
          Terms of Service
        </h1>

        <div className="space-y-8 text-[hsl(40_10%_70%)]">
          <p className="text-sm text-[hsl(40_10%_50%)]">
            Last Updated: January 2026
          </p>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">1. Acceptance of Terms</h2>
            <p>
              By accessing and using Niel's Kitchen services, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">2. Services</h2>
            <p>
              Niel's Kitchen provides catering services, food preparation, mocktail services, and related hospitality services for private events, corporate functions, and special occasions.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">3. Orders & Payments</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>All orders are subject to availability and confirmation by Niel's Kitchen.</li>
              <li>Payment must be made via Zelle or CashApp before service confirmation.</li>
              <li>Payments are manually verified by our team.</li>
              <li>Prices are subject to change without prior notice until an order is confirmed.</li>
              <li>For catering events, a deposit may be required to secure your booking.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">4. Cancellation Policy</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Cancellations made 72+ hours before the event: Full refund minus processing fees.</li>
              <li>Cancellations made 24-72 hours before the event: 50% refund.</li>
              <li>Cancellations made less than 24 hours before the event: No refund.</li>
              <li>Niel's Kitchen reserves the right to cancel orders due to unforeseen circumstances, with a full refund provided.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">5. Delivery & Pickup</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Delivery times are estimates and may vary based on traffic and weather conditions.</li>
              <li>Customer must provide accurate delivery address and contact information.</li>
              <li>Someone must be available to receive the order at the specified time.</li>
              <li>Additional delivery fees may apply based on location and order size.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">6. Food Safety & Allergies</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Customers are responsible for informing us of any food allergies or dietary restrictions.</li>
              <li>While we take precautions, we cannot guarantee a completely allergen-free environment.</li>
              <li>Consume food within the recommended timeframe for food safety.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">7. Catering Services</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Final guest count must be confirmed 48 hours before the event.</li>
              <li>Additional guests beyond the confirmed count may incur extra charges.</li>
              <li>Server fees are charged at $15 per hour per server.</li>
              <li>Equipment and dining ware rentals are subject to additional fees.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">8. Mocktail Services</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Mocktail on-ground services require advance booking.</li>
              <li>Minimum guest count may apply for on-site services.</li>
              <li>All mocktails are non-alcoholic beverages.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">9. Liability</h2>
            <p>
              Niel's Kitchen shall not be liable for any indirect, incidental, or consequential damages arising from the use of our services. Our total liability shall not exceed the amount paid for the specific service in question.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">10. Privacy</h2>
            <p>
              We collect and use your personal information solely for order processing and service delivery. We do not sell or share your information with third parties except as necessary to fulfill your order.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">11. Changes to Terms</h2>
            <p>
              Niel's Kitchen reserves the right to modify these terms at any time. Continued use of our services after changes constitutes acceptance of the new terms.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">12. Contact</h2>
            <p>
              For questions about these Terms of Service, please contact us:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Email: nielskitchenllc@gmail.com</li>
              <li>Phone: 317-760-1549</li>
              <li>WhatsApp: Contact via our website</li>
            </ul>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-[hsl(45_20%_15%/0.3)]">
          <p className="text-[hsl(40_10%_45%)] text-sm text-center">
            By using Niel's Kitchen services, you acknowledge that you have read, understood, and agree to these Terms of Service.
          </p>
        </div>
      </div>
    </div>
  );
}

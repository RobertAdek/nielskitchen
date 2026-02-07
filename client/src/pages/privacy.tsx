import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Privacy() {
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
          Privacy Policy
        </h1>

        <div className="space-y-8 text-[hsl(40_10%_70%)]">
          <p className="text-sm text-[hsl(40_10%_50%)]">
            Last Updated: January 2026
          </p>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">1. Information We Collect</h2>
            <p>
              When you use Niel's Kitchen services, we may collect the following information:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Personal Information:</strong> Name, email address, phone number, and delivery address</li>
              <li><strong>Order Information:</strong> Food selections, dietary preferences, event details, and payment information</li>
              <li><strong>Communication Data:</strong> Messages, inquiries, and feedback you send us</li>
              <li><strong>Technical Data:</strong> Browser type, device information, and IP address for website functionality</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">2. How We Use Your Information</h2>
            <p>We use your information to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Process and fulfill your food orders and catering requests</li>
              <li>Communicate with you about your orders and events</li>
              <li>Send order confirmations and updates</li>
              <li>Improve our services and customer experience</li>
              <li>Respond to your inquiries and provide customer support</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">3. Information Sharing</h2>
            <p>
              We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Service Providers:</strong> With trusted partners who assist in operating our business (payment processors, delivery services)</li>
              <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
              <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">4. Payment Security</h2>
            <p>
              We accept payments via Zelle and CashApp. These payment methods are processed directly through their respective platforms. We do not store your banking or payment card details on our servers.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">5. Data Retention</h2>
            <p>
              We retain your personal information only for as long as necessary to fulfill the purposes outlined in this policy, comply with legal obligations, resolve disputes, and enforce our agreements.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">6. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Access the personal information we hold about you</li>
              <li>Request correction of inaccurate information</li>
              <li>Request deletion of your personal information</li>
              <li>Opt out of marketing communications</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">7. Cookies and Tracking</h2>
            <p>
              Our website may use cookies and similar technologies to enhance your browsing experience. You can control cookie settings through your browser preferences.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">8. Children's Privacy</h2>
            <p>
              Our services are not directed to children under 13 years of age. We do not knowingly collect personal information from children.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">9. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the new policy on our website.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-cream">10. Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy or your personal information, please contact us:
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
            By using Niel's Kitchen services, you acknowledge that you have read and understood this Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

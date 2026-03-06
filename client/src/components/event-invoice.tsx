import { forwardRef } from "react";
import logoImage from "@assets/ChatGPT_Image_Jan_14,_2026,_12_17_50_PM_1768411696856.png";

interface EventInvoiceProps {
  fullName: string;
  phone: string;
  email?: string;
  dateOfBirth?: string;
  eventDate: string;
  eventLocation: string;
  preferredServingTime: string;
  services: string[];
  guestCount: string;
  eventType: string;
  preferredContact: string;
  depositAgreed: boolean;
  electricalAgreed: boolean;
  socialMediaPermission?: string;
  referralSource?: string;
  additionalNotes?: string;
  submittedAt?: string;
}

export const EventInvoice = forwardRef<HTMLDivElement, EventInvoiceProps>(
  (props, ref) => {
    const formatDate = (dateStr: string) => {
      const date = new Date(dateStr);
      const day = date.getDate();
      const month = date.toLocaleString("en-US", { month: "long" });
      const year = date.getFullYear();
      const suffix = day === 1 || day === 21 || day === 31 ? "st" : day === 2 || day === 22 ? "nd" : day === 3 || day === 23 ? "rd" : "th";
      return `${month} ${day}${suffix}, ${year}`;
    };

    const formatTime = (timeStr: string) => {
      if (!timeStr) return "TBD";
      const [hours, minutes] = timeStr.split(":");
      const h = parseInt(hours);
      const ampm = h >= 12 ? "PM" : "AM";
      const displayHour = h % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    };

    const today = props.submittedAt || new Date().toISOString().split("T")[0];

    return (
      <div
        ref={ref}
        className="bg-[hsl(0_0%_4%)] text-[hsl(42_35%_88%)] font-sans relative overflow-hidden"
        style={{ width: "100%", maxWidth: "600px", margin: "0 auto" }}
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-[hsl(42_70%_45%)] to-transparent opacity-30 rounded-bl-full" />
        <div className="absolute bottom-32 right-0 w-32 h-32 bg-gradient-to-tl from-[hsl(42_70%_45%)] to-transparent opacity-20 rounded-tl-full" />

        <div className="absolute top-24 left-4 opacity-30">
          <div className="w-8 h-8 border-2 border-[hsl(42_70%_50%)] rotate-45 transform" />
          <div className="w-6 h-6 border-2 border-[hsl(42_70%_50%)] rotate-45 transform -mt-3 ml-2" />
        </div>

        <div className="relative z-10 p-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl italic text-[hsl(42_70%_55%)]">Event Booking</h1>
              <p className="text-[hsl(42_35%_65%)] text-sm mt-1">Confirmation Receipt</p>
              <div className="w-16 h-0.5 bg-[hsl(42_70%_50%)] mt-2" />
            </div>
            <img
              src={logoImage}
              alt="Niels Kitchen Logo"
              className="w-20 h-20 object-contain"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-[hsl(42_35%_60%)] text-xs uppercase tracking-wider mb-1">Client</p>
              <p className="text-[hsl(42_35%_85%)] font-medium">{props.fullName}</p>
              <p className="text-[hsl(42_35%_70%)] text-sm">{props.phone}</p>
              {props.email && <p className="text-[hsl(42_35%_70%)] text-sm">{props.email}</p>}
              {props.dateOfBirth && (
                <p className="text-[hsl(42_35%_70%)] text-sm">Birthday: {props.dateOfBirth}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-[hsl(42_35%_60%)] text-xs uppercase tracking-wider mb-1">Date Submitted</p>
              <p className="text-[hsl(42_35%_85%)]">{formatDate(today)}</p>
            </div>
          </div>

          <div className="border-t border-b border-[hsl(42_50%_30%)] py-4 mb-6 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[hsl(42_35%_60%)] text-xs uppercase tracking-wider">Event Date</p>
                <p className="text-[hsl(42_35%_85%)] font-medium">{formatDate(props.eventDate)}</p>
              </div>
              <div>
                <p className="text-[hsl(42_35%_60%)] text-xs uppercase tracking-wider">Serving Time</p>
                <p className="text-[hsl(42_35%_85%)] font-medium">{formatTime(props.preferredServingTime)}</p>
              </div>
            </div>
            <div>
              <p className="text-[hsl(42_35%_60%)] text-xs uppercase tracking-wider">Location</p>
              <p className="text-[hsl(42_35%_85%)] font-medium">{props.eventLocation}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[hsl(42_35%_60%)] text-xs uppercase tracking-wider">Event Type</p>
                <p className="text-[hsl(42_35%_85%)] font-medium">{props.eventType}</p>
              </div>
              <div>
                <p className="text-[hsl(42_35%_60%)] text-xs uppercase tracking-wider">Guest Count</p>
                <p className="text-[hsl(42_35%_85%)] font-medium">{props.guestCount}</p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <div className="border-t border-b border-[hsl(42_50%_30%)] py-2 mb-2">
              <div className="grid grid-cols-12 text-sm font-medium text-[hsl(42_35%_75%)]">
                <div className="col-span-1">No</div>
                <div className="col-span-8">Service Selected</div>
                <div className="col-span-3 text-right">Status</div>
              </div>
            </div>

            {props.services.map((service, index) => (
              <div key={index} className="grid grid-cols-12 py-2 text-[hsl(42_35%_85%)]">
                <div className="col-span-1 text-[hsl(42_35%_65%)]">{index + 1}</div>
                <div className="col-span-8">{service}</div>
                <div className="col-span-3 text-right text-[hsl(42_70%_55%)] text-sm">Requested</div>
              </div>
            ))}

            <div className="border-t border-[hsl(42_50%_30%)] mt-4 pt-3 space-y-2">
              <div className="grid grid-cols-12">
                <div className="col-span-6"></div>
                <div className="col-span-3 text-right text-sm text-[hsl(42_35%_65%)]">Services</div>
                <div className="col-span-3 text-right font-semibold text-[hsl(42_35%_85%)]">{props.services.length}</div>
              </div>
              <div className="grid grid-cols-12">
                <div className="col-span-6"></div>
                <div className="col-span-3 text-right text-sm text-[hsl(42_35%_65%)]">Deposit Due</div>
                <div className="col-span-3 text-right font-bold text-[hsl(42_70%_55%)]">$100.00</div>
              </div>
              <div className="grid grid-cols-12">
                <div className="col-span-6"></div>
                <div className="col-span-3 text-right text-sm text-[hsl(42_35%_65%)]">Event Min.</div>
                <div className="col-span-3 text-right font-bold text-[hsl(42_70%_55%)]">$500.00</div>
              </div>
            </div>
          </div>

          <div className="bg-[hsl(42_70%_50%/0.08)] border border-[hsl(42_50%_30%/0.5)] rounded-md p-4 mb-8 space-y-2">
            <p className="text-[hsl(42_70%_55%)] font-semibold text-sm">Payment Information</p>
            <p className="text-[hsl(42_35%_75%)] text-sm">
              A $100 non-refundable deposit is required to reserve your date. Final pricing will be provided in your custom quote within 72 hours.
            </p>
            <div className="pt-2 border-t border-[hsl(42_50%_30%/0.3)]">
              <p className="text-[hsl(42_35%_75%)] text-sm">
                Pay via Zelle: <span className="text-[hsl(42_70%_55%)] font-medium">nielskitchenllc@gmail.com</span>
              </p>
            </div>
          </div>

          {props.additionalNotes && (
            <div className="mb-6">
              <p className="text-[hsl(42_35%_60%)] text-xs uppercase tracking-wider mb-1">Additional Notes</p>
              <p className="text-[hsl(42_35%_80%)] text-sm">{props.additionalNotes}</p>
            </div>
          )}

          <div className="flex justify-between items-end mt-10">
            <div>
              <p className="font-serif text-3xl sm:text-4xl italic text-[hsl(42_70%_55%)]">Thank You</p>
              <p className="text-[hsl(42_35%_65%)] text-sm mt-1">We look forward to your event!</p>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end gap-1 mb-1">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="flex flex-col gap-1">
                    {[...Array(4)].map((_, j) => (
                      <div key={j} className="w-1 h-1 rounded-full bg-[hsl(42_70%_50%)]" />
                    ))}
                  </div>
                ))}
              </div>
              <p className="text-[hsl(42_70%_55%)] font-semibold">Niels Kitchen</p>
              <p className="text-[hsl(42_35%_70%)] text-sm">317-760-1549</p>
              <p className="text-[hsl(42_35%_70%)] text-sm">Event Services</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

EventInvoice.displayName = "EventInvoice";

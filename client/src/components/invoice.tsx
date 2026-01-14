import { forwardRef } from "react";
import logoImage from "@assets/ChatGPT_Image_Jan_14,_2026,_12_17_50_PM_1768411696856.png";
import type { CartItem } from "@shared/schema";

interface InvoiceProps {
  customerName: string;
  phone: string;
  items: CartItem[];
  subtotal: number;
  deliveryDate: string;
  orderDate?: string;
}

export const Invoice = forwardRef<HTMLDivElement, InvoiceProps>(
  ({ customerName, phone, items, subtotal, deliveryDate, orderDate }, ref) => {
    const formatDate = (dateStr: string) => {
      const date = new Date(dateStr);
      const day = date.getDate();
      const month = date.toLocaleString("en-US", { month: "long" });
      const year = date.getFullYear();
      const suffix = day === 1 || day === 21 || day === 31 ? "st" : day === 2 || day === 22 ? "nd" : day === 3 || day === 23 ? "rd" : "th";
      return `${month} ${day}${suffix}, ${year}`;
    };

    const today = orderDate || new Date().toISOString().split("T")[0];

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
              <h1 className="font-serif text-5xl italic text-[hsl(42_70%_55%)]">Invoice</h1>
              <div className="w-16 h-0.5 bg-[hsl(42_70%_50%)] mt-2" />
            </div>
            <img 
              src={logoImage} 
              alt="Niels Kitchen Logo" 
              className="w-20 h-20 object-contain"
            />
          </div>

          <div className="mb-6">
            <p className="text-[hsl(42_35%_80%)]">Invoice To: {customerName}</p>
            {phone && <p className="text-[hsl(42_35%_70%)] text-sm mt-1">Phone: {phone}</p>}
          </div>

          <div className="text-right mb-8">
            <p className="text-[hsl(42_35%_80%)]">{formatDate(today)}</p>
          </div>

          <div className="mb-8">
            <div className="border-t border-b border-[hsl(42_50%_30%)] py-2 mb-2">
              <div className="grid grid-cols-12 text-sm font-medium text-[hsl(42_35%_75%)]">
                <div className="col-span-1">No</div>
                <div className="col-span-5">Description</div>
                <div className="col-span-3 text-center">Price</div>
                <div className="col-span-3 text-center">Qty</div>
              </div>
            </div>

            {items.map((item, index) => (
              <div key={index} className="grid grid-cols-12 py-2 text-[hsl(42_35%_85%)]">
                <div className="col-span-1">{index + 1}</div>
                <div className="col-span-5">{item.foodName} {item.size !== "default" && `(${item.size})`}</div>
                <div className="col-span-3 text-center">${item.price}</div>
                <div className="col-span-3 text-center">{item.quantity}</div>
              </div>
            ))}

            {[...Array(Math.max(0, 6 - items.length))].map((_, index) => (
              <div key={`empty-${index}`} className="grid grid-cols-12 py-2 text-[hsl(42_35%_85%)]">
                <div className="col-span-1">{items.length + index + 1}</div>
                <div className="col-span-5"></div>
                <div className="col-span-3 text-center"></div>
                <div className="col-span-3 text-center"></div>
              </div>
            ))}

            <div className="border-t border-[hsl(42_50%_30%)] mt-4 pt-3">
              <div className="grid grid-cols-12">
                <div className="col-span-6"></div>
                <div className="col-span-3 text-right font-medium text-[hsl(42_35%_75%)]">Subtotal</div>
                <div className="col-span-3 text-center font-bold text-[hsl(42_70%_55%)]">${subtotal}</div>
              </div>
            </div>
          </div>

          <div className="text-center mb-10">
            <p className="text-[hsl(42_35%_80%)]">
              Delivery date: <span className="font-medium">{formatDate(deliveryDate)}</span>
            </p>
          </div>

          <div className="flex justify-between items-end mt-12">
            <div>
              <p className="font-serif text-4xl italic text-[hsl(42_70%_55%)]">Thank You</p>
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
              <p className="text-[hsl(42_35%_70%)] text-sm">CEO</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

Invoice.displayName = "Invoice";

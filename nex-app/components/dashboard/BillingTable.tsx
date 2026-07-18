"use client";

import { useState } from "react";
import { FileDown, Receipt, CreditCard, ExternalLink } from "lucide-react";
import { type InvoiceStatus } from "@/data/mockData";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
}

const statusVariant: Record<InvoiceStatus, "paid" | "pending" | "failed"> = {
  Paid: "paid",
  Pending: "pending",
  Failed: "failed",
};

function fmt(amount: number, currency: string) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, minimumFractionDigits: 2 }).format(amount);
}

// ── Payment method card ───────────────────────────────────────────────────────

function PaymentCard() {
  return (
    <div className="border border-[#E5E5E5] dark:border-[#262626]">
      <div className="px-7 py-5 border-b border-[#E5E5E5] dark:border-[#262626] flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">
          Payment Method
        </p>
        <button className="text-xs font-semibold text-black dark:text-white underline hover:no-underline transition-all">
          Update
        </button>
      </div>
      <div className="px-7 py-6 flex items-center gap-5">
        <div className="w-12 h-8 border border-[#E5E5E5] dark:border-[#262626] flex items-center justify-center">
          <CreditCard size={16} strokeWidth={1.5} className="text-[#6B6B6B] dark:text-[#8A8A8A]" />
        </div>
        <div>
          <p className="text-sm font-semibold text-black dark:text-white">No payment method on file</p>
          <p className="text-xs text-[#6B6B6B] dark:text-[#8A8A8A] mt-0.5">
            Add a card to enable automatic billing
          </p>
        </div>
        <button className="ml-auto flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-black dark:text-white border border-black dark:border-white px-3.5 py-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors shrink-0">
          Add Card
          <ExternalLink size={10} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export function BillingTable() {
  const invoices: Invoice[] = [];
  const [activeFilter, setActiveFilter] = useState<"all" | InvoiceStatus>("all");

  const filtered = activeFilter === "all" ? invoices : invoices.filter((i) => i.status === activeFilter);

  const totalPaid = invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amount, 0);
  const totalOutstanding = invoices.filter((i) => i.status === "Pending").reduce((s, i) => s + i.amount, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-2">
          Payments
        </p>
        <h1 className="text-3xl font-bold text-black dark:text-white">Billing History</h1>
      </div>

      {/* Payment method */}
      <PaymentCard />

      {/* Summary strip */}
      <div className="grid grid-cols-3 border border-[#E5E5E5] dark:border-[#262626] divide-x divide-[#E5E5E5] dark:divide-[#262626]">
        {[
          { label: "Total Invoices", value: invoices.length > 0 ? String(invoices.length) : "0" },
          { label: "Total Paid", value: invoices.length > 0 ? fmt(totalPaid, "INR") : "—" },
          { label: "Outstanding", value: invoices.length > 0 ? fmt(totalOutstanding, "INR") : "—" },
        ].map(({ label, value }) => (
          <div key={label} className="px-7 py-5">
            <p className="text-xs uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-2">{label}</p>
            <p className="text-lg font-bold font-mono text-black dark:text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Invoice section */}
      <div className="border border-[#E5E5E5] dark:border-[#262626]">
        <div className="px-7 py-4 border-b border-[#E5E5E5] dark:border-[#262626] flex flex-wrap items-center justify-between gap-3 bg-[#FAFAFA] dark:bg-[#050505]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">
            Invoices
          </p>
          <div className="flex items-center gap-2">
            {(["all", "Paid", "Pending", "Failed"] as ("all" | InvoiceStatus)[]).map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={cn(
                  "text-xs font-medium px-3 py-1.5 border transition-colors",
                  activeFilter === f
                    ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                    : "text-[#6B6B6B] dark:text-[#8A8A8A] border-[#E5E5E5] dark:border-[#262626] hover:text-black dark:hover:text-white hover:border-black dark:hover:border-white"
                )}
              >
                {f === "all" ? "All" : f}
              </button>
            ))}
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
            <Receipt size={36} strokeWidth={1} className="text-[#C0C0C0] dark:text-[#404040] mb-5" />
            <p className="text-base font-semibold text-black dark:text-white mb-2">No invoices yet</p>
            <p className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A] max-w-xs leading-relaxed">
              Once your subscription is active and billing runs, invoices will appear here automatically.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A]">No {activeFilter.toLowerCase()} invoices.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px]">
              <thead>
                <tr className="border-b border-[#E5E5E5] dark:border-[#262626]">
                  {["Invoice", "Date", "Amount", "Status", ""].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-[#E5E5E5] dark:border-[#262626] last:border-b-0 hover:bg-[#FAFAFA] dark:hover:bg-[#050505] transition-colors">
                    <td className="px-5 py-4"><span className="text-sm font-mono font-semibold text-black dark:text-white">{invoice.invoiceNumber}</span></td>
                    <td className="px-5 py-4"><span className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A] whitespace-nowrap">{invoice.date}</span></td>
                    <td className="px-5 py-4"><span className="text-sm font-mono font-semibold text-black dark:text-white tabular-nums">{fmt(invoice.amount, invoice.currency)}</span></td>
                    <td className="px-5 py-4"><Badge variant={statusVariant[invoice.status]}>{invoice.status}</Badge></td>
                    <td className="px-5 py-4 text-right">
                      {invoice.status !== "Pending" && (
                        <a href="#" id={`dl-${invoice.id}`} onClick={(e) => e.preventDefault()} aria-label={`Download ${invoice.invoiceNumber}`}
                          className="inline-flex items-center justify-center w-8 h-8 border border-[#E5E5E5] dark:border-[#262626] text-[#6B6B6B] dark:text-[#8A8A8A] hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white transition-colors">
                          <FileDown size={13} strokeWidth={1.5} />
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {invoices.length > 0 && (
        <p className="text-xs text-[#6B6B6B] dark:text-[#8A8A8A]">
          Invoices available for download for 24 months.{" "}
          <a href="mailto:billing@nex.io" className="underline hover:text-black dark:hover:text-white transition-colors">Contact billing support</a> for older records.
        </p>
      )}
    </div>
  );
}

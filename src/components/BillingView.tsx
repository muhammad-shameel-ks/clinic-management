import { useEffect, useState } from "react";
import { listInvoices, updateInvoicePayment } from "../db";
import { formatCurrency, formatDate, type Invoice } from "../types";

interface BillingViewProps {
  onNewInvoice: () => void;
  refreshTrigger: number;
  triggerRefresh: () => void;
}

export function BillingView({
  onNewInvoice,
  refreshTrigger,
  triggerRefresh,
}: BillingViewProps) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [activePaymentInvoice, setActivePaymentInvoice] = useState<Invoice | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");

  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    async function loadInvoices() {
      try {
        setLoading(true);
        const list = await listInvoices();
        setInvoices(list);
      } catch (err) {
        console.error("Error loading invoices:", err);
      } finally {
        setLoading(false);
      }
    }
    loadInvoices();
  }, [refreshTrigger]);

  const handleUpdatePayment = async () => {
    if (!activePaymentInvoice) return;
    const paid = parseFloat(paymentAmount);
    if (isNaN(paid) || paid < 0 || paid > activePaymentInvoice.amount) {
      alert("Please enter a valid payment amount between 0 and " + activePaymentInvoice.amount);
      return;
    }

    let status: "Paid" | "Unpaid" | "Partially Paid" = "Partially Paid";
    if (paid === activePaymentInvoice.amount) {
      status = "Paid";
    } else if (paid === 0) {
      status = "Unpaid";
    }

    try {
      await updateInvoicePayment(activePaymentInvoice.id, paid, status);
      setActivePaymentInvoice(null);
      setPaymentAmount("");
      triggerRefresh();
    } catch (e) {
      alert("Failed to update payment: " + String(e));
    }
  };

  const totalBilled = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalCollected = invoices.reduce((sum, inv) => sum + inv.paid_amount, 0);
  const totalOutstanding = totalBilled - totalCollected;

  const filteredInvoices = invoices.filter((inv) => {
    const statusMatch = statusFilter === "all" || inv.status === statusFilter;
    const searchMatch =
      inv.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.treatment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(inv.patient_id).includes(searchQuery);
    return statusMatch && searchMatch;
  });

  return (
    <div className="flex-1 overflow-y-auto px-8 py-6 bg-clinical-50 ">
      {/* View Header */}
      <header className="mb-6 pb-5 border-b border-clinical-200  flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900  uppercase tracking-tight">
            Billing Ledger & Invoices
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track collections, update payment ledgers, and export print receipts.
          </p>
        </div>
        <button onClick={onNewInvoice} className="btn-primary">
          + Record Invoice
        </button>
      </header>

      {/* Financial Metrics Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[
          { label: "Gross Billed", val: formatCurrency(totalBilled), sub: "Total invoiced accounts" },
          { label: "Collected Receipts", val: formatCurrency(totalCollected), sub: "Total paid accounts" },
          { label: "Receivables Outstanding", val: formatCurrency(totalOutstanding), sub: "Total pending balance" },
        ].map((m, idx) => (
          <div key={idx} className="panel p-4">
            <span className="text-[10px] font-bold text-slate-400  uppercase tracking-wider">
              {m.label}
            </span>
            <div className="text-xl font-bold text-slate-900  mt-1.5 font-mono">
              {m.val}
            </div>
            <p className="text-[10px] text-slate-500 mt-1">{m.sub}</p>
          </div>
        ))}
      </section>

      {/* Filter and Search Bar */}
      <section className="panel p-4 mb-6 flex flex-col md:flex-row items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ledger files by patient name, treatment description..."
            className="input-field w-full pl-3"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto overflow-x-auto">
          {["all", "Paid", "Partially Paid", "Unpaid"].map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 border rounded text-xs font-semibold transition cursor-pointer shrink-0 ${
                statusFilter === filter
                  ? "bg-slate-100  text-slate-900  border-clinical-200 "
                  : "border-clinical-200  text-slate-600  hover:bg-slate-50 "
              }`}
            >
              {filter === "all" ? "All Receipts" : filter}
            </button>
          ))}
        </div>
      </section>

      {/* Ledger Records Table */}
      <section className="panel overflow-hidden flex flex-col">
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-xs animate-pulse uppercase tracking-wider font-semibold">
            Updating financials...
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="py-20 text-center text-slate-500 text-xs">
            No bills matching criteria found.
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/50  text-slate-500  font-bold uppercase tracking-wider border-b border-clinical-200 ">
                  <th className="px-6 py-3.5">Invoice Date</th>
                  <th className="px-6 py-3.5">Patient Details</th>
                  <th className="px-6 py-3.5">Treatment Details</th>
                  <th className="px-6 py-3.5">Billed</th>
                  <th className="px-6 py-3.5">Paid</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinical-200 ">
                {filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-slate-50/20  transition-colors duration-100"
                  >
                    <td className="px-6 py-4 font-mono text-slate-500 ">
                      {formatDate(inv.date)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-900 ">{inv.patient_name}</span>
                      <span className="block text-[9px] font-mono text-slate-400 mt-0.5">PT-{1000 + inv.patient_id}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-700  font-medium">
                      {inv.treatment}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-800 ">
                      {formatCurrency(inv.amount)}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-700 ">
                      {formatCurrency(inv.paid_amount)}
                    </td>
                    <td className="px-6 py-4">
                      {inv.status === "Paid" && (
                        <span className="inline-flex px-1.5 py-0.5 text-[9px] font-bold uppercase border border-emerald-200 bg-emerald-50  text-emerald-700  rounded">
                          Paid
                        </span>
                      )}
                      {inv.status === "Partially Paid" && (
                        <span className="inline-flex px-1.5 py-0.5 text-[9px] font-bold uppercase border border-amber-200 bg-amber-50  text-amber-705  rounded">
                          Partial
                        </span>
                      )}
                      {inv.status === "Unpaid" && (
                        <span className="inline-flex px-1.5 py-0.5 text-[9px] font-bold uppercase border border-red-200 bg-red-50  text-red-700  rounded">
                          Unpaid
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                      <button
                        onClick={() => setViewInvoice(inv)}
                        className="p-1.5 border border-clinical-200  rounded bg-white  text-slate-500 hover:border-slate-500 hover:text-slate-800 transition cursor-pointer"
                        title="Print Receipt"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                      </button>

                      {inv.status !== "Paid" && (
                        <button
                          onClick={() => {
                            setActivePaymentInvoice(inv);
                            setPaymentAmount(String(inv.amount));
                          }}
                          className="px-2 py-1 bg-slate-900 hover:bg-slate-800   rounded text-[10px] font-bold text-white  transition cursor-pointer"
                        >
                          Add Pay
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* LOG PAYMENT DIALOG */}
      {activePaymentInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded bg-white  p-6 shadow-xl border border-clinical-200 ">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-900 ">Log Payment Receipt</h3>
            <p className="mt-1 text-xs text-slate-500">
              Record collected payments for patient <span className="font-semibold">{activePaymentInvoice.patient_name}</span>.
            </p>

            <div className="mt-4 space-y-3.5">
              <div className="bg-slate-50  p-3 rounded border border-clinical-200  text-xs flex flex-col gap-1.5">
                <div className="flex justify-between text-slate-500">
                  <span>Gross Cost:</span>
                  <span className="font-bold text-slate-800  font-mono">{formatCurrency(activePaymentInvoice.amount)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Previously Collected:</span>
                  <span className="font-bold text-slate-800  font-mono">{formatCurrency(activePaymentInvoice.paid_amount)}</span>
                </div>
                <div className="flex justify-between text-slate-500 border-t border-slate-200  pt-1.5">
                  <span>Remaining Due:</span>
                  <span className="font-bold text-red-600 font-mono">{formatCurrency(activePaymentInvoice.amount - activePaymentInvoice.paid_amount)}</span>
                </div>
              </div>

              <div>
                <label className="label-title">Collection Amount (₹)</label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="input-field"
                  max={activePaymentInvoice.amount}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setActivePaymentInvoice(null)} className="btn-secondary">
                Dismiss
              </button>
              <button onClick={handleUpdatePayment} className="btn-primary">
                Record Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINT RECEIPT MODAL */}
      {viewInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-955/65 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded bg-white  p-8 shadow-xl border border-clinical-200  flex flex-col">
            
            <div className="border border-clinical-200  p-6 rounded bg-slate-50/50  text-left">
              <div className="flex justify-between items-start border-b border-clinical-200  pb-5 mb-5">
                <div>
                  <h4 className="font-black text-sm text-slate-900  uppercase tracking-tight">SMILECARE DENTAL CLINIC</h4>
                  <p className="text-[10px] text-slate-500 mt-1">12 Park Avenue, Kochi, Kerala, IN</p>
                  <p className="text-[10px] text-slate-500">Contact: accounts@smilecaredental.in</p>
                </div>
                <div className="text-right">
                  <span className="inline-flex rounded border border-slate-300 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider">
                    Official Receipt
                  </span>
                  <p className="text-[10px] text-slate-500 font-mono mt-2">No: REC-2026-{3240 + viewInvoice.id}</p>
                  <p className="text-[10px] text-slate-500 font-mono">Date: {viewInvoice.date}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs mb-5">
                <div>
                  <span className="block text-[9px] text-slate-400 font-bold uppercase">Billed Patient:</span>
                  <span className="font-bold text-slate-900 ">{viewInvoice.patient_name}</span>
                  <span className="block text-[9px] text-slate-500 font-mono mt-0.5">PT ID: PT-{1000 + viewInvoice.patient_id}</span>
                </div>
                <div className="text-right">
                  <span className="block text-[9px] text-slate-400 font-bold uppercase">Payment Status:</span>
                  <span className="font-bold uppercase text-slate-900 ">{viewInvoice.status}</span>
                </div>
              </div>

              <div className="border-t border-b border-clinical-200  py-3 text-xs mb-5">
                <div className="flex justify-between font-bold text-slate-400 mb-2 uppercase text-[9px]">
                  <span>Description</span>
                  <span>Charges</span>
                </div>
                <div className="flex justify-between font-semibold text-slate-800 ">
                  <span>{viewInvoice.treatment}</span>
                  <span className="font-mono">{formatCurrency(viewInvoice.amount)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 items-end text-xs">
                <div className="flex justify-between w-48 text-slate-500">
                  <span>Subtotal:</span>
                  <span className="font-bold font-mono">{formatCurrency(viewInvoice.amount)}</span>
                </div>
                <div className="flex justify-between w-48 text-slate-500 border-b border-clinical-200  pb-1.5">
                  <span>GST Tax (0%):</span>
                  <span className="font-bold font-mono">₹0</span>
                </div>
                <div className="flex justify-between w-48 font-bold text-slate-900  pt-1.5">
                  <span>Total Amount Paid:</span>
                  <span className="font-mono">{formatCurrency(viewInvoice.paid_amount)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setViewInvoice(null)} className="btn-secondary">
                Close Preview
              </button>
              <button onClick={() => window.print()} className="btn-primary">
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useShopStore } from "../../store/useShopStore";
import { formatPKR } from "../../utils/formatCurrency";
import Receipt80mm from "../../components/Receipt80mm";

export default function BillsHistoryPage() {
  const bills = useShopStore((s) => s.bills);

  const [query, setQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedBill, setSelectedBill] = useState(null);

  const filteredBills = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bills.filter((b) => {
      const matchQuery =
        !q ||
        b.billNumber.toLowerCase().includes(q) ||
        (b.customerName || "").toLowerCase().includes(q);
      const matchPay = paymentFilter === "All" || b.paymentMethod === paymentFilter;
      const matchDate =
        !dateFilter || b.date.toLowerCase().includes(dateFilter.toLowerCase());
      return matchQuery && matchPay && matchDate;
    });
  }, [bills, query, paymentFilter, dateFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Bills history</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Search past bills and reprint receipts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Bill # or customer..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] md:col-span-3"
        >
          <option value="All">Payment: All</option>
          <option value="Cash">Cash</option>
          <option value="Card">Card</option>
          <option value="Easypaisa">Easypaisa</option>
          <option value="Udhaar">Udhaar</option>
        </select>

        <input
          type="text"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          placeholder="Date (e.g. 25 Nov)"
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)] md:col-span-3"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
              <th className="px-4 py-3.5 font-semibold">Bill #</th>
              <th className="px-4 py-3.5 font-semibold">Date</th>
              <th className="px-4 py-3.5 font-semibold">Customer</th>
              <th className="px-4 py-3.5 font-semibold">Payment</th>
              <th className="px-4 py-3.5 font-semibold">Items</th>
              <th className="px-4 py-3.5 font-semibold">Total</th>
              <th className="px-4 py-3.5 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {filteredBills.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[var(--text-secondary)]">
                  No bills found for the selected filter.
                </td>
              </tr>
            ) : (
              filteredBills.map((bill) => {
                const itemCount =
                  bill.items?.reduce((sum, i) => sum + i.qty, 0) || 0;
                return (
                  <tr key={bill.id} className="hover:bg-[var(--bg-elevated)]/40">
                    <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                      {bill.billNumber}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)]">
                      {bill.date}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-primary)]">
                      {bill.customerName || "Walk-in"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)]">
                        {bill.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)]">
                      {itemCount} {itemCount === 1 ? "item" : "items"}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                      {formatPKR(bill.total)}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => setSelectedBill(bill)}
                        className="font-semibold text-[#60a5fa] hover:underline"
                      >
                        View &amp; Print
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Receipt80mm bill={selectedBill} onClose={() => setSelectedBill(null)} />
    </div>
  );
}
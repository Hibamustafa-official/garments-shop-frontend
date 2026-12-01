import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useShopStore } from "../../store/useShopStore";
import { formatPKR } from "../../utils/formatCurrency";

export default function CustomerLedgerPage() {
  const { id } = useParams();
  const customers = useShopStore((s) => s.customers);
  const ledgerEntries = useShopStore((s) => s.ledgerEntries);
  const recordCustomerPayment = useShopStore((s) => s.recordCustomerPayment);

  const [selectedCustomerId, setSelectedCustomerId] = useState(
    id || customers[0]?.id || "cust-1"
  );
  const [amount, setAmount] = useState("1500");
  const [method, setMethod] = useState("Cash");
  const [note, setNote] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const activeCustomer = useMemo(
    () =>
      customers.find((c) => String(c.id) === String(selectedCustomerId)) ||
      customers[0] ||
      null,
    [customers, selectedCustomerId]
  );

  const rows = useMemo(() => {
    if (!activeCustomer) return [];
    const list = ledgerEntries.filter(
      (entry) => String(entry.customerId) === String(activeCustomer.id)
    );
    return [...list].reverse();
  }, [ledgerEntries, activeCustomer]);

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!activeCustomer) return;
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg("Enter a valid payment amount greater than 0.");
      return;
    }

    recordCustomerPayment({
      customerId: activeCustomer.id,
      amount: parsedAmount,
      method,
      note: note.trim(),
    });

    setNote("");
    setSuccessMsg(
      `Payment of ${formatPKR(parsedAmount)} recorded for ${activeCustomer.name}.`
    );
  };

  if (!activeCustomer) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 text-xs text-[var(--text-secondary)]">
        No customers available.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            Customer ledger
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Udhaar statement and payment collection.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[var(--text-secondary)]">Customer:</span>
          <select
            value={activeCustomer.id}
            onChange={(e) => {
              setSelectedCustomerId(e.target.value);
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 font-semibold text-[var(--text-primary)]"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              {activeCustomer.name}
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {activeCustomer.phone} · {activeCustomer.code}
            </p>
            <p className="mt-4 text-xs text-[var(--text-secondary)]">
              Current udhaar balance
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-400">
              {formatPKR(activeCustomer.balance)}
            </p>
          </div>

          <form
            onSubmit={handlePaymentSubmit}
            className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5"
          >
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Record payment
            </h3>

            {errorMsg && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {errorMsg}
              </p>
            )}

            {successMsg && (
              <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                {successMsg}
              </p>
            )}

            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Amount (PKR)
              </label>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Payment method
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              >
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Easypaisa">Easypaisa</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Note
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Partial payment"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[var(--accent-primary)] py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Save Payment
            </button>
          </form>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] lg:col-span-8">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                <th className="px-4 py-3.5 font-semibold">Date</th>
                <th className="px-4 py-3.5 font-semibold">Reference</th>
                <th className="px-4 py-3.5 font-semibold">Type</th>
                <th className="px-4 py-3.5 font-semibold">Debit</th>
                <th className="px-4 py-3.5 font-semibold">Credit</th>
                <th className="px-4 py-3.5 font-semibold">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-[var(--text-secondary)]"
                  >
                    No ledger entries yet for {activeCustomer.name}.
                  </td>
                </tr>
              ) : (
                rows.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[var(--bg-elevated)]/40">
                    <td className="px-4 py-3.5 text-[var(--text-secondary)]">
                      {entry.date}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[var(--text-primary)]">
                      {entry.reference}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)]">
                      {entry.type}
                    </td>
                    <td className="px-4 py-3.5 text-amber-400">
                      {entry.debit > 0 ? formatPKR(entry.debit) : "-"}
                    </td>
                    <td className="px-4 py-3.5 text-emerald-400">
                      {entry.credit > 0 ? formatPKR(entry.credit) : "-"}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[var(--text-primary)]">
                      {formatPKR(entry.balance)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
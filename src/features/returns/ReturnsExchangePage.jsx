import { useMemo, useState } from "react";
import { useShopStore } from "../../store/useShopStore";
import { formatPKR } from "../../utils/formatCurrency";

const REASONS = ["Wrong size", "Defective", "Changed mind", "Other"];
const REFUND_TYPES = [
  { id: "cash", label: "Cash refund" },
  { id: "exchange", label: "Exchange item" },
  { id: "credit", label: "Customer credit" },
];

export default function ReturnsExchangePage() {
  const bills = useShopStore((s) => s.bills);
  const processReturn = useShopStore((s) => s.processReturn);

  const [billInput, setBillInput] = useState("#1042");
  const [selectedBillId, setSelectedBillId] = useState("1042");
  const [returnQtys, setReturnQtys] = useState({});
  const [reason, setReason] = useState("Wrong size");
  const [refundType, setRefundType] = useState("cash");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const activeBill = useMemo(
    () => bills.find((b) => String(b.id) === String(selectedBillId)) || bills[0] || null,
    [bills, selectedBillId]
  );

  const handleFindBill = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    const cleaned = billInput.trim().replace(/^#/, "").toLowerCase();
    const found = bills.find(
      (b) =>
        String(b.id).toLowerCase() === cleaned ||
        b.billNumber.replace(/^#/, "").toLowerCase() === cleaned
    );
    if (!found) {
      setErrorMsg("Bill not found. Try #1042 or #1041.");
      return;
    }
    setSelectedBillId(found.id);
    setReturnQtys({});
  };

  const handleQtyChange = (idx, maxReturnable, rawVal) => {
    const val = Math.max(0, Math.min(maxReturnable, Number(rawVal) || 0));
    setReturnQtys((prev) => ({ ...prev, [idx]: val }));
  };

  const selectedReturnItems = useMemo(() => {
    if (!activeBill?.items) return [];
    return activeBill.items
      .map((item, idx) => {
        const alreadyReturned = item.returnedQty || 0;
        const maxReturnable = Math.max(0, item.qty - alreadyReturned);
        const returnQty = Math.min(maxReturnable, Number(returnQtys[idx]) || 0);
        return {
          ...item,
          idx,
          alreadyReturned,
          maxReturnable,
          returnQty,
        };
      })
      .filter((r) => r.returnQty > 0);
  }, [activeBill, returnQtys]);

  const refundTotal = useMemo(
    () => selectedReturnItems.reduce((sum, r) => sum + r.returnQty * r.price, 0),
    [selectedReturnItems]
  );

  const handleProcessReturn = () => {
    setErrorMsg("");
    setStatusMsg("");
    if (!activeBill) return;
    if (selectedReturnItems.length === 0) {
      setErrorMsg("Select at least 1 item quantity to return.");
      return;
    }

    processReturn({
      billId: activeBill.id,
      returnItems: selectedReturnItems,
      refundType,
      reason,
    });

    setReturnQtys({});
    setStatusMsg(
      `Return processed for ${activeBill.billNumber} (${formatPKR(refundTotal)} · ${refundType}). Stock updated.`
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Returns &amp; exchange</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Look up a bill, select items to return or exchange, and update stock.
        </p>
      </div>

      <form
        onSubmit={handleFindBill}
        className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
      >
        <label className="text-xs font-medium text-[var(--text-secondary)]">
          Bill number
        </label>
        <input
          type="text"
          value={billInput}
          onChange={(e) => setBillInput(e.target.value)}
          placeholder="#1042"
          className="w-44 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
        />
        <button
          type="submit"
          className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
        >
          Find Bill
        </button>

        <div className="ml-auto flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span>Quick bills:</span>
          {bills.slice(0, 4).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setBillInput(b.billNumber);
                setSelectedBillId(b.id);
                setReturnQtys({});
                setErrorMsg("");
                setStatusMsg("");
              }}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-primary)] hover:opacity-90"
            >
              {b.billNumber}
            </button>
          ))}
        </div>
      </form>

      {errorMsg && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </p>
      )}

      {statusMsg && (
        <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
          {statusMsg}
        </p>
      )}

      {activeBill && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  Bill {activeBill.billNumber} · {activeBill.customerName || "Walk-in"}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Date: {activeBill.date} · Paid via {activeBill.paymentMethod}
                </p>
              </div>
              <span className="text-xs font-bold text-[#60a5fa]">
                Bill total: {formatPKR(activeBill.total)}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                    <th className="py-2.5 pr-2 font-semibold">Item</th>
                    <th className="px-2 py-2.5 font-semibold">Bought</th>
                    <th className="px-2 py-2.5 font-semibold">Returned</th>
                    <th className="px-2 py-2.5 font-semibold">Price</th>
                    <th className="py-2.5 pl-2 font-semibold">Return qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {activeBill.items?.map((item, idx) => {
                    const alreadyReturned = item.returnedQty || 0;
                    const maxReturnable = Math.max(0, item.qty - alreadyReturned);
                    const currentVal = returnQtys[idx] || 0;

                    return (
                      <tr key={`${item.name}-${idx}`}>
                        <td className="py-3 pr-2">
                          <p className="font-semibold text-[var(--text-primary)]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {item.variantLabel}
                          </p>
                        </td>
                        <td className="px-2 py-3 text-[var(--text-secondary)]">
                          {item.qty}
                        </td>
                        <td className="px-2 py-3 text-[var(--text-secondary)]">
                          {alreadyReturned}
                        </td>
                        <td className="px-2 py-3 text-[var(--text-primary)]">
                          {formatPKR(item.price)}
                        </td>
                        <td className="py-3 pl-2">
                          <input
                            type="number"
                            min="0"
                            max={maxReturnable}
                            disabled={maxReturnable <= 0}
                            value={currentVal}
                            onChange={(e) =>
                              handleQtyChange(idx, maxReturnable, e.target.value)
                            }
                            className="w-16 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-xs text-[var(--text-primary)] disabled:opacity-40"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 lg:col-span-5">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Return details
            </h2>

            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Reason
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="mb-1.5 text-xs text-[var(--text-secondary)]">
                Refund / exchange option
              </p>
              <div className="grid grid-cols-3 gap-2">
                {REFUND_TYPES.map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => setRefundType(rt.id)}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      refundType === rt.id
                        ? "bg-[var(--accent-primary)] text-white"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {rt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 p-3.5 text-xs">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Selected return units</span>
                <span>
                  {selectedReturnItems.reduce((s, r) => s + r.returnQty, 0)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-sm font-bold text-[var(--text-primary)]">
                <span>Refund / adjustment amount</span>
                <span>{formatPKR(refundTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProcessReturn}
              className="w-full rounded-lg bg-[var(--accent-primary)] py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Process return
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
import { formatPKR } from "../utils/formatCurrency";

export default function Receipt80mm({ bill, onClose }) {
  if (!bill) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-2xl">
        <div
          id="receipt-80mm"
          className="mx-auto w-[80mm] max-w-full bg-white p-3 font-mono text-xs text-black"
        >
          <div className="border-b border-dashed border-black pb-2 text-center">
            <p className="text-sm font-bold tracking-wide">GARMENTS SHOP</p>
            <p className="text-[11px]">POS Sales Receipt</p>
            <p className="mt-1 text-[11px]">
              Bill: {bill.billNumber} | {bill.date}
            </p>
            <p className="text-[11px]">Customer: {bill.customerName || "Walk-in"}</p>
          </div>

          <div className="border-b border-dashed border-black py-2">
            {bill.items?.map((item, idx) => (
              <div key={`${item.name}-${idx}`} className="mb-1.5">
                <div className="flex justify-between font-semibold">
                  <span>{item.name}</span>
                  <span>{formatPKR(item.qty * item.price)}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>
                    {item.variantLabel} × {item.qty}
                  </span>
                  <span>@{formatPKR(item.price)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1 border-b border-dashed border-black py-2 text-[11px]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPKR(bill.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Discount</span>
              <span>-{formatPKR(bill.discount || 0)}</span>
            </div>
            <div className="flex justify-between text-xs font-bold">
              <span>Total</span>
              <span>{formatPKR(bill.total)}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment</span>
              <span>{bill.paymentMethod}</span>
            </div>
            {bill.paymentMethod === "Cash" && (
              <>
                <div className="flex justify-between">
                  <span>Cash Received</span>
                  <span>{formatPKR(bill.cashReceived ?? bill.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Change</span>
                  <span>{formatPKR(bill.change ?? 0)}</span>
                </div>
              </>
            )}
          </div>

          <p className="pt-2 text-center text-[11px]">
            Thank you for shopping with us!
          </p>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:opacity-90"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            Print 80mm Receipt
          </button>
        </div>
      </div>
    </div>
  );
}
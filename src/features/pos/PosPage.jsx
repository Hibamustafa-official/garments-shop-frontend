import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Plus, Minus, Trash2, PauseCircle, Printer } from "lucide-react";
import { useShopStore } from "../../store/useShopStore";
import { formatPKR } from "../../utils/formatCurrency";
import Receipt80mm from "../../components/Receipt80mm";

const CATEGORIES = ["All products", "Men", "Women", "Kids"];
const PAYMENTS = ["Cash", "Card", "Easypaisa", "Udhaar"];

export default function PosPage() {
  const searchInputRef = useRef(null);

  const products = useShopStore((s) => s.products);
  const customers = useShopStore((s) => s.customers);
  const cart = useShopStore((s) => s.cart);
  const heldBills = useShopStore((s) => s.heldBills);
  const selectedCustomerId = useShopStore((s) => s.selectedCustomerId);
  const discountInput = useShopStore((s) => s.discountInput);
  const discountType = useShopStore((s) => s.discountType);
  const paymentMethod = useShopStore((s) => s.paymentMethod);
  const lastReceipt = useShopStore((s) => s.lastReceipt);

  const addToCart = useShopStore((s) => s.addToCart);
  const updateCartQty = useShopStore((s) => s.updateCartQty);
  const removeFromCart = useShopStore((s) => s.removeFromCart);
  const setSelectedCustomerId = useShopStore((s) => s.setSelectedCustomerId);
  const setDiscountInput = useShopStore((s) => s.setDiscountInput);
  const setDiscountType = useShopStore((s) => s.setDiscountType);
  const setPaymentMethod = useShopStore((s) => s.setPaymentMethod);
  const holdCurrentBill = useShopStore((s) => s.holdCurrentBill);
  const resumeHeldBill = useShopStore((s) => s.resumeHeldBill);
  const completeSale = useShopStore((s) => s.completeSale);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All products");
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState("");
  const [newCustPhone, setNewCustPhone] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState(null);

  const addCustomer = useShopStore((s) => s.addCustomer);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = category === "All products" || p.category === category;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, query, category]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    const raw = Number(discountInput);
    if (!Number.isFinite(raw) || raw < 0 || subtotal <= 0) return 0;
    if (discountType === "percent") {
      const clamped = Math.min(100, raw);
      return Math.round((subtotal * clamped) / 100);
    }
    return Math.min(subtotal, Math.round(raw));
  }, [discountInput, discountType, subtotal]);

  const totalToPay = Math.max(0, subtotal - discountAmount);
  const totalUnits = cart.reduce((sum, item) => sum + item.qty, 0);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) || null;
  const existingUdhaar = selectedCustomer ? selectedCustomer.balance : 0;
  const newUdhaarBalance =
    paymentMethod === "Udhaar" ? existingUdhaar + totalToPay : existingUdhaar;

  const handleSaveAndPrint = () => {
    setErrorMsg("");
    if (cart.length === 0) {
      setErrorMsg("Cart is empty. Add at least one item.");
      return;
    }
    if (paymentMethod === "Udhaar" && !selectedCustomer) {
      setErrorMsg("Customer is required for Udhaar sale.");
      return;
    }
    if (isSaving) return;

    setIsSaving(true);
    try {
      const saved = completeSale({
        subtotal,
        discountAmount,
        total: totalToPay,
        cashReceived: totalToPay,
      });
      if (saved) {
        setActiveReceipt(saved);
      }
    } catch {
      setErrorMsg("Failed to save bill. Cart is preserved.");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "F2") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "F9") {
        e.preventDefault();
        handleSaveAndPrint();
      } else if (e.key === "Escape") {
        setShowAddCustomer(false);
        setActiveReceipt(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handleQuickAddCustomer = (e) => {
    e.preventDefault();
    if (!newCustName.trim()) return;
    addCustomer({ name: newCustName.trim(), phone: newCustPhone.trim() || "0300 0000000", balance: 0 });
    setNewCustName("");
    setNewCustPhone("");
    setShowAddCustomer(false);
  };

  const nextBillNumber = 1042 + heldBills.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">POS / Billing</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Build a bill, choose payment and print. (F2 Search · F9 Save &amp; Print · Esc Close)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {lastReceipt && (
            <button
              type="button"
              onClick={() => setActiveReceipt(lastReceipt)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Last Receipt ({lastReceipt.billNumber})</span>
            </button>
          )}
          {heldBills.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {heldBills.map((hb) => (
                <button
                  key={hb.id}
                  type="button"
                  onClick={() => resumeHeldBill(hb.id)}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
                >
                  Resume {hb.id} ({hb.customerName})
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 xl:col-span-7">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, SKU or scan barcode"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => searchInputRef.current?.focus()}
              className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Search
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  category === cat
                    ? "bg-[var(--accent-primary)] text-white"
                    : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Available products</h2>
            <span className="text-xs text-[var(--text-secondary)]">
              {filteredProducts.length} results
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredProducts.map((product) => {
              const isOutOfStock = product.stock <= 0;
              const isLowStock = !isOutOfStock && product.stock <= product.lowStockLimit;

              return (
                <div
                  key={product.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {product.name}
                      </p>
                      {isOutOfStock && (
                        <span className="rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold text-rose-400">
                          Out of stock
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                      {product.sku} · {product.category} · {product.size} / {product.color} ·{" "}
                      {isOutOfStock ? (
                        <span className="text-rose-400">0 in stock</span>
                      ) : isLowStock ? (
                        <span className="font-medium text-amber-400">
                          {product.stock} left · Low stock
                        </span>
                      ) : (
                        <span>{product.stock} in stock</span>
                      )}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#60a5fa]">
                      {formatPKR(product.salePrice)}
                    </span>
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => addToCart(product)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                        isOutOfStock
                          ? "cursor-not-allowed bg-slate-700/50 text-slate-400"
                          : "bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-hover)]"
                      }`}
                    >
                      {isOutOfStock ? "Unavailable" : "Add"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-[var(--text-secondary)]">
            Tap Add to add the selected variant to the bill.
          </p>
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Current bill</h2>
            <span className="text-xs text-[var(--text-secondary)]">#{nextBillNumber}</span>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-1 items-center gap-1.5 text-xs">
                <span className="text-[var(--text-secondary)]">Customer:</span>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="bg-transparent font-semibold text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="" className="bg-[var(--bg-card)]">
                    Walk-in (optional)
                  </option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[var(--bg-card)]">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCustomer((v) => !v)}
                className="text-xs font-semibold text-[#60a5fa] hover:underline"
              >
                + Add customer
              </button>
            </div>

            {showAddCustomer && (
              <form onSubmit={handleQuickAddCustomer} className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="Customer name"
                  className="w-1/2 rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  placeholder="Phone"
                  className="w-1/3 rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  className="rounded bg-[var(--accent-primary)] px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  Save
                </button>
              </form>
            )}
          </div>

          <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-3">
            {cart.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-secondary)]">
                No items in current bill. Click Add on a product.
              </p>
            ) : (
              cart.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {item.name} · {item.size}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                      {formatPKR(item.price)} ·{" "}
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="inline-flex items-center gap-0.5 text-rose-400 hover:underline"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Remove</span>
                      </button>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs hover:bg-[var(--bg-elevated)]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-xs font-semibold">{item.qty}</span>
                      <button
                        type="button"
                        disabled={item.qty >= item.maxStock}
                        onClick={() => updateCartQty(item.key, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs hover:bg-[var(--bg-elevated)] disabled:opacity-40"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="w-20 text-right text-xs font-bold text-[var(--text-primary)]">
                      {formatPKR(item.price * item.qty)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[var(--text-secondary)]">Discount:</span>
              <input
                type="number"
                min="0"
                max={discountType === "percent" ? 100 : subtotal}
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className="w-20 rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1 text-xs font-semibold text-[var(--text-primary)]"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setDiscountType(discountType === "amount" ? "percent" : "amount")
              }
              className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {discountType === "amount" ? "PKR / %" : "% / PKR"}
            </button>
          </div>

          <div className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 p-3.5 text-xs">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Subtotal</span>
              <span>{formatPKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Discount</span>
              <span>-{formatPKR(discountAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-sm font-bold text-[var(--text-primary)]">
              <span>Total to pay</span>
              <span>{formatPKR(totalToPay)}</span>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
              Payment method
            </p>
            <div className="grid grid-cols-4 gap-2">
              {PAYMENTS.map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`rounded-lg py-2 text-xs font-semibold transition ${
                    paymentMethod === method
                      ? "bg-[var(--accent-primary)] text-white"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 p-3 text-xs">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Existing udhaar</span>
              <span>{formatPKR(existingUdhaar)}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>This credit sale</span>
              <span>{formatPKR(paymentMethod === "Udhaar" ? totalToPay : 0)}</span>
            </div>
            <div className="flex justify-between font-bold text-[var(--text-primary)]">
              <span>New balance</span>
              <span>{formatPKR(newUdhaarBalance)}</span>
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {errorMsg}
            </p>
          )}

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={holdCurrentBill}
              disabled={cart.length === 0}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90 disabled:opacity-40"
            >
              <PauseCircle className="h-3.5 w-3.5" />
              <span>Hold</span>
            </button>
            <button
              type="button"
              onClick={handleSaveAndPrint}
              disabled={isSaving || cart.length === 0}
              className="col-span-2 rounded-lg bg-[var(--accent-primary)] py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save and Print"}
            </button>
          </div>

          <p className="text-center text-[11px] text-[var(--text-secondary)]">
            {totalUnits} units · {paymentMethod} sale · Receipt opens after save
          </p>
        </div>
      </div>

      <Receipt80mm bill={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </div>
  );
}
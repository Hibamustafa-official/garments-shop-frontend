import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { useShopStore } from "../../store/useShopStore";
import { formatPKR } from "../../utils/formatCurrency";

export default function CustomersPage() {
  const customers = useShopStore((s) => s.customers);
  const addCustomer = useShopStore((s) => s.addCustomer);
  const updateCustomer = useShopStore((s) => s.updateCustomer);

  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [openingBalance, setOpeningBalance] = useState("0");
  const [errorMsg, setErrorMsg] = useState("");

  const filteredCustomers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [customers, query]);

  const openAddForm = () => {
    setEditingId(null);
    setName("");
    setPhone("");
    setOpeningBalance("0");
    setErrorMsg("");
    setShowForm(true);
  };

  const openEditForm = (cust) => {
    setEditingId(cust.id);
    setName(cust.name);
    setPhone(cust.phone);
    setOpeningBalance(String(cust.balance));
    setErrorMsg("");
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!name.trim()) {
      setErrorMsg("Customer name is required.");
      return;
    }

    if (editingId) {
      updateCustomer(editingId, {
        name: name.trim(),
        phone: phone.trim() || "0300 0000000",
      });
    } else {
      addCustomer({
        name: name.trim(),
        phone: phone.trim() || "0300 0000000",
        balance: Number(openingBalance) || 0,
      });
    }

    setShowForm(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Customers</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Customer list and quick access to udhaar ledgers.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
        >
          + Add Customer
        </button>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, phone or code..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {editingId ? "Edit customer" : "Add new customer"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Close
            </button>
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {errorMsg}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Customer name"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300 1234567"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            {!editingId && (
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                  Opening balance (PKR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              {editingId ? "Update Customer" : "Save Customer"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredCustomers.map((cust) => (
          <div
            key={cust.id}
            className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  {cust.name}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {cust.phone} · {cust.code}
                </p>
              </div>

              <div className="text-right">
                <p
                  className={`text-sm font-bold ${
                    cust.balance > 0 ? "text-amber-400" : "text-emerald-400"
                  }`}
                >
                  {formatPKR(cust.balance)}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Customer balance
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
              <Link
                to={`/customers/${cust.id}/ledger`}
                className="font-semibold text-[#60a5fa] hover:underline"
              >
                View ledger
              </Link>
              <button
                type="button"
                onClick={() => openEditForm(cust)}
                className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
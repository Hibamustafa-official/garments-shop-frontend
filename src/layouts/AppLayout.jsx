import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Receipt,
  RotateCcw,
  Users,
  BookOpen,
  Truck,
  PackagePlus,
  Wallet,
  BarChart3,
  ShieldCheck,
  Moon,
  Sun,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/pos", icon: LayoutDashboard, active: false },
  { label: "POS / Billing", to: "/pos", icon: ShoppingCart, active: true },
  { label: "Products", to: "/products", icon: Package, active: true },
  { label: "Bills History", to: "/bills", icon: Receipt, active: true },
  { label: "Returns / Exchange", to: "/returns", icon: RotateCcw, active: true },
  { label: "Customers", to: "/customers", icon: Users, active: true },
  { label: "Customer Ledger", to: "/customers/cust-1/ledger", icon: BookOpen, active: true },
  { label: "Suppliers", to: "/pos", icon: Truck, active: false },
  { label: "Purchases", to: "/pos", icon: PackagePlus, active: false },
  { label: "Expenses", to: "/pos", icon: Wallet, active: false },
  { label: "Reports", to: "/pos", icon: BarChart3, active: false },
  { label: "Users & Roles", to: "/pos", icon: ShieldCheck, active: false },
];

export default function AppLayout() {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <aside className="flex w-60 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)]">
        <div className="border-b border-[var(--border-subtle)] px-5 py-4">
          <p className="text-base font-bold tracking-tight text-[var(--text-primary)]">
            Garments Shop
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Management System
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === "/pos" && item.label === "POS / Billing"}
                className={({ isActive }) => {
                  const highlight = item.active && isActive;
                  return [
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition",
                    highlight
                      ? "bg-[var(--accent-primary)] text-white"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]",
                  ].join(" ");
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-6">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            DevStackVibes · Garments Shop POS
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-elevated)]"
          >
            {theme === "dark" ? (
              <>
                <Moon className="h-3.5 w-3.5 text-[#60a5fa]" />
                <span>Dark</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Light</span>
              </>
            )}
          </button>
        </header>

        <main className="min-w-0 flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
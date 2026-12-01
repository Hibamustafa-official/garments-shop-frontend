import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { useShopStore } from "../../store/useShopStore";
import { formatPKR } from "../../utils/formatCurrency";

const PAGE_SIZE = 6;

export default function ProductsListPage() {
  const navigate = useNavigate();
  const products = useShopStore((s) => s.products);

  const [rawSearch, setRawSearch] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [size, setSize] = useState("All");
  const [color, setColor] = useState("All");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(rawSearch);
      setPage(1);
    }, 200);
    return () => clearTimeout(timer);
  }, [rawSearch]);

  const sizes = useMemo(
    () => ["All", ...new Set(products.map((p) => p.size).filter(Boolean))],
    [products]
  );
  const colors = useMemo(
    () => ["All", ...new Set(products.map((p) => p.color).filter(Boolean))],
    [products]
  );

  const stats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.stock > 0).length;
    const lowStock = products.filter(
      (p) => p.stock > 0 && p.stock <= p.lowStockLimit
    ).length;
    const outOfStock = products.filter((p) => p.stock <= 0).length;
    return { total, inStock, lowStock, outOfStock };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchCat = category === "All" || p.category === category;
      const matchSize = size === "All" || p.size === size;
      const matchColor = color === "All" || p.color === color;
      return matchSearch && matchCat && matchSize && matchColor;
    });
  }, [products, search, category, size, color]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const startIdx = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(filtered.length, currentPage * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Products</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Manage stock, prices and product variants.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={rawSearch}
            onChange={(e) => setRawSearch(e.target.value)}
            placeholder="Search name or SKU..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] md:col-span-2"
        >
          <option value="All">Category: All</option>
          <option value="Men">Men</option>
          <option value="Women">Women</option>
          <option value="Kids">Kids</option>
        </select>

        <select
          value={size}
          onChange={(e) => {
            setSize(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] md:col-span-2"
        >
          {sizes.map((s) => (
            <option key={s} value={s}>
              {s === "All" ? "Size: All" : s}
            </option>
          ))}
        </select>

        <select
          value={color}
          onChange={(e) => {
            setColor(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] md:col-span-2"
        >
          {colors.map((c) => (
            <option key={c} value={c}>
              {c === "All" ? "Color: All" : c}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => navigate("/products/new")}
          className="rounded-lg bg-[var(--accent-primary)] px-3 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] md:col-span-1"
        >
          + Add Product
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <p className="text-xs text-[var(--text-secondary)]">Total products</p>
          <p className="mt-1.5 text-2xl font-bold text-[var(--text-primary)]">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <p className="text-xs text-[var(--text-secondary)]">In stock</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-400">
            {stats.inStock}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <p className="text-xs text-[var(--text-secondary)]">Low stock</p>
          <p className="mt-1.5 text-2xl font-bold text-amber-400">
            {stats.lowStock}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <p className="text-xs text-[var(--text-secondary)]">Out of stock</p>
          <p className="mt-1.5 text-2xl font-bold text-rose-400">
            {stats.outOfStock}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
              <th className="px-4 py-3.5 font-semibold">Product name</th>
              <th className="px-4 py-3.5 font-semibold">SKU</th>
              <th className="px-4 py-3.5 font-semibold">Category</th>
              <th className="px-4 py-3.5 font-semibold">Size / Color</th>
              <th className="px-4 py-3.5 font-semibold">Sale price</th>
              <th className="px-4 py-3.5 font-semibold">Stock</th>
              <th className="px-4 py-3.5 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-[var(--text-secondary)]"
                >
                  No products found matching your filters.
                </td>
              </tr>
            ) : (
              paginated.map((item) => {
                const isLow = item.stock > 0 && item.stock <= item.lowStockLimit;
                return (
                  <tr key={item.id} className="hover:bg-[var(--bg-elevated)]/40">
                    <td className="px-4 py-3.5 font-medium text-[var(--text-primary)]">
                      {item.name}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)]">
                      {item.sku}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)]">
                      {item.category}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-secondary)]">
                      {item.size} / {item.color}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-primary)]">
                      {formatPKR(item.salePrice)}
                    </td>
                    <td className="px-4 py-3.5">
                      {isLow ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-amber-400">
                          <span>{item.stock}</span>
                          <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px]">
                            Low stock
                          </span>
                        </span>
                      ) : (
                        <span className="text-[var(--text-primary)]">
                          {item.stock}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/products/${item.id}/edit`)}
                        className="font-semibold text-[#60a5fa] hover:underline"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-3 text-xs text-[var(--text-secondary)]">
          <span>
            Showing {startIdx}-{endIdx} of {filtered.length} products
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-primary)] disabled:opacity-40"
            >
              Previous
            </button>
            <span className="rounded bg-[var(--accent-primary)] px-2.5 py-1 font-semibold text-white">
              {currentPage}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-primary)] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
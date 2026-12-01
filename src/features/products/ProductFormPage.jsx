import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useShopStore } from "../../store/useShopStore";

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const products = useShopStore((s) => s.products);
  const addProduct = useShopStore((s) => s.addProduct);
  const updateProduct = useShopStore((s) => s.updateProduct);

  const existingProduct = isEditMode
    ? products.find((p) => String(p.id) === String(id))
    : null;

  const [name, setName] = useState(existingProduct?.name || "");
  const [sku, setSku] = useState(existingProduct?.sku || "");
  const [category, setCategory] = useState(existingProduct?.category || "Men");
  const [brand, setBrand] = useState(existingProduct?.brand || "Local collection");
  const [size, setSize] = useState(existingProduct?.size || "M");
  const [color, setColor] = useState(existingProduct?.color || "White");
  const [buyPrice, setBuyPrice] = useState(
    existingProduct ? String(existingProduct.buyPrice) : "1800"
  );
  const [salePrice, setSalePrice] = useState(
    existingProduct ? String(existingProduct.salePrice) : "2500"
  );
  const [stock, setStock] = useState(
    existingProduct ? String(existingProduct.stock) : "10"
  );
  const [lowStockLimit, setLowStockLimit] = useState(
    existingProduct ? String(existingProduct.lowStockLimit) : "5"
  );
  const [variants, setVariants] = useState(
    existingProduct?.variants?.length
      ? existingProduct.variants
      : [{ id: "var-1", size: "M", color: "White", sku: "SH-001-M-W", stock: 10 }]
  );
  const [errorMsg, setErrorMsg] = useState("");

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        id: `var-${Date.now()}`,
        size: "L",
        color: "Black",
        sku: `${sku || "SKU"}-L-BLK`,
        stock: 5,
      },
    ]);
  };

  const handleVariantChange = (varId, field, value) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === varId ? { ...v, [field]: value } : v))
    );
  };

  const handleRemoveVariant = (varId) => {
    setVariants((prev) =>
      prev.length > 1 ? prev.filter((v) => v.id !== varId) : prev
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim() || !sku.trim()) {
      setErrorMsg("Product name and SKU / Barcode are required.");
      return;
    }

    const parsedBuy = Number(buyPrice);
    const parsedSale = Number(salePrice);
    const parsedStock = Number(stock);
    const parsedLow = Number(lowStockLimit);

    if (
      !Number.isFinite(parsedBuy) ||
      parsedBuy < 0 ||
      !Number.isFinite(parsedSale) ||
      parsedSale <= 0 ||
      !Number.isFinite(parsedStock) ||
      parsedStock < 0
    ) {
      setErrorMsg("Please enter valid non-negative prices and stock numbers.");
      return;
    }

    const payload = {
      name: name.trim(),
      sku: sku.trim(),
      category,
      brand: brand.trim() || "Local collection",
      size: size.trim() || "M",
      color: color.trim() || "White",
      buyPrice: parsedBuy,
      salePrice: parsedSale,
      stock: parsedStock,
      lowStockLimit: Number.isFinite(parsedLow) && parsedLow >= 0 ? parsedLow : 5,
      variants,
    };

    if (isEditMode && existingProduct) {
      updateProduct(existingProduct.id, payload);
    } else {
      addProduct(payload);
    }

    navigate("/products");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            {isEditMode ? "Edit product" : "Add product"}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Create or update a garment item, pricing and variants.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            Save Product
          </button>
        </div>
      </div>

      {errorMsg && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 lg:col-span-6">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">Basic info</h2>

          <div>
            <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
              Product name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Classic cotton shirt"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                SKU / Barcode
              </label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="SH-001"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              >
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Kids">Kids</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Brand
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Size
              </label>
              <input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Color
              </label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 lg:col-span-6">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            Pricing &amp; stock
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Purchase price (PKR)
              </label>
              <input
                type="number"
                min="0"
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Sale price (PKR)
              </label>
              <input
                type="number"
                min="1"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Opening stock
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[var(--text-secondary)]">
                Low stock alert level
              </label>
              <input
                type="number"
                min="0"
                value={lowStockLimit}
                onChange={(e) => setLowStockLimit(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Variants</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Optional size/color stock rows if selling multiple variants under one item.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddVariant}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[#60a5fa] hover:opacity-90"
          >
            + Add variant
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                <th className="px-3 py-2.5 font-semibold">Size</th>
                <th className="px-3 py-2.5 font-semibold">Color</th>
                <th className="px-3 py-2.5 font-semibold">SKU</th>
                <th className="px-3 py-2.5 font-semibold">Stock</th>
                <th className="px-3 py-2.5 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {variants.map((v) => (
                <tr key={v.id}>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={v.size}
                      onChange={(e) => handleVariantChange(v.id, "size", e.target.value)}
                      className="w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={v.color}
                      onChange={(e) => handleVariantChange(v.id, "color", e.target.value)}
                      className="w-28 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={v.sku}
                      onChange={(e) => handleVariantChange(v.id, "sku", e.target.value)}
                      className="w-36 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min="0"
                      value={v.stock}
                      onChange={(e) =>
                        handleVariantChange(
                          v.id,
                          "stock",
                          Number(e.target.value) || 0
                        )
                      }
                      className="w-20 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(v.id)}
                      className="font-semibold text-rose-400 hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </form>
  );
}
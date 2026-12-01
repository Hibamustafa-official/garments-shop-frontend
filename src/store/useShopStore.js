import { useEffect, useState } from "react";

const STORAGE_KEY = "garments_pos_shop_store_v1";

const INITIAL_STATE = {
  products: [
    {
      id: "prod-1",
      name: "Lawn embroidered kurti",
      sku: "LWN-001",
      category: "Women",
      brand: "Lawn collection",
      size: "M",
      color: "Mustard",
      buyPrice: 2400,
      salePrice: 3650,
      stock: 4,
      lowStockLimit: 5,
      variants: [
        { id: "v-101", size: "M", color: "Mustard", sku: "LWN-001-M", stock: 4 },
      ],
    },
    {
      id: "prod-2",
      name: "Classic cotton shirt",
      sku: "SH-001",
      category: "Men",
      brand: "Local collection",
      size: "L",
      color: "White",
      buyPrice: 1800,
      salePrice: 2500,
      stock: 14,
      lowStockLimit: 5,
      variants: [
        { id: "v-102", size: "L", color: "White", sku: "SH-001-L", stock: 14 },
      ],
    },
    {
      id: "prod-3",
      name: "Kids denim jacket",
      sku: "KDS-004",
      category: "Kids",
      brand: "Junior wear",
      size: "6-7Y",
      color: "Navy",
      buyPrice: 2100,
      salePrice: 3200,
      stock: 0,
      lowStockLimit: 4,
      variants: [
        { id: "v-103", size: "6-7Y", color: "Navy", sku: "KDS-004-6Y", stock: 0 },
      ],
    },
    {
      id: "prod-4",
      name: "Wash & wear kurta",
      sku: "MEN-012",
      category: "Men",
      brand: "Festive edit",
      size: "M",
      color: "Charcoal",
      buyPrice: 2200,
      salePrice: 3400,
      stock: 9,
      lowStockLimit: 4,
      variants: [
        { id: "v-104", size: "M", color: "Charcoal", sku: "MEN-012-M", stock: 9 },
      ],
    },
  ],
  customers: [
    {
      id: "cust-1",
      code: "CUST-01",
      name: "Bilal Ahmed",
      phone: "0300 4129876",
      balance: 2400,
    },
    {
      id: "cust-2",
      code: "CUST-02",
      name: "Ayesha Tariq",
      phone: "0321 7788990",
      balance: 0,
    },
  ],
  cart: [],
  heldBills: [],
  selectedCustomerId: "",
  discountInput: "0",
  discountType: "amount",
  paymentMethod: "Cash",
  lastReceipt: null,
  bills: [
    {
      id: "1042",
      billNumber: "#1042",
      date: "25 Nov 2026",
      customerId: "cust-1",
      customerName: "Bilal Ahmed",
      paymentMethod: "Udhaar",
      subtotal: 3650,
      discountAmount: 0,
      total: 3650,
      items: [
        {
          productId: "prod-1",
          name: "Lawn embroidered kurti",
          variantLabel: "M / Mustard",
          qty: 2,
          returnedQty: 0,
          price: 1825,
        },
      ],
    },
    {
      id: "1041",
      billNumber: "#1041",
      date: "24 Nov 2026",
      customerId: "",
      customerName: "Walk-in",
      paymentMethod: "Cash",
      subtotal: 2500,
      discountAmount: 0,
      total: 2500,
      items: [
        {
          productId: "prod-2",
          name: "Classic cotton shirt",
          variantLabel: "L / White",
          qty: 1,
          returnedQty: 0,
          price: 2500,
        },
      ],
    },
  ],
  ledgerEntries: [
    {
      id: "led-1",
      customerId: "cust-1",
      date: "20 Nov 2026",
      reference: "#1030",
      type: "Credit sale",
      debit: 2400,
      credit: 0,
      balance: 2400,
    },
  ],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    return { ...INITIAL_STATE, ...parsed };
  } catch {
    return INITIAL_STATE;
  }
}

let currentState = loadState();
const listeners = new Set();

function commitState(updater) {
  const next =
    typeof updater === "function" ? updater(currentState) : { ...currentState, ...updater };
  currentState = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
  } catch {
    // ignore storage quota errors
  }
  listeners.forEach((fn) => fn(currentState));
}

const actions = {
  addToCart(product) {
    if (!product || product.stock <= 0) return;
    commitState((state) => {
      const key = `${product.id}-${product.size}-${product.color}`;
      const existing = state.cart.find((item) => item.key === key);
      if (existing) {
        if (existing.qty >= product.stock) return state;
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.key === key ? { ...item, qty: item.qty + 1 } : item
          ),
        };
      }
      return {
        ...state,
        cart: [
          ...state.cart,
          {
            key,
            productId: product.id,
            name: product.name,
            size: product.size,
            color: product.color,
            variantLabel: `${product.size} / ${product.color}`,
            price: product.salePrice,
            qty: 1,
            maxStock: product.stock,
          },
        ],
      };
    });
  },

  updateCartQty(key, delta) {
    commitState((state) => ({
      ...state,
      cart: state.cart
        .map((item) => {
          if (item.key !== key) return item;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          return { ...item, qty: Math.min(item.maxStock, nextQty) };
        })
        .filter(Boolean),
    }));
  },

  removeFromCart(key) {
    commitState((state) => ({
      ...state,
      cart: state.cart.filter((item) => item.key !== key),
    }));
  },

  setSelectedCustomerId(customerId) {
    commitState({ selectedCustomerId: customerId });
  },

  setDiscountInput(val) {
    commitState({ discountInput: val });
  },

  setDiscountType(type) {
    commitState({ discountType: type });
  },

  setPaymentMethod(method) {
    commitState({ paymentMethod: method });
  },

  holdCurrentBill() {
    commitState((state) => {
      if (state.cart.length === 0) return state;
      const customer = state.customers.find((c) => c.id === state.selectedCustomerId);
      const holdId = `H-${state.heldBills.length + 1}`;
      const heldItem = {
        id: holdId,
        customerId: state.selectedCustomerId,
        customerName: customer ? customer.name : "Walk-in",
        cart: state.cart,
        discountInput: state.discountInput,
        discountType: state.discountType,
        paymentMethod: state.paymentMethod,
      };
      return {
        ...state,
        heldBills: [...state.heldBills, heldItem],
        cart: [],
        discountInput: "0",
        selectedCustomerId: "",
        paymentMethod: "Cash",
      };
    });
  },

  resumeHeldBill(holdId) {
    commitState((state) => {
      const target = state.heldBills.find((h) => h.id === holdId);
      if (!target) return state;
      return {
        ...state,
        cart: target.cart,
        selectedCustomerId: target.customerId || "",
        discountInput: target.discountInput || "0",
        discountType: target.discountType || "amount",
        paymentMethod: target.paymentMethod || "Cash",
        heldBills: state.heldBills.filter((h) => h.id !== holdId),
      };
    });
  },

  completeSale({ subtotal, discountAmount, total }) {
    let createdBill = null;
    commitState((state) => {
      if (state.cart.length === 0) return state;
      const maxNumericId = state.bills.reduce((max, b) => {
        const num = parseInt(String(b.id).replace(/\D/g, ""), 10);
        return Number.isFinite(num) && num > max ? num : max;
      }, 1042);
      const nextNum = String(maxNumericId + 1);
      const customer = state.customers.find((c) => c.id === state.selectedCustomerId);
      const customerName = customer ? customer.name : "Walk-in";
      const dateStr = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      const billItems = state.cart.map((c) => ({
        productId: c.productId,
        name: c.name,
        variantLabel: c.variantLabel,
        qty: c.qty,
        returnedQty: 0,
        price: c.price,
      }));

      createdBill = {
        id: nextNum,
        billNumber: `#${nextNum}`,
        date: dateStr,
        customerId: customer ? customer.id : "",
        customerName,
        paymentMethod: state.paymentMethod,
        subtotal,
        discountAmount,
        total,
        items: billItems,
      };

      const updatedProducts = state.products.map((p) => {
        const sold = state.cart
          .filter((c) => String(c.productId) === String(p.id))
          .reduce((sum, c) => sum + c.qty, 0);
        if (sold <= 0) return p;
        return { ...p, stock: Math.max(0, p.stock - sold) };
      });

      let updatedCustomers = state.customers;
      let updatedLedger = state.ledgerEntries;

      if (state.paymentMethod === "Udhaar" && customer) {
        const nextBalance = customer.balance + total;
        updatedCustomers = state.customers.map((c) =>
          c.id === customer.id ? { ...c, balance: nextBalance } : c
        );
        updatedLedger = [
          ...state.ledgerEntries,
          {
            id: `led-${Date.now()}`,
            customerId: customer.id,
            date: dateStr,
            reference: createdBill.billNumber,
            type: "Credit sale",
            debit: total,
            credit: 0,
            balance: nextBalance,
          },
        ];
      }

      return {
        ...state,
        products: updatedProducts,
        customers: updatedCustomers,
        ledgerEntries: updatedLedger,
        bills: [createdBill, ...state.bills],
        lastReceipt: createdBill,
        cart: [],
        discountInput: "0",
        selectedCustomerId: "",
        paymentMethod: "Cash",
      };
    });
    return createdBill;
  },

  addProduct(productData) {
    commitState((state) => ({
      ...state,
      products: [
        {
          id: `prod-${Date.now()}`,
          ...productData,
        },
        ...state.products,
      ],
    }));
  },

  updateProduct(productId, productData) {
    commitState((state) => ({
      ...state,
      products: state.products.map((p) =>
        String(p.id) === String(productId) ? { ...p, ...productData } : p
      ),
    }));
  },

  addCustomer({ name, phone, balance = 0 }) {
    commitState((state) => {
      const codeNum = String(state.customers.length + 1).padStart(2, "0");
      const newCust = {
        id: `cust-${Date.now()}`,
        code: `CUST-${codeNum}`,
        name,
        phone,
        balance: Number(balance) || 0,
      };
      return {
        ...state,
        customers: [...state.customers, newCust],
        selectedCustomerId: newCust.id,
      };
    });
  },

  updateCustomer(customerId, updates) {
    commitState((state) => ({
      ...state,
      customers: state.customers.map((c) =>
        String(c.id) === String(customerId) ? { ...c, ...updates } : c
      ),
    }));
  },

  processReturn({ billId, returnItems, refundType, reason }) {
    commitState((state) => {
      const targetBill = state.bills.find((b) => String(b.id) === String(billId));
      if (!targetBill) return state;

      const refundAmount = returnItems.reduce(
        (sum, r) => sum + r.returnQty * r.price,
        0
      );

      const updatedProducts = state.products.map((p) => {
        const returnedForProd = returnItems
          .filter((r) => String(r.productId) === String(p.id))
          .reduce((sum, r) => sum + r.returnQty, 0);
        if (returnedForProd <= 0) return p;
        return { ...p, stock: p.stock + returnedForProd };
      });

      const updatedBills = state.bills.map((b) => {
        if (String(b.id) !== String(billId)) return b;
        return {
          ...b,
          items: b.items.map((item, idx) => {
            const matched = returnItems.find((r) => r.idx === idx);
            if (!matched) return item;
            return {
              ...item,
              returnedQty: (item.returnedQty || 0) + matched.returnQty,
            };
          }),
        };
      });

      let updatedCustomers = state.customers;
      let updatedLedger = state.ledgerEntries;

      if (refundType === "credit" && targetBill.customerId) {
        const cust = state.customers.find(
          (c) => String(c.id) === String(targetBill.customerId)
        );
        if (cust) {
          const nextBal = Math.max(0, cust.balance - refundAmount);
          updatedCustomers = state.customers.map((c) =>
            c.id === cust.id ? { ...c, balance: nextBal } : c
          );
          updatedLedger = [
            ...state.ledgerEntries,
            {
              id: `led-${Date.now()}`,
              customerId: cust.id,
              date: new Date().toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
              reference: `RET-${targetBill.billNumber}`,
              type: `Return (${reason})`,
              debit: 0,
              credit: refundAmount,
              balance: nextBal,
            },
          ];
        }
      }

      return {
        ...state,
        products: updatedProducts,
        bills: updatedBills,
        customers: updatedCustomers,
        ledgerEntries: updatedLedger,
      };
    });
  },

  recordCustomerPayment({ customerId, amount, method, note }) {
    commitState((state) => {
      const cust = state.customers.find(
        (c) => String(c.id) === String(customerId)
      );
      if (!cust) return state;
      const nextBalance = Math.max(0, cust.balance - Number(amount));
      const dateStr = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      return {
        ...state,
        customers: state.customers.map((c) =>
          c.id === cust.id ? { ...c, balance: nextBalance } : c
        ),
        ledgerEntries: [
          ...state.ledgerEntries,
          {
            id: `led-${Date.now()}`,
            customerId: cust.id,
            date: dateStr,
            reference: note || `PAY-${method.toUpperCase()}`,
            type: `Payment (${method})`,
            debit: 0,
            credit: Number(amount),
            balance: nextBalance,
          },
        ],
      };
    });
  },
};

const fullStore = new Proxy(actions, {
  get(target, prop) {
    if (prop in target) return target[prop];
    return currentState[prop];
  },
});

export function useShopStore(selector) {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const onChange = () => forceUpdate((n) => n + 1);
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  }, []);

  if (typeof selector === "function") {
    return selector(fullStore);
  }
  return fullStore;
}
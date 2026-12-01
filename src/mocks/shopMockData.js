import { create } from "zustand";
import { initialBills, initialCustomers, initialProducts } from "../mocks/shopMockData";

const HELD_BILLS_KEY = "gsms_held_bills_v1";

function loadHeldBills() {
  try {
    const raw = localStorage.getItem(HELD_BILLS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const useShopStore = create((set, get) => ({
  theme: "dark",
  toggleTheme: () =>
    set((state) => {
      const next = state.theme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      return { theme: next };
    }),

  products: initialProducts,
  customers: initialCustomers,
  bills: initialBills,
  heldBills: loadHeldBills(),
  lastReceipt: null,

  cart: [
    {
      key: "1-M-White",
      productId: "1",
      name: "Classic cotton shirt",
      variantLabel: "M / White",
      size: "M",
      color: "White",
      price: 2500,
      qty: 2,
      maxStock: 18,
    },
    {
      key: "2-32-Black",
      productId: "2",
      name: "Slim fit trousers",
      variantLabel: "32 / Black",
      size: "32",
      color: "Black",
      price: 3200,
      qty: 1,
      maxStock: 12,
    },
  ],
  selectedCustomerId: "c-1",
  discountInput: "200",
  discountType: "amount",
  paymentMethod: "Cash",

  addToCart: (product) =>
    set((state) => {
      if (product.stock <= 0) return state;
      const key = `${product.id}-${product.size}-${product.color}`;
      const existing = state.cart.find((item) => item.key === key);
      if (existing) {
        if (existing.qty >= product.stock) return state;
        return {
          cart: state.cart.map((item) =>
            item.key === key ? { ...item, qty: item.qty + 1 } : item
          ),
        };
      }
      return {
        cart: [
          ...state.cart,
          {
            key,
            productId: product.id,
            name: product.name,
            variantLabel: `${product.size} / ${product.color}`,
            size: product.size,
            color: product.color,
            price: product.salePrice,
            qty: 1,
            maxStock: product.stock,
          },
        ],
      };
    }),

  updateCartQty: (key, delta) =>
    set((state) => ({
      cart: state.cart
        .map((item) => {
          if (item.key !== key) return item;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          if (nextQty > item.maxStock) return item;
          return { ...item, qty: nextQty };
        })
        .filter(Boolean),
    })),

  removeFromCart: (key) =>
    set((state) => ({
      cart: state.cart.filter((item) => item.key !== key),
    })),

  clearCart: () =>
    set({
      cart: [],
      discountInput: "0",
    }),

  setSelectedCustomerId: (id) => set({ selectedCustomerId: id }),
  setDiscountInput: (val) => set({ discountInput: val }),
  setDiscountType: (type) => set({ discountType: type }),
  setPaymentMethod: (method) => set({ paymentMethod: method }),

  holdCurrentBill: () => {
    const state = get();
    if (state.cart.length === 0) return;
    const customer = state.customers.find((c) => c.id === state.selectedCustomerId);
    const heldItem = {
      id: `HOLD-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      customerName: customer ? customer.name : "Walk-in",
      selectedCustomerId: state.selectedCustomerId,
      discountInput: state.discountInput,
      discountType: state.discountType,
      paymentMethod: state.paymentMethod,
      items: state.cart,
    };
    const updatedHeld = [heldItem, ...state.heldBills];
    localStorage.setItem(HELD_BILLS_KEY, JSON.stringify(updatedHeld));
    set({
      heldBills: updatedHeld,
      cart: [],
      discountInput: "0",
    });
  },

  resumeHeldBill: (holdId) => {
    const state = get();
    const target = state.heldBills.find((h) => h.id === holdId);
    if (!target) return;
    const remainingHeld = state.heldBills.filter((h) => h.id !== holdId);
    localStorage.setItem(HELD_BILLS_KEY, JSON.stringify(remainingHeld));
    set({
      heldBills: remainingHeld,
      cart: target.items,
      selectedCustomerId: target.selectedCustomerId,
      discountInput: target.discountInput,
      discountType: target.discountType,
      paymentMethod: target.paymentMethod,
    });
  },

  completeSale: ({ subtotal, discountAmount, total, cashReceived }) => {
    const state = get();
    if (state.cart.length === 0) return null;
    const nextNum = 1043 + state.bills.length;
    const billNumber = `#${nextNum}`;
    const customer = state.customers.find((c) => c.id === state.selectedCustomerId);
    const customerName = customer ? customer.name : "Walk-in";
    const receivedVal = Number(cashReceived) || total;
    const changeVal = Math.max(0, receivedVal - total);

    const updatedProducts = state.products.map((prod) => {
      const boughtForProduct = state.cart
        .filter((c) => c.productId === prod.id)
        .reduce((sum, c) => sum + c.qty, 0);
      if (!boughtForProduct) return prod;
      const nextStock = Math.max(0, prod.stock - boughtForProduct);
      return { ...prod, stock: nextStock };
    });

    let updatedCustomers = state.customers;
    if (state.paymentMethod === "Udhaar" && customer) {
      const nextBalance = customer.balance + total;
      updatedCustomers = state.customers.map((c) =>
        c.id === customer.id
          ? {
              ...c,
              balance: nextBalance,
              ledger: [
                {
                  id: `l-${Date.now()}`,
                  date: "Today",
                  ref: billNumber,
                  type: "Credit sale",
                  credit: total,
                  received: 0,
                  balance: nextBalance,
                },
                ...c.ledger,
              ],
            }
          : c
      );
    }

    const newBill = {
      id: String(nextNum),
      billNumber,
      date: "30 Nov 2026",
      customerName,
      paymentMethod: state.paymentMethod,
      subtotal,
      discount: discountAmount,
      total,
      cashReceived: receivedVal,
      change: changeVal,
      items: state.cart.map((c) => ({
        productId: c.productId,
        name: c.name,
        variantLabel: c.variantLabel,
        qty: c.qty,
        price: c.price,
        returnedQty: 0,
      })),
    };

    set({
      products: updatedProducts,
      customers: updatedCustomers,
      bills: [newBill, ...state.bills],
      lastReceipt: newBill,
      cart: [],
      discountInput: "0",
    });

    return newBill;
  },

  addProduct: (prodData) =>
    set((state) => ({
      products: [
        {
          ...prodData,
          id: String(Date.now()),
        },
        ...state.products,
      ],
    })),

  updateProduct: (id, prodData) =>
    set((state) => ({
      products: state.products.map((p) => (p.id === id ? { ...p, ...prodData } : p)),
    })),

  addCustomer: (custData) =>
    set((state) => ({
      customers: [
        {
          id: `c-${Date.now()}`,
          code: `C-00${state.customers.length + 1}`,
          name: custData.name,
          phone: custData.phone,
          balance: Number(custData.balance) || 0,
          ledger: [],
        },
        ...state.customers,
      ],
    })),

  updateCustomer: (id, custData) =>
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === id ? { ...c, name: custData.name, phone: custData.phone } : c
      ),
    })),

  receiveCustomerPayment: (customerId, amount) =>
    set((state) => {
      const pay = Number(amount) || 0;
      return {
        customers: state.customers.map((c) => {
          if (c.id !== customerId) return c;
          const nextBalance = Math.max(0, c.balance - pay);
          return {
            ...c,
            balance: nextBalance,
            ledger: [
              {
                id: `pay-${Date.now()}`,
                date: "Today",
                ref: `PAY-${Math.floor(100 + Math.random() * 900)}`,
                type: "Payment received",
                credit: 0,
                received: pay,
                balance: nextBalance,
              },
              ...c.ledger,
            ],
          };
        }),
      };
    }),

  processReturn: ({ billId, returnItems, refundType, reason }) =>
    set((state) => {
      const updatedBills = state.bills.map((b) => {
        if (b.id !== billId) return b;
        return {
          ...b,
          items: b.items.map((item) => {
            const match = returnItems.find((r) => r.variantLabel === item.variantLabel && r.name === item.name);
            if (!match || match.returnQty <= 0) return item;
            return { ...item, returnedQty: item.returnedQty + match.returnQty };
          }),
        };
      });

      const updatedProducts = state.products.map((prod) => {
        const restockQty = returnItems
          .filter((r) => r.productId === prod.id && r.returnQty > 0)
          .reduce((sum, r) => sum + r.returnQty, 0);
        if (!restockQty) return prod;
        return { ...prod, stock: prod.stock + restockQty };
      });

      const refundTotal = returnItems.reduce((sum, r) => sum + r.returnQty * r.price, 0);
      let updatedCustomers = state.customers;

      if (refundType === "credit" && state.selectedCustomerId && refundTotal > 0) {
        updatedCustomers = state.customers.map((c) => {
          if (c.id !== state.selectedCustomerId) return c;
          const nextBalance = Math.max(0, c.balance - refundTotal);
          return {
            ...c,
            balance: nextBalance,
            ledger: [
              {
                id: `ret-${Date.now()}`,
                date: "Today",
                ref: `RET-#${billId}`,
                type: `Return credit (${reason || "Return"})`,
                credit: 0,
                received: refundTotal,
                balance: nextBalance,
              },
              ...c.ledger,
            ],
          };
        });
      }

      return {
        bills: updatedBills,
        products: updatedProducts,
        customers: updatedCustomers,
      };
    }),
}));
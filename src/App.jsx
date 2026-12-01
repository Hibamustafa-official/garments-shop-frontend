import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import PosPage from "./features/pos/PosPage";
import ProductsListPage from "./features/products/ProductsListPage";
import ProductFormPage from "./features/products/ProductFormPage";
import BillsHistoryPage from "./features/bills/BillsHistoryPage";
import ReturnsExchangePage from "./features/returns/ReturnsExchangePage";
import CustomersPage from "./features/customers/CustomersPage";
import CustomerLedgerPage from "./features/ledger/CustomerLedgerPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/pos" replace />} />
          <Route path="pos" element={<PosPage />} />
          <Route path="products" element={<ProductsListPage />} />
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:id/edit" element={<ProductFormPage />} />
          <Route path="bills" element={<BillsHistoryPage />} />
          <Route path="returns" element={<ReturnsExchangePage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="customers/:id/ledger" element={<CustomerLedgerPage />} />
          <Route path="*" element={<Navigate to="/pos" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
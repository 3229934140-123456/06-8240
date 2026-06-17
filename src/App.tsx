import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/Layout/Layout";
import Dashboard from "@/pages/Dashboard";
import AssetList from "@/pages/Assets/AssetList";
import AssetNew from "@/pages/Assets/AssetNew";
import AssetDetail from "@/pages/Assets/AssetDetail";
import BorrowList from "@/pages/Borrow";
import BorrowNew from "@/pages/Borrow/BorrowNew";
import ReturnList from "@/pages/Return";
import RepairList from "@/pages/Repair";
import RepairNew from "@/pages/Repair/RepairNew";
import ScrapList from "@/pages/Scrap";
import ScrapNew from "@/pages/Scrap/ScrapNew";
import InventoryList from "@/pages/Inventory";
import InventoryScan from "@/pages/Inventory/InventoryScan";
import InventoryReport from "@/pages/Inventory/InventoryReport";
import Reports from "@/pages/Reports";

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/assets" element={<AssetList />} />
          <Route path="/assets/new" element={<AssetNew />} />
          <Route path="/assets/:id" element={<AssetDetail />} />
          <Route path="/borrow" element={<BorrowList />} />
          <Route path="/borrow/new" element={<BorrowNew />} />
          <Route path="/return" element={<ReturnList />} />
          <Route path="/repair" element={<RepairList />} />
          <Route path="/repair/new" element={<RepairNew />} />
          <Route path="/scrap" element={<ScrapList />} />
          <Route path="/scrap/new" element={<ScrapNew />} />
          <Route path="/inventory" element={<InventoryList />} />
          <Route path="/inventory/scan/:taskId" element={<InventoryScan />} />
          <Route path="/inventory/report/:taskId" element={<InventoryReport />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}

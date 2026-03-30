import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { PlusCircle, List, LayoutDashboard } from "lucide-react";

import AliasForm from "./component/AliasForm";
import AliasList from "./component/AliasList";
import AdminDashboard from "./Admin/pages/AdminDashboard";

const Navigation = () => {
  const location = useLocation();

  const linkStyle = (path) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold ${
      location.pathname === path
        ? "bg-gray-900 text-white"
        : "text-gray-500 hover:bg-gray-200"
    }`;

  return (
    <nav className="flex justify-center gap-6 mb-12">
      <Link to="/" className={linkStyle("/")}>
        <PlusCircle size={18} /> Provision
      </Link>
      <Link to="/list" className={linkStyle("/list")}>
        <List size={18} /> Inventory
      </Link>
    </nav>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#f8f9fa] py-12 px-6">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <div className="flex flex-col items-center mb-10">
            <div className="bg-blue-600 p-2 rounded-xl mb-4">
              <LayoutDashboard className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-black">API PROXY MANAGER</h1>
          </div>

          <Navigation />

          <Routes>
            <Route path="/" element={<AliasForm />} />
            <Route path="/list" element={<AliasList />} />
            <Route path="*" element={<div>Not Found</div>} />
            <Route path="/admin-control" element={<AdminDashboard />} />
          </Routes>

        </div>
      </div>
    </BrowserRouter>
  );
}
import { useEffect } from "react";
import { useAdminStore } from "../store/useAdminStore";
import { ShieldAlert, RefreshCw, Layers } from "lucide-react";
import AdminTable from "./AdminTable";

export default function AdminDashboard() {
  // Destructure all necessary state and actions from your Admin Store
  const { 
    allAliases, 
    fetchGlobalInventory, 
    isLoading, 
    error, 
    page, 
    limit, 
    total 
  } = useAdminStore();

  // Initial fetch on mount
  useEffect(() => {
    fetchGlobalInventory(page, limit);
  }, []);

  // Handler for the refresh button
  const handleRefresh = () => {
    fetchGlobalInventory(page, limit);
  };

  return (
    <div className="space-y-4">
      {/* 🚀 Admin Header */}
      <div className="flex flex-wrap justify-between items-center bg-white p-6 rounded-2xl border border-red-100 shadow-sm gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">System Administration</h1>
            <p className="text-sm text-gray-500 font-medium">
              Global overview of all active proxy tokens.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Stats Badge */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg">
            <Layers size={14} className="text-gray-400" />
            <span className="text-xs font-bold text-gray-600">Total: {total}</span>
          </div>

          {/* 🔄 Refresh Button */}
          <button 
            onClick={handleRefresh}
            disabled={isLoading}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl border transition-all active:scale-95 ${
              isLoading 
              ? "bg-gray-50 text-gray-400 border-gray-100 cursor-not-allowed" 
              : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:border-gray-300 shadow-sm"
            }`}
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            {isLoading ? "Syncing..." : "Refresh Logs"}
          </button>
        </div>
      </div>

      {/* ⚠️ Error Message Box */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-semibold flex items-center gap-2">
          <ShieldAlert size={16} />
          {error}
        </div>
      )}

      {/* 📊 The Table Component */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative">
        {/* Overlay loader when refreshing */}
        {isLoading && allAliases.length > 0 && (
          <div className="absolute top-4 right-6">
            <div className="flex items-center gap-2 text-[10px] font-bold text-blue-500 uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Updating...
            </div>
          </div>
        )}

        {/* Pass the data from store to the table */}
        <AdminTable data={allAliases} />
      </div>
    </div>
  );
}
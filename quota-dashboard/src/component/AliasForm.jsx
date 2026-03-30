import { useState } from "react";
import { PlusCircle, Globe, Target, Zap, ShieldCheck } from "lucide-react";
import useAliasStore from "../store/useAliasStore";

export default function AliasForm({ onSubmit, loading }) {
   const { createAlias, isLoading } = useAliasStore();

  const [form, setForm] = useState({
    requested_quota: "",
    domains: "",
    purpose: "",
    expected_concurrency: "",
    "api-key": "123",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      requested_quota: parseInt(form.requested_quota),
      expected_concurrency: parseInt(form.expected_concurrency),
      domains: form.domains.split(",").map((d) => d.trim()),
    };

    try {
      await createAlias(payload);
      alert("Alias created successfully");
    } catch {
      alert("Failed to create alias");
    }
  };

  const inputStyle = "block w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none";
  const labelStyle = "block mb-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 ml-0.5";

  return (
    <div className="w-full flex justify-center">
    <div className="w-full max-w-2xl">
      <header className="mb-10">
        <h2 className="text-xl font-semibold text-gray-900">API Credentials</h2>
        <p className="text-sm text-gray-500">Create scoped aliases for developer access.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          
          {/* Quota */}
          <div className="space-y-1">
            <label className={labelStyle}>Total Quota</label>
            <div className="relative">
              <ShieldCheck size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="number"
                required
                placeholder="Total requests"
                className={inputStyle}
                onChange={(e) => setForm({ ...form, requested_quota: e.target.value })}
              />
            </div>
          </div>

          {/* Concurrency */}
          <div className="space-y-1">
            <label className={labelStyle}>Max Concurrency</label>
            <div className="relative">
              <Zap size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="number"
                required
                placeholder="Simultaneous hits"
                className={inputStyle}
                onChange={(e) => setForm({ ...form, expected_concurrency: e.target.value })}
              />
            </div>
          </div>

          {/* Domains */}
          <div className="md:col-span-2 space-y-1">
            <label className={labelStyle}>Allowed Domains</label>
            <div className="relative">
              <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                required
                placeholder="domain1.com, domain2.com"
                className={inputStyle}
                onChange={(e) => setForm({ ...form, domains: e.target.value })}
              />
            </div>
          </div>

          {/* Purpose */}
          <div className="md:col-span-2 space-y-1">
            <label className={labelStyle}>Usage Purpose</label>
            <div className="relative">
              <Target size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                required
                placeholder="Internal dev, data-mining, etc."
                className={inputStyle}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex items-center justify-end">
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-2.5 rounded-lg text-sm font-medium text-white transition-all active:scale-95 flex items-center gap-2 ${
              loading 
                ? "bg-gray-400 cursor-not-allowed" 
                : "bg-gray-900 hover:bg-black shadow-sm"
            }`}
          >
            {loading ? (
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <PlusCircle size={16} />
                Generate Alias
              </>
            )}
          </button>
        </div>
      </form>
    </div>
    </div>
  );
}
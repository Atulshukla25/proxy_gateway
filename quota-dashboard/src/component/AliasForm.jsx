import { useState } from "react";
import { PlusCircle, Globe, Target, Zap, ShieldCheck, CheckCircle2, Copy, ArrowLeft, RefreshCcw } from "lucide-react";
import useAliasStore from "../store/useAliasStore";

export default function AliasForm({ onSubmit, loading }) {
  const { createAlias } = useAliasStore();

  const [form, setForm] = useState({
    requested_quota: "",
    domains: "",
    purpose: "",
    expected_concurrency: "",
    "api-key": "123",
  });

  // New state to hold the response data
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      requested_quota: parseInt(form.requested_quota),
      expected_concurrency: parseInt(form.expected_concurrency),
      domains: form.domains.split(",").map((d) => d.trim()),
    };

    try {
      const response = await createAlias(payload);
      // Assuming your store returns the JSON object: { alias_key, status, ... }
      setResult(response); 
    } catch (err) {
      alert("Failed to create alias");
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputStyle = "block w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none";
  const labelStyle = "block mb-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 ml-0.5";

  // --- SUCCESS VIEW ---
  if (result) {
    return (
      <div className="w-full max-w-xl mx-auto animate-in fade-in zoom-in duration-300">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 size={32} className="text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Alias Generated</h2>
            <p className="text-gray-500">Your developer credentials are ready to use.</p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Alias Key</label>
              <div className="flex items-center justify-between">
                <code className="text-lg font-mono font-bold text-blue-600">{result.alias_key}</code>
                <button 
                  onClick={() => copyToClipboard(result.alias_key)}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-500"
                >
                  {copied ? <CheckCircle2 size={18} className="text-green-500" /> : <Copy size={18} />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Status</label>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 uppercase">
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  {result.status}
                </span>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Quota</label>
                <span className="text-sm font-semibold text-gray-700">{result.approved_quota} Req</span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => setResult(null)}
            className="mt-8 w-full py-3 flex items-center justify-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors border-t border-gray-100 pt-6"
          >
            <RefreshCcw size={14} />
            Create another alias
          </button>
        </div>
      </div>
    );
  }

  // --- FORM VIEW ---
  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-2xl">
        <header className="mb-10">
          <h2 className="text-xl font-semibold text-gray-900">API Credentials</h2>
          <p className="text-sm text-gray-500">Create scoped aliases for developer access.</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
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
              className={`px-6 py-2.5 rounded-lg cursor-pointer text-sm font-medium text-white transition-all active:scale-95 flex items-center gap-2 ${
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
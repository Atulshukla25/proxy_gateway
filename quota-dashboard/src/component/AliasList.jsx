import { useEffect, useState } from "react";
import { Layers, Globe, Clock, ChevronRight, Copy, CheckCircle2, AlertCircle } from "lucide-react";
import useAliasStore from "../store/useAliasStore";

const API = "http://15.235.85.18:8003";
export default function AliasList() {
  const [copiedId, setCopiedId] = useState(null);

  const { aliases, fetchAliases, isLoading } = useAliasStore();

  useEffect(() => {
    fetchAliases();
  }, []);

  if (isLoading) return <div>Loading...</div>;
  // Function to handle clipboard copy
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="w-full max-w-6xl">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Active Aliases</h2>
          <p className="text-sm text-gray-500">Monitoring usage and quota for your current IP.</p>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
          {aliases.length} Total Aliases
        </span>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="pb-4 pt-2 text-xs font-bold uppercase tracking-wider text-gray-400 px-4">Identity</th>
              <th className="pb-4 pt-2 text-xs font-bold uppercase tracking-wider text-gray-400 px-4">Usage & Quota</th>
              <th className="pb-4 pt-2 text-xs font-bold uppercase tracking-wider text-gray-400 px-4">Context</th>
              <th className="pb-4 pt-2 text-xs font-bold uppercase tracking-wider text-gray-400 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {aliases.map((alias) => {
              const usagePercent = Math.min((alias.used_quota / alias.requested_quota) * 100, 100);
              
              return (
                <tr key={alias.alias_key} className="group hover:bg-gray-50/50 transition-colors">
                  {/* Alias Identity */}
                  <td className="py-5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg text-gray-600">
                        <Layers size={18} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <code className="text-sm font-mono font-bold text-gray-800">{alias.alias_key}</code>
                          <button 
                            onClick={() => copyToClipboard(alias.alias_key)}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            {copiedId === alias.alias_key ? <CheckCircle2 size={14} className="text-green-500" /> : <Copy size={14} />}
                          </button>
                        </div>
                        <div className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1">
                          <Clock size={10} /> {new Date(alias.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Usage Progress Bar */}
                  <td className="py-5 px-4 w-64">
                    <div className="flex justify-between text-[11px] mb-1.5 font-medium">
                      <span className="text-gray-600">{alias.used_quota.toLocaleString()} used</span>
                      <span className="text-gray-400">Limit: {alias.requested_quota.toLocaleString()}</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${usagePercent > 90 ? 'bg-red-500' : 'bg-blue-600'}`}
                        style={{ width: `${usagePercent}%` }}
                      />
                    </div>
                  </td>

                  {/* Context (Domains & Purpose) */}
                  <td className="py-5 px-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-gray-700 font-medium truncate max-w-[150px]">{alias.purpose}</span>
                      <div className="flex items-center gap-1 text-[11px] text-gray-400">
                        <Globe size={10} />
                        <span className="truncate max-w-[120px]">{alias.domains.join(", ")}</span>
                      </div>
                    </div>
                  </td>

                  {/* Status & Arrow */}
                  <td className="py-5 px-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border ${
                        alias.status === 'active' 
                        ? 'bg-green-50 text-green-700 border-green-100' 
                        : 'bg-red-50 text-red-700 border-red-100'
                      }`}>
                        {alias.status}
                      </span>
                      <ChevronRight size={16} className="text-gray-300 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {aliases.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-gray-100 rounded-2xl mt-4">
            <AlertCircle className="mx-auto text-gray-300 mb-2" size={32} />
            <p className="text-gray-500 text-sm">No aliases found for this connection.</p>
          </div>
        )}
      </div>
    </div>
  );
}
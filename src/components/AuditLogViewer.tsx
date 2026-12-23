import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AuditLogEntry } from '../types';
import { Activity, RefreshCw, Filter, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

export const AuditLogViewer: React.FC = () => {
  const { token } = useAuth();
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLogs = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/audit-logs', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 15000); // Auto poll audit log
    return () => clearInterval(interval);
  }, [token]);

  const filteredLogs = logs.filter((log) => {
    if (moduleFilter !== 'ALL' && log.module !== moduleFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        log.username.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const modules = Array.from(new Set(logs.map(l => l.module)));

  return (
    <div id="audit-log-viewer-container" className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-700">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900">System Security Audit Trail</h3>
            <p className="text-xs text-gray-500">Immutable record of authentications, permission modifications & user actions</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-refresh-audit-logs"
            onClick={fetchLogs}
            disabled={loading}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-gray-200 text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-2.5 my-3.5 text-xs">
        <div className="flex items-center gap-1.5 text-gray-500">
          <Filter className="w-3.5 h-3.5" />
          <span>Module:</span>
        </div>
        <select
          id="audit-module-filter"
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="border border-gray-300 rounded-md px-2 py-1 text-xs bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="ALL">All Modules</option>
          {modules.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        <input
          id="audit-search-input"
          type="text"
          placeholder="Search user, action, details..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border border-gray-300 rounded-md px-2.5 py-1 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 flex-1 min-w-[180px]"
        />

        <span className="text-[11px] text-gray-400 ml-auto font-mono">
          Showing {filteredLogs.length} of {logs.length} entries
        </span>
      </div>

      {/* Log Entries Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
              <th className="py-2.5 px-3">Timestamp</th>
              <th className="py-2.5 px-3">User</th>
              <th className="py-2.5 px-3">Action</th>
              <th className="py-2.5 px-3">Module</th>
              <th className="py-2.5 px-3">Details</th>
              <th className="py-2.5 px-3 text-right">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-gray-400">
                  No audit logs recorded for this criteria
                </td>
              </tr>
            ) : (
              filteredLogs.slice(0, 50).map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="py-2 px-3 text-gray-500 font-mono text-[11px] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td className="py-2 px-3 font-semibold text-gray-900 whitespace-nowrap">
                    {log.username}
                  </td>
                  <td className="py-2 px-3 font-mono text-gray-700 text-[11px] whitespace-nowrap">
                    {log.action}
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-gray-700">
                      {log.module}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-gray-600 max-w-xs truncate" title={log.details}>
                    {log.details}
                  </td>
                  <td className="py-2 px-3 text-right whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                      log.result === 'SUCCESS' ? 'text-emerald-700' :
                      log.result === 'WARNING' ? 'text-amber-700' : 'text-rose-700'
                    }`}>
                      {log.result === 'SUCCESS' && <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />}
                      {log.result === 'WARNING' && <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                      {log.result === 'FAILURE' && <XCircle className="w-3.5 h-3.5 text-rose-600" />}
                      <span>{log.result}</span>
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

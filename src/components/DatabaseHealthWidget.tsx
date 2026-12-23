import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { DatabaseStatus } from '../types';
import { Database, RefreshCw, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';

export const DatabaseHealthWidget: React.FC = () => {
  const { token } = useAuth();
  const [status, setStatus] = useState<DatabaseStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/dev/db-status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error('Failed to query database status');
      }
      const data = await res.json();
      setStatus(data);
    } catch (err: any) {
      setError(err.message || 'Unable to fetch database status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [token]);

  return (
    <div id="database-health-widget" className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900">Google Sheets Database Connection</h3>
            <p className="text-xs text-gray-500">
              Spreadsheet ID: <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-700 text-[11px]">1AY5kmPFfniz2CEQo3qcTodA3oMaY40k3I9T3YxUe32g</code>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-refresh-db-status"
            onClick={fetchStatus}
            disabled={loading}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-gray-200 text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-600' : ''}`} />
            <span>Check Health</span>
          </button>
          
          <a
            href="https://docs.google.com/spreadsheets/d/1AY5kmPFfniz2CEQo3qcTodA3oMaY40k3I9T3YxUe32g/edit"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-teal-200 text-teal-700 bg-teal-50 hover:bg-teal-100 transition-colors"
          >
            <span>Open Sheet</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {status && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs mb-3 text-gray-600">
            <span className="flex items-center gap-1.5 font-medium">
              <span className={`w-2.5 h-2.5 rounded-full ${status.connected ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              {status.connected ? 'Connected to Development Database' : 'Database Offline'}
            </span>
            <span>Last checked: {new Date(status.lastSync).toLocaleTimeString()}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {status.sheets.map((sheet) => (
              <div
                key={sheet.name}
                id={`sheet-health-${sheet.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                className={`p-2.5 rounded-lg border text-xs ${
                  sheet.status === 'ONLINE'
                    ? 'bg-emerald-50/40 border-emerald-200/80 text-emerald-900'
                    : 'bg-rose-50/40 border-rose-200 text-rose-900'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold truncate max-w-[120px]" title={sheet.name}>{sheet.name}</span>
                  {sheet.status === 'ONLINE' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  )}
                </div>
                <div className="text-[11px] text-gray-500 flex justify-between items-center">
                  <span>Rows:</span>
                  <span className="font-mono font-bold text-gray-800">{sheet.rowCount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

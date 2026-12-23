import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { DashboardStats } from '../types';
import { 
  Building2, 
  Radio, 
  Clock, 
  Award,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  AlertTriangle
} from 'lucide-react';
import { Skeleton } from '../components/Skeleton';

export const MdDashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<string | null>(null);

  const fetchStats = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setLastSync(data.syncInfo?.lastSync || new Date().toISOString());
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(errData.message || 'Failed to retrieve real-time management metrics');
      }
    } catch {
      setError('Network connection error while synchronizing with database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [token]);

  return (
    <div 
      id="md-dashboard-page" 
      aria-busy={loading}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150"
    >
      
      {/* Executive Header */}
      <div className="bg-linear-to-r from-emerald-950 via-teal-900 to-slate-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-emerald-800 text-emerald-200 text-xs font-semibold border border-emerald-700">
                EXECUTIVE OVERSIGHT • PHASE 3
              </span>
              {loading && !stats ? (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <Skeleton className="h-4 w-44 rounded bg-emerald-800/80" shimmer={true} />
                </div>
              ) : (
                <span className="text-xs text-emerald-300">
                  Live Data Synchronized: {lastSync ? new Date(lastSync).toLocaleTimeString() : 'Active'}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Managing Director Executive Dashboard</h1>
            <p className="text-xs text-emerald-200 mt-1 max-w-2xl">
              High-level strategic visibility across South India diagnostic radiology quality assurance, regulatory compliance, engineering performance, and revenue execution.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchStats}
              disabled={loading}
              className="p-2 text-emerald-200 hover:text-white hover:bg-emerald-800/60 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              title="Refresh Live Metrics"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <div className="text-right hidden sm:block">
              <div className="text-xs text-emerald-300">Logged in as</div>
              <div className="text-sm font-bold text-white">{user?.employeeName || 'Managing Director'}</div>
              <div className="text-[11px] text-emerald-400">AQAS (OPC) Private Limited</div>
            </div>
          </div>
        </div>
      </div>

      {/* Error alert banner */}
      {error && !loading && (
        <div className="p-4 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-xs font-bold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchStats}
            className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 text-rose-900 rounded font-semibold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Syncing notice banner when background refresh occurs */}
      {loading && stats && (
        <div className="flex items-center justify-between px-3 py-2 text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="font-medium">Refreshing real-time KPI metrics from Google Sheets...</span>
          </div>
          <span className="text-[11px] text-emerald-600 font-mono">Live Sync In Progress</span>
        </div>
      )}

      {/* Core Company KPIs (Live Data from backend database or Skeleton shimmer placeholders) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Diagnostic Centers */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs hover:border-emerald-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Diagnostic Centers</span>
            <Building2 className="w-5 h-5 text-emerald-700" />
          </div>
          {loading && !stats ? (
            <>
              <Skeleton className="h-9 w-28 rounded-md bg-slate-200 mt-3" shimmer={true} />
              <div className="mt-2 flex items-center gap-1.5 text-xs">
                <Skeleton variant="circular" className="w-3.5 h-3.5 bg-slate-200 shrink-0" shimmer={true} />
                <Skeleton className="h-3.5 w-36 rounded bg-slate-100" shimmer={true} />
              </div>
            </>
          ) : (
            <>
              <p className="text-3xl font-extrabold text-gray-900 mt-3">
                {stats ? stats.totalInstitutes.toLocaleString() : '—'}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Active hospital network</span>
              </div>
            </>
          )}
        </div>

        {/* Radiation Equipment */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs hover:border-teal-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Radiation Equipment</span>
            <Radio className="w-5 h-5 text-teal-700" />
          </div>
          {loading && !stats ? (
            <>
              <Skeleton className="h-9 w-28 rounded-md bg-slate-200 mt-3" shimmer={true} />
              <div className="mt-2 flex items-center gap-1.5 text-xs">
                <Skeleton className="h-3.5 w-48 rounded bg-slate-100" shimmer={true} />
              </div>
            </>
          ) : (
            <>
              <p className="text-3xl font-extrabold text-gray-900 mt-3">
                {stats ? stats.totalEquipment.toLocaleString() : '—'}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-teal-700 font-medium">
                <span>Fixed, C-Arm, CT, Mobile & OPG</span>
              </div>
            </>
          )}
        </div>

        {/* QA Pending Centers */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs hover:border-amber-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">QA Pending Centers</span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          {loading && !stats ? (
            <>
              <Skeleton className="h-9 w-24 rounded-md bg-slate-200 mt-3" shimmer={true} />
              <div className="mt-2 flex items-center gap-1.5 text-xs">
                <Skeleton variant="circular" className="w-3.5 h-3.5 bg-slate-200 shrink-0" shimmer={true} />
                <Skeleton className="h-3.5 w-44 rounded bg-slate-100" shimmer={true} />
              </div>
            </>
          ) : (
            <>
              <p className="text-3xl font-extrabold text-gray-900 mt-3">
                {stats ? stats.qaPendingCenters.toLocaleString() : '—'}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-700 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Under CJR generation & dispatch</span>
              </div>
            </>
          )}
        </div>

        {/* Executed Tasks */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs hover:border-indigo-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Executed Tasks</span>
            <Award className="w-5 h-5 text-indigo-600" />
          </div>
          {loading && !stats ? (
            <>
              <Skeleton className="h-9 w-24 rounded-md bg-slate-200 mt-3" shimmer={true} />
              <div className="mt-2 flex items-center gap-1.5 text-xs">
                <Skeleton className="h-3.5 w-40 rounded bg-slate-100" shimmer={true} />
              </div>
            </>
          ) : (
            <>
              <p className="text-3xl font-extrabold text-gray-900 mt-3">
                {stats ? stats.totalTasks.toLocaleString() : '—'}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-indigo-700 font-medium">
                <span>{stats ? stats.completedTasks.toLocaleString() : '0'} completed workflows</span>
              </div>
            </>
          )}
        </div>

      </div>

      {/* Analytics Breakdown: Modalities & Top Manufacturers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Equipment Modality Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
            <h3 className="text-sm font-bold text-gray-900">Equipment Modality Distribution</h3>
            {loading && !stats ? (
              <Skeleton className="h-5 w-24 rounded bg-slate-200" shimmer={true} />
            ) : (
              <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                {stats ? stats.totalEquipment.toLocaleString() : '—'} Total Units
              </span>
            )}
          </div>

          {loading && !stats ? (
            <div className="space-y-3" aria-label="Loading equipment modality distribution...">
              {[
                { labelW: 'w-24', countW: 'w-20', pct: 78 },
                { labelW: 'w-28', countW: 'w-16', pct: 62 },
                { labelW: 'w-20', countW: 'w-16', pct: 45 },
                { labelW: 'w-32', countW: 'w-14', pct: 30 },
                { labelW: 'w-24', countW: 'w-12', pct: 20 },
                { labelW: 'w-20', countW: 'w-12', pct: 12 },
              ].map((item, idx) => (
                <div key={`modality-skel-${idx}`} className="space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <Skeleton className={`h-4 ${item.labelW} bg-slate-200 rounded`} shimmer={true} />
                    <Skeleton className={`h-4 ${item.countW} bg-slate-100 rounded`} shimmer={true} />
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <Skeleton
                      className="h-full rounded-full bg-teal-500/40"
                      style={{ width: `${item.pct}%` }}
                      shimmer={true}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : !stats || (stats.equipmentByType || []).length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">No modality data available</p>
          ) : (
            <div className="space-y-3">
              {(stats.equipmentByType || []).slice(0, 6).map((item) => {
                const max = stats.totalEquipment || 1;
                const pct = Math.round((item.count / max) * 100);
                return (
                  <div key={item.type} className="space-y-1 text-xs">
                    <div className="flex justify-between font-semibold text-gray-700">
                      <span>{item.type}</span>
                      <span>{item.count.toLocaleString()} units ({pct}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-teal-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Manufacturers & Brands */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
            <h3 className="text-sm font-bold text-gray-900">Top Radiology Manufacturers Supported</h3>
            {loading && !stats ? (
              <Skeleton className="h-5 w-20 rounded bg-slate-200" shimmer={true} />
            ) : (
              <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                OEM Spectrum
              </span>
            )}
          </div>

          {loading && !stats ? (
            <div className="space-y-3" aria-label="Loading manufacturers breakdown...">
              {[
                { labelW: 'w-28', countW: 'w-16', pct: 82 },
                { labelW: 'w-32', countW: 'w-16', pct: 68 },
                { labelW: 'w-24', countW: 'w-14', pct: 50 },
                { labelW: 'w-20', countW: 'w-14', pct: 36 },
                { labelW: 'w-28', countW: 'w-12', pct: 24 },
                { labelW: 'w-24', countW: 'w-12', pct: 15 },
              ].map((item, idx) => (
                <div key={`mfr-skel-${idx}`} className="space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <Skeleton className={`h-4 ${item.labelW} bg-slate-200 rounded`} shimmer={true} />
                    <Skeleton className={`h-4 ${item.countW} bg-slate-100 rounded`} shimmer={true} />
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <Skeleton
                      className="h-full rounded-full bg-indigo-500/40"
                      style={{ width: `${item.pct}%` }}
                      shimmer={true}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : !stats || (stats.equipmentByMake || []).length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">No manufacturer data available</p>
          ) : (
            <div className="space-y-3">
              {(stats.equipmentByMake || []).slice(0, 6).map((item) => {
                const max = stats.totalEquipment || 1;
                const pct = Math.round((item.count / max) * 100);
                return (
                  <div key={item.make} className="space-y-1 text-xs">
                    <div className="flex justify-between font-semibold text-gray-700">
                      <span>{item.make}</span>
                      <span>{item.count.toLocaleString()} units</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(4, pct * 2.2)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Regional Field Engineering & Assignee Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Field Team Activity */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
            <h3 className="text-sm font-bold text-gray-900">Field Engineering & Staff Workload Execution</h3>
            {loading && !stats ? (
              <Skeleton className="h-5 w-36 rounded bg-slate-200" shimmer={true} />
            ) : (
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Operational Performance
              </span>
            )}
          </div>

          {loading && !stats ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="Loading field staff workload...">
              {[
                { nameW: 'w-32', pctW: 'w-14' },
                { nameW: 'w-28', pctW: 'w-14' },
                { nameW: 'w-36', pctW: 'w-14' },
                { nameW: 'w-30', pctW: 'w-14' },
                { nameW: 'w-28', pctW: 'w-14' },
                { nameW: 'w-32', pctW: 'w-14' },
              ].map((item, idx) => (
                <div key={`staff-skel-${idx}`} className="p-3 bg-gray-50/80 rounded-xl border border-gray-200 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <Skeleton className={`h-4 ${item.nameW} bg-slate-200 rounded`} shimmer={true} />
                    <Skeleton className={`h-4 ${item.pctW} bg-emerald-100 rounded`} shimmer={true} />
                  </div>
                  <Skeleton className="h-3.5 w-48 bg-slate-100 rounded mt-1" shimmer={true} />
                </div>
              ))}
            </div>
          ) : !stats || (stats.tasksByAssignee || []).length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4 col-span-2">No assignee workload data available</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(stats.tasksByAssignee || []).slice(0, 6).map((staff) => (
                <div key={staff.assignee} className="p-3 bg-gray-50/80 rounded-xl border border-gray-200 text-xs">
                  <div className="flex items-center justify-between font-bold text-gray-900 mb-1">
                    <span>{staff.assignee}</span>
                    <span className="text-emerald-700 font-mono text-[11px] font-bold">
                      {Math.round((staff.done / Math.max(1, staff.total)) * 100)}% Done
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Total Assigned: <strong>{staff.total}</strong> • Completed: <strong className="text-emerald-700">{staff.done}</strong> • Pending: <strong className="text-amber-700">{staff.pending}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Regional Density */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
            <h3 className="text-sm font-bold text-gray-900">Regional Center Density</h3>
            {loading && !stats ? (
              <Skeleton className="h-5 w-20 rounded bg-slate-200" shimmer={true} />
            ) : (
              <span className="text-xs font-semibold text-gray-500">South Hubs</span>
            )}
          </div>

          {loading && !stats ? (
            <div className="space-y-2.5 text-xs" aria-label="Loading regional density distribution...">
              {[
                { codeW: 'w-8', nameW: 'w-24', countW: 'w-16' },
                { codeW: 'w-8', nameW: 'w-28', countW: 'w-16' },
                { codeW: 'w-8', nameW: 'w-20', countW: 'w-16' },
                { codeW: 'w-8', nameW: 'w-26', countW: 'w-16' },
                { codeW: 'w-8', nameW: 'w-24', countW: 'w-16' },
                { codeW: 'w-8', nameW: 'w-22', countW: 'w-16' },
              ].map((item, idx) => (
                <div key={`reg-skel-${idx}`} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-2">
                    <Skeleton className={`h-5 ${item.codeW} rounded bg-teal-100/70`} shimmer={true} />
                    <Skeleton className={`h-4 ${item.nameW} rounded bg-slate-200`} shimmer={true} />
                  </div>
                  <Skeleton className={`h-4 ${item.countW} rounded bg-slate-200`} shimmer={true} />
                </div>
              ))}
            </div>
          ) : !stats || (stats.regionalDistribution || []).length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">No regional data available</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {(stats.regionalDistribution || []).slice(0, 6).map((reg) => (
                <div key={reg.region} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                      {reg.region}
                    </span>
                    <span className="font-semibold text-gray-800">{reg.region} Corridor</span>
                  </div>
                  <span className="font-bold text-gray-900 font-mono">{reg.count} Centers</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

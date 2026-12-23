import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { RegionalBranchTelemetry } from '../types';
import {
  Building2,
  TrendingUp,
  Users,
  Award,
  Clock,
  IndianRupee,
  Activity,
  CheckCircle2,
  MapPin,
  Sparkles,
  ShieldCheck,
  Phone,
  BarChart3
} from 'lucide-react';

export const BranchTelemetry: React.FC = () => {
  const { token, user } = useAuth();
  const [branches, setBranches] = useState<RegionalBranchTelemetry[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchTelemetry = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/branch-telemetry/overview', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBranches(data.branches || []);
        setSummary(data.summary || null);
      }
    } catch (err) {
      console.error('Failed to load branch telemetry', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTelemetry();
  }, []);

  return (
    <div id="branch-telemetry-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800 shrink-0">
            <Activity className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Regional Branch Telemetry & Operations Command</h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                South India Multi-Depot Network
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              Live operational metrics across Madurai HQ, Chennai, Coimbatore, Kochi, and Bengaluru branches. Tracks monthly QA testing velocity, revenue, customer satisfaction, and SLA turnaround times.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-gray-600 bg-gray-50 px-4 py-2 rounded-xl border border-gray-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Synchronized Fleet Telemetry</span>
        </div>
      </div>

      {/* Summary KPI Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Network Monthly Revenue</span>
              <IndianRupee className="w-5 h-5 text-teal-700" />
            </div>
            <div className="text-3xl font-black text-teal-900">
              ₹{(summary.totalRevenueInr / 100000).toFixed(2)} L
            </div>
            <p className="text-xs text-gray-500 font-medium mt-1">Total across 5 regional depots</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Monthly QA Audits Completed</span>
              <TrendingUp className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="text-3xl font-black text-indigo-700">
              {summary.totalQaAchieved}
            </div>
            <p className="text-xs text-indigo-700 font-medium mt-1">Machines certified this month</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Active Field Physicists</span>
              <Users className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="text-3xl font-black text-emerald-700">
              {summary.totalEngineers}
            </div>
            <p className="text-xs text-emerald-700 font-medium mt-1">Certified DipRP engineers on road</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Average Network CSAT</span>
              <Award className="w-5 h-5 text-amber-600" />
            </div>
            <div className="text-3xl font-black text-amber-600">
              {summary.avgSatisfactionScore}%
            </div>
            <p className="text-xs text-gray-500 font-medium mt-1">Customer satisfaction index</p>
          </div>
        </div>
      )}

      {/* Regional Branch Cards */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Regional Depot Performance Telemetry</h3>
          <span className="text-xs text-gray-500">{branches.length} Regional Hubs Operational</span>
        </div>

        {loading ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-800 border-t-transparent mb-3" />
            <p className="text-sm font-medium text-gray-600">Syncing regional branch telemetry...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {branches.map(branch => {
              const achievementPct = Math.min(100, Math.round((branch.monthlyQaAchieved / branch.monthlyQaTarget) * 100));

              return (
                <div
                  key={branch.branchId}
                  className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-teal-400 transition-all"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-teal-800 shrink-0" />
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                          {branch.region.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                        {branch.hubCity}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-gray-900 leading-snug mb-1">
                      {branch.branchName}
                    </h4>

                    <p className="text-xs text-gray-600 mb-4">
                      Depot Manager: <strong className="text-gray-900">{branch.managerName}</strong>
                    </p>

                    {/* Progress Bar: Target vs Achieved */}
                    <div className="space-y-1 mb-4 bg-gray-50 p-3 rounded-xl border border-gray-200">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-gray-700">Monthly QA Velocity</span>
                        <span className="text-teal-800">{branch.monthlyQaAchieved} / {branch.monthlyQaTarget} ({achievementPct}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-teal-700 h-full rounded-full transition-all duration-500"
                          style={{ width: `${achievementPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">Field Physicists</span>
                        <span className="text-sm font-black text-gray-900">{branch.activeFieldEngineers} on duty</span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">Active AMCs</span>
                        <span className="text-sm font-black text-gray-900">{branch.activeAmcUnits} units</span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">Monthly Revenue</span>
                        <span className="text-sm font-black text-emerald-800">₹{(branch.revenueInr / 100000).toFixed(2)} L</span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">Avg Turnaround</span>
                        <span className="text-sm font-black text-indigo-700">{branch.avgTurnaroundHours} hrs</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer CSAT */}
                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-gray-500">Customer Satisfaction:</span>
                    <span className="font-extrabold text-amber-600 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      {branch.customerSatisfactionScore}% CSAT
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Network Overview Table */}
      <div className="mt-8 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
        <h3 className="text-base font-bold text-gray-900 mb-1">South India Operational Comparison Matrix</h3>
        <p className="text-xs text-gray-500 mb-4">
          Cross-branch auditing of testing capacity, turn-around times, and regional compliance health.
        </p>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
            <thead className="bg-gray-50 font-bold text-gray-700 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Branch & Territory</th>
                <th className="py-3 px-4">Hub City</th>
                <th className="py-3 px-4">Engineers</th>
                <th className="py-3 px-4">Target / Achieved</th>
                <th className="py-3 px-4">Active AMCs</th>
                <th className="py-3 px-4">Monthly Revenue</th>
                <th className="py-3 px-4">Avg SLA Turnaround</th>
                <th className="py-3 px-4">CSAT Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {branches.map(b => (
                <tr key={b.branchId} className="hover:bg-gray-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-gray-900">
                    {b.branchName}
                  </td>
                  <td className="py-3 px-4 text-gray-600 font-medium">{b.hubCity}</td>
                  <td className="py-3 px-4 font-bold text-teal-800">{b.activeFieldEngineers}</td>
                  <td className="py-3 px-4 font-semibold text-gray-800">{b.monthlyQaAchieved} / {b.monthlyQaTarget}</td>
                  <td className="py-3 px-4 text-gray-700 font-medium">{b.activeAmcUnits}</td>
                  <td className="py-3 px-4 font-bold text-emerald-800">₹{b.revenueInr.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 text-gray-700 font-mono">{b.avgTurnaroundHours} Hours</td>
                  <td className="py-3 px-4 font-bold text-amber-600">{b.customerSatisfactionScore}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

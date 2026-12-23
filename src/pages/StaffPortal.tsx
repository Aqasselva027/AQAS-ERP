import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  FileText, 
  ShieldCheck, 
  Receipt, 
  Headphones, 
  CheckCircle2, 
  ExternalLink,
  Clock,
  RefreshCw
} from 'lucide-react';
import { StaffPortalSkeleton } from '../components/skeletons';

export const StaffPortal: React.FC = () => {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [deskStats, setDeskStats] = useState<any>(null);

  const fetchStaffData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDeskStats(data.stats);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffData();
  }, [token]);

  if (loading) {
    return <StaffPortalSkeleton />;
  }

  return (
    <div id="staff-portal-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-150">
      
      {/* Header */}
      <div className="bg-amber-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-amber-800 text-amber-200 text-xs font-semibold border border-amber-700">
                STAFF WORKSPACE
              </span>
              <span className="text-xs text-amber-300">Department: {user?.department || 'Operations'}</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Operational Staff Portal — {user?.designation}
            </h1>
            <p className="text-xs text-amber-200 mt-1 max-w-2xl">
              Internal processing workspace for regulatory eLORA documentation, QA testing data verification, customer connect, and billing reconciliation.
            </p>
          </div>

          <div className="text-right hidden sm:block">
            <div className="text-xs text-amber-300">Staff Member</div>
            <div className="text-sm font-bold text-white">{user?.employeeName}</div>
            <div className="text-[11px] text-amber-400">{user?.designation}</div>
          </div>
        </div>
      </div>

      {/* Departmental Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* eLORA Regulatory Desk */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-teal-800 mb-3">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-sm font-bold">eLORA Regulatory</h3>
            </div>
            <p className="text-xs text-gray-500">
              Institution registration, AERB layout approvals, equipment procurement NOCs and RSO registration tracking.
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-gray-700">
                <span>Institutes in Queue:</span>
                <span className="font-bold">28</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Pending Approvals:</span>
                <span className="font-bold text-amber-600">12</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100">
            <span className="text-[11px] font-semibold text-teal-700">Lead: Gayathri</span>
          </div>
        </div>

        {/* Quality Assurance Desk */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-800 mb-3">
              <FileText className="w-5 h-5" />
              <h3 className="text-sm font-bold">QA & CJR Desk</h3>
            </div>
            <p className="text-xs text-gray-500">
              Verification of on-site measurements, collimator tests, radiation output calculations, and CJR generation.
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-gray-700">
                <span>Draft Reports:</span>
                <span className="font-bold">19</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Under Review:</span>
                <span className="font-bold text-indigo-600">7</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100">
            <span className="text-[11px] font-semibold text-indigo-700">Officer: Sujithra</span>
          </div>
        </div>

        {/* Accounts & Administration */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-800 mb-3">
              <Receipt className="w-5 h-5" />
              <h3 className="text-sm font-bold">Accounts & Billing</h3>
            </div>
            <p className="text-xs text-gray-500">
              Proforma invoices, tax invoices, GST reconciliation, and travel expense verification for engineers.
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-gray-700">
                <span>Invoices Pending:</span>
                <span className="font-bold">34</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Expense Claims:</span>
                <span className="font-bold text-emerald-600">8</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100">
            <span className="text-[11px] font-semibold text-emerald-700">In-Charge: Dharani</span>
          </div>
        </div>

        {/* Customer Connect */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-800 mb-3">
              <Headphones className="w-5 h-5" />
              <h3 className="text-sm font-bold">Customer Connect</h3>
            </div>
            <p className="text-xs text-gray-500">
              Diagnostic center follow-ups, renewal reminders, technician scheduling, and service ticket coordination.
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-gray-700">
                <span>Active Enquiries:</span>
                <span className="font-bold">42</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Call Schedule:</span>
                <span className="font-bold text-amber-600">16 Today</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100">
            <span className="text-[11px] font-semibold text-amber-700">Officer: Kirubha</span>
          </div>
        </div>

      </div>

    </div>
  );
};

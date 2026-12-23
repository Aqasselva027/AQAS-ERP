import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { RoleBadge } from './RoleBadge';
import { 
  LogOut, 
  Terminal, 
  Users, 
  LayoutDashboard, 
  ShieldCheck, 
  Smartphone, 
  ChevronDown,
  Building2,
  RefreshCw,
  Radio,
  CheckSquare,
  FileText,
  Award,
  Wrench,
  Receipt,
  FileCheck2,
  Compass,
  BadgeCheck,
  Shield,
  Radar,
  Activity,
  Sparkles,
  ShieldAlert,
  Calculator,
  FileSpreadsheet,
  FileCheck,
  AlertOctagon,
  GraduationCap,
  QrCode,
  Trash2,
  Flame,
  Scale,
  Gauge,
  ClipboardCheck,
  Scan,
  Coins,
  Search,
  X
} from 'lucide-react';

interface Props {
  currentTab: string;
  onSelectTab: (tab: string) => void;
}

export const Navbar: React.FC<Props> = ({ currentTab, onSelectTab }) => {
  const { user, logout, switchUser } = useAuth();
  const [showSwitchMenu, setShowSwitchMenu] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'ALL' | 'REGULATORY' | 'OPERATIONS' | 'COMMERCIAL' | 'PORTALS'>('ALL');
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const testAccounts = [
    { id: '1', name: 'Selvaraj', role: 'DEVELOPER', desig: 'Developer' },
    { id: '2', name: 'Akshaya', role: 'ADMIN', desig: 'Operations Admin' },
    { id: '3', name: 'MD Vel', role: 'MD', desig: 'Managing Director' },
    { id: '4', name: 'Dharani', role: 'STAFF', desig: 'Accounts / Assistant' },
    { id: '5', name: 'Gayathri', role: 'STAFF', desig: 'eLORA Lead' },
    { id: '6', name: 'Sujithra', role: 'STAFF', desig: 'QA Staff' },
    { id: '8', name: 'Sudhakar', role: 'ENGINEER', desig: 'North Regional QA' },
    { id: '9', name: 'Agilan', role: 'ENGINEER', desig: 'South Regional QA' },
  ];

  const handleSwitchAccount = async (targetId: string) => {
    if (targetId === user.id) {
      setShowSwitchMenu(false);
      return;
    }
    setSwitching(true);
    await switchUser(targetId);
    setSwitching(false);
    setShowSwitchMenu(false);
  };

  // Full module registry with categories
  const allModules = [
    // Regulatory & Medical Physics
    { id: 'dicom-qc', label: 'DICOM QC & MTF', icon: Scan, category: 'REGULATORY' },
    { id: 'type-approval', label: 'Type Approval & FAT', icon: FileCheck, category: 'REGULATORY' },
    { id: 'radiotherapy-bureau', label: 'Oncology & Linac', icon: ShieldCheck, category: 'REGULATORY' },
    { id: 'emergency-response', label: 'Radiological Emergency', icon: Flame, category: 'REGULATORY' },
    { id: 'nabh-dossier', label: 'NABH Audit Dossier', icon: ClipboardCheck, category: 'REGULATORY' },
    { id: 'proficiency-testing', label: 'Proficiency Testing', icon: Scale, category: 'REGULATORY' },
    { id: 'training-academy', label: 'CME Academy', icon: GraduationCap, category: 'REGULATORY' },
    { id: 'certificate-vault', label: 'Cert Trust Vault', icon: QrCode, category: 'REGULATORY' },
    { id: 'decommissioning-bureau', label: 'Decommissioning', icon: Trash2, category: 'REGULATORY' },
    { id: 'patient-dose', label: 'Patient Dose DRL', icon: Activity, category: 'REGULATORY' },
    { id: 'aerb-accreditation', label: 'AERB Recognition', icon: Award, category: 'REGULATORY' },
    { id: 'incidents', label: 'Incident Bureau', icon: AlertOctagon, category: 'REGULATORY' },
    { id: 'drs-readiness', label: 'DRS Audit Suite', icon: ShieldCheck, category: 'REGULATORY' },
    { id: 'rso-vault', label: 'RSO Audit Vault', icon: ShieldAlert, category: 'REGULATORY' },
    { id: 'qa-tolerance', label: 'Tolerance Suite', icon: Calculator, category: 'REGULATORY' },
    { id: 'ai-copilot', label: 'Physics AI Copilot', icon: Sparkles, category: 'REGULATORY' },
    { id: 'elora', label: 'eLORA Desk', icon: Award, category: 'REGULATORY' },
    { id: 'cjr', label: 'CJR Certificates', icon: FileCheck2, category: 'REGULATORY' },
    { id: 'tld-pms', label: 'TLD & PMS Badges', icon: BadgeCheck, category: 'REGULATORY' },
    { id: 'shielding-survey', label: 'Room Shielding', icon: Shield, category: 'REGULATORY' },
    { id: 'dosimetry-lab', label: 'Calibration Lab', icon: Radio, category: 'REGULATORY' },

    // Core Operations
    { id: 'tube-prognostics', label: 'Tube Prognostics', icon: Gauge, category: 'OPERATIONS' },
    { id: 'field-logistics', label: 'Logistics & TA/DA', icon: Compass, category: 'OPERATIONS' },
    { id: 'fsr-desk', label: 'Digital FSR', icon: FileCheck, category: 'OPERATIONS' },
    { id: 'toolkit-hub', label: 'Toolkit & Lockout', icon: Wrench, category: 'OPERATIONS' },
    { id: 'institutes', label: 'Institutes Directory', icon: Building2, category: 'OPERATIONS' },
    { id: 'equipment', label: 'Equipment Registry', icon: Radio, category: 'OPERATIONS' },
    { id: 'tasks', label: 'Tasks & Workflow', icon: CheckSquare, category: 'OPERATIONS' },
    { id: 'qa-pending', label: 'QA Dispatch Desk', icon: FileText, category: 'OPERATIONS' },
    { id: 'trips', label: 'Field Trips', icon: Compass, category: 'OPERATIONS' },

    // Commercial & Asset Service
    { id: 'regulatory-tariffs', label: 'Multi-State Tariffs', icon: Coins, category: 'COMMERCIAL' },
    { id: 'shielding-supply', label: 'Shielding Supply', icon: Shield, category: 'COMMERCIAL' },
    { id: 'proposals', label: 'Proposals & AMC', icon: FileSpreadsheet, category: 'COMMERCIAL' },
    { id: 'amc-ppm', label: 'AMC & PPM Manager', icon: Wrench, category: 'COMMERCIAL' },
    { id: 'billing', label: 'Billing & Quotes', icon: Receipt, category: 'COMMERCIAL' },
    { id: 'spares', label: 'Spares & Service', icon: Wrench, category: 'COMMERCIAL' },
    { id: 'compliance-radar', label: 'Compliance Radar', icon: Radar, category: 'COMMERCIAL' },
    { id: 'client-portal', label: 'Hospital Portal', icon: Activity, category: 'COMMERCIAL' },

    // Portals
    { id: 'branch-telemetry', label: 'Branch Telemetry', icon: Activity, category: 'PORTALS' },
    { id: 'developer', label: 'Developer Center', icon: Terminal, category: 'PORTALS', devOnly: true },
    { id: 'md', label: 'MD Executive Desk', icon: LayoutDashboard, category: 'PORTALS' },
    { id: 'admin', label: 'Admin Portal', icon: ShieldCheck, category: 'PORTALS' },
    { id: 'engineer', label: 'Field Engineer App', icon: Smartphone, category: 'PORTALS' },
    { id: 'staff', label: 'Staff Workspace', icon: Users, category: 'PORTALS' },
  ];

  // Keyboard shortcut listener for Ctrl+K or /
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(prev => !prev);
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        setSearchModalOpen(true);
      } else if (e.key === 'Escape' && searchModalOpen) {
        setSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchModalOpen]);

  useEffect(() => {
    if (searchModalOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearchQuery('');
    }
  }, [searchModalOpen]);

  // Filter modules by role accessibility
  const roleFilteredModules = allModules.filter(m => {
    if (m.devOnly && user.role !== 'DEVELOPER') return false;
    return true;
  });

  const categories = [
    { id: 'ALL', label: 'All Desks', count: roleFilteredModules.length },
    { id: 'REGULATORY', label: 'AERB & Physics', count: roleFilteredModules.filter(m => m.category === 'REGULATORY').length },
    { id: 'OPERATIONS', label: 'Operations', count: roleFilteredModules.filter(m => m.category === 'OPERATIONS').length },
    { id: 'COMMERCIAL', label: 'Commercial & AMC', count: roleFilteredModules.filter(m => m.category === 'COMMERCIAL').length },
    { id: 'PORTALS', label: 'Role Desks', count: roleFilteredModules.filter(m => m.category === 'PORTALS').length }
  ];

  const visibleModules = roleFilteredModules.filter(m => {
    if (activeCategory === 'ALL') return true;
    return m.category === activeCategory;
  });

  const searchedModules = roleFilteredModules.filter(m => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return m.label.toLowerCase().includes(q) || m.id.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
  });

  const activeModuleItem = allModules.find(m => m.id === currentTab);

  return (
    <header id="aqas-main-navbar" className="bg-white border-b border-slate-200/90 sticky top-0 z-40 shadow-xs">
      
      {/* Top Primary Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand & Identity */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-teal-800 flex items-center justify-center text-white font-bold shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-gray-900">AQAS ERP</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                  Phase 10 Safety & QA
                </span>
              </div>
              <p className="text-[11px] text-gray-500 font-medium hidden sm:block">Advanced QA Services (OPC) Private Limited</p>
            </div>
          </div>

          {/* Quick Find Button */}
          <div className="flex-1 max-w-xs hidden md:block">
            <button
              onClick={() => setSearchModalOpen(true)}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-gray-400 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-gray-400" />
                <span>Search 40+ Desks...</span>
              </div>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white border border-gray-200 rounded text-gray-500 shadow-2xs">
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Category Filter Pills (Desktop) */}
          <div className="hidden xl:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200 text-xs">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeCategory === cat.id
                    ? 'bg-white text-teal-900 shadow-xs font-bold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  activeCategory === cat.id ? 'bg-teal-100 text-teal-800' : 'bg-gray-200/80 text-gray-600'
                }`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>

          {/* Right Section: Role Switcher & User Profile */}
          <div className="flex items-center gap-2 shrink-0">
            
            {/* Search trigger on mobile */}
            <button
              onClick={() => setSearchModalOpen(true)}
              className="md:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              title="Search modules"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Role Switcher */}
            {(user.role === 'DEVELOPER' || user.role === 'ADMIN') && (
              <div className="relative">
                <button
                  id="btn-switch-account"
                  onClick={() => setShowSwitchMenu(!showSwitchMenu)}
                  disabled={switching}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-300 rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer"
                  title="Simulate user roles to verify workflows"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${switching ? 'animate-spin text-teal-600' : 'text-gray-500'}`} />
                  <span className="hidden sm:inline">Role Switcher</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>

                {showSwitchMenu && (
                  <div id="role-switcher-dropdown" className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-3 py-1.5 border-b border-gray-100">
                      <p className="text-xs font-semibold text-gray-800 uppercase tracking-wider">Simulate Role View</p>
                      <p className="text-[11px] text-gray-500">Inspect live permissions</p>
                    </div>
                    <div className="max-h-64 overflow-y-auto py-1">
                      {testAccounts.map((acc) => (
                        <button
                          key={acc.id}
                          id={`switch-to-user-${acc.id}`}
                          onClick={() => handleSwitchAccount(acc.id)}
                          className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-teal-50 cursor-pointer ${
                            user.id === acc.id ? 'bg-teal-50/70 font-semibold' : ''
                          }`}
                        >
                          <div>
                            <div className="font-medium text-gray-900">{acc.name}</div>
                            <div className="text-gray-500 text-[11px]">{acc.desig}</div>
                          </div>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            acc.role === 'DEVELOPER' ? 'bg-purple-100 text-purple-700' :
                            acc.role === 'ADMIN' ? 'bg-blue-100 text-blue-700' :
                            acc.role === 'MD' ? 'bg-emerald-100 text-emerald-700' :
                            acc.role === 'ENGINEER' ? 'bg-teal-100 text-teal-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {acc.role}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Current User Info */}
            <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
              <div className="text-right hidden md:block">
                <div className="text-xs font-semibold text-gray-900">{user.employeeName}</div>
                <div className="text-[11px] text-gray-500">{user.designation}</div>
              </div>
              <RoleBadge role={user.role} />
            </div>

            {/* Logout Button */}
            <button
              id="btn-logout"
              onClick={logout}
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>

          </div>

        </div>
      </div>

      {/* Module Navigation Ribbon (Horizontal Scroll on Desktop & Mobile) */}
      <div className="border-t border-slate-200/80 bg-slate-50/90 px-4 sm:px-6 lg:px-8 py-1.5 overflow-x-auto scrollbar-thin">
        <div className="max-w-7xl mx-auto flex items-center gap-1.5 whitespace-nowrap min-w-max">
          {visibleModules.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-teal-800 text-white shadow-xs font-bold'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white border border-transparent hover:border-gray-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Quick Jump Modal */}
      {searchModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-start justify-center pt-20 px-4 animate-in fade-in duration-100"
          onClick={() => setSearchModalOpen(false)}
        >
          <div 
            className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b border-slate-100 flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to any module (e.g., Institutes, TLD, CJR, Billing, FSR)..."
                className="w-full text-sm text-gray-900 placeholder:text-gray-400 bg-transparent border-none outline-none py-1"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded-md cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto p-2 divide-y divide-slate-100">
              {searchedModules.length === 0 ? (
                <div className="py-8 text-center text-xs text-gray-500">
                  No modules found matching &quot;{searchQuery}&quot;
                </div>
              ) : (
                searchedModules.map((item) => {
                  const Icon = item.icon;
                  const isCurrent = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectTab(item.id);
                        setSearchModalOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        isCurrent ? 'bg-teal-50/80 font-bold text-teal-900' : 'hover:bg-slate-50 text-gray-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded-lg ${isCurrent ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-semibold">{item.label}</div>
                          <div className="text-[11px] text-gray-400 capitalize">{item.category.toLowerCase()} Desk</div>
                        </div>
                      </div>
                      {isCurrent && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                          Active Desk
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            <div className="p-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Press <kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-mono">ESC</kbd> to close</span>
              <span>{searchedModules.length} Modules Available</span>
            </div>
          </div>
        </div>
      )}

    </header>
  );
};

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  Lock, 
  User as UserIcon, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  AlertCircle, 
  ArrowRight,
  CheckCircle2,
  Terminal,
  Shield,
  Briefcase,
  UserCheck,
  Wrench
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    setErrorMessage(null);
    setLoading(true);

    const result = await login(username, password);
    if (!result.success) {
      setErrorMessage(result.error || 'Authentication failed. Please verify credentials.');
      setLoading(false);
    }
  };

  const quickLogins = [
    { label: 'Developer', username: 'dev', pass: 'dev', icon: Terminal, color: 'bg-purple-100 text-purple-800 border-purple-200' },
    { label: 'Admin', username: 'aqasadmin', pass: 'admin', icon: Shield, color: 'bg-blue-100 text-blue-800 border-blue-200' },
    { label: 'MD (Director)', username: 'aqasmd', pass: 'velmd', icon: Briefcase, color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    { label: 'Staff (eLORA)', username: 'aqaselora', pass: 'elora', icon: UserCheck, color: 'bg-amber-100 text-amber-800 border-amber-200' },
    { label: 'Field Engineer', username: 'sudhakar', pass: 'Engineer1$', icon: Wrench, color: 'bg-teal-100 text-teal-800 border-teal-200' },
  ];

  const handleQuickLogin = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      
      {/* Header Branding */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-teal-800 flex items-center justify-center text-white shadow-xs">
          <Building2 className="w-6 h-6" />
        </div>
        <h1 className="mt-4 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
          AQAS ERP
        </h1>
        <p className="mt-1 text-xs font-bold text-teal-800 uppercase tracking-wider">
          Advanced QA Services (OPC) Private Limited
        </p>
        <p className="text-xs text-slate-500 mt-0.5">
          Diagnostic Radiology X-Ray Quality Assurance & AERB Services
        </p>
      </div>

      {/* Main Login Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-xs rounded-2xl border border-slate-200/90 sm:px-8">
          
          <div className="mb-6 pb-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Secure Sign In</h2>
              <p className="text-xs text-slate-500">Enter your official company credentials</p>
            </div>
            <div className="p-1.5 rounded-lg bg-teal-50 text-teal-800 border border-teal-100">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>

          {errorMessage && (
            <div id="login-error-alert" className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span className="font-medium">{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Username or ID
              </label>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  id="login-username-input"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. dev, aqasadmin, sudhakar"
                  className="block w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-9 pr-10 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 transition-colors"
                />
                <button
                  type="button"
                  id="btn-toggle-password-visibility"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                id="btn-submit-login"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-5 border border-transparent rounded-lg text-xs font-bold text-white bg-teal-800 hover:bg-teal-900 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-teal-700/20 transition-all cursor-pointer disabled:opacity-70 shadow-xs"
              >
                {loading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>Sign In to ERP</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick-Select Simulation */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Phase 2 Role Test Quick-Select
              </span>
              <span className="text-[10px] text-teal-800 bg-teal-50 border border-teal-100 px-2 py-0.5 rounded font-semibold">
                Live Testing
              </span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {quickLogins.map((item) => {
                const Icon = item.icon;
                const isSelected = username === item.username;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleQuickLogin(item.username, item.pass)}
                    className={`flex items-center gap-1.5 p-2 rounded-lg border text-left transition-all cursor-pointer text-xs ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50 font-bold text-teal-950 shadow-2xs'
                        : 'border-slate-200 hover:border-teal-300 hover:bg-teal-50/50 text-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 mt-2 text-center">
              Click any role to autofill test credentials and review role-specific UI
            </p>
          </div>

          {/* Security Guarantee Notice */}
          <div className="mt-5 p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800">Salted SHA-256 Authentication:</strong> All passwords are encrypted with individual cryptographically generated salts. Zero plaintext transmission.
            </div>
          </div>

        </div>

        {/* Footer info */}
        <p className="mt-4 text-center text-xs text-slate-500">
          Target Database: Google Spreadsheet ID <code className="bg-white/80 px-1.5 py-0.5 rounded border border-slate-200 text-[10px] font-mono">1AY5kmPF...Ue32g</code>
        </p>
      </div>

    </div>
  );
};

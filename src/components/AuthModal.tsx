import React, { useState } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  GraduationCap,
  Shield,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  LogIn,
  UserPlus,
  Sparkles,
} from 'lucide-react';
import { User as UserType } from '../types';
import { translations, Language } from '../i18n';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserType, token: string) => void;
  lang: Language;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  lang,
}) => {
  const t = translations[lang];
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [portal, setPortal] = useState<'student' | 'admin'>('student');
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regStudentId, setRegStudentId] = useState('');
  const [regProgram, setRegProgram] = useState('Bachelor of Science in Information Technology');

  // Request state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/auth/${portal}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t.invalidCredentials);
      }

      setSuccessMsg(t.authSuccess);
      localStorage.setItem('mku_token', data.token);
      setTimeout(() => {
        onAuthSuccess(data.user, data.token);
        onClose();
      }, 400);
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/student/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          studentId: regStudentId || `MKU/${new Date().getFullYear()}/${Math.floor(10000 + Math.random() * 90000)}`,
          program: regProgram,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setSuccessMsg(t.authSuccess);
      localStorage.setItem('mku_token', data.token);
      setTimeout(() => {
        onAuthSuccess(data.user, data.token);
        onClose();
      }, 400);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[#ffffff] dark:bg-[#171717] rounded-3xl max-w-md w-full shadow-2xl border border-[#e5e5e5] dark:border-[#383838] overflow-hidden flex flex-col text-[#0d0d0d] dark:text-[#f9f9f9]">
        
        {/* Header */}
        <div className="p-6 border-b border-[#e5e5e5] dark:border-[#383838] bg-[#f9f9f9] dark:bg-[#212121]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] flex items-center justify-center font-black shadow-xs">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base text-[#0d0d0d] dark:text-white">SmartCampus MKU</h3>
                <p className="text-xs text-[#8e8e8e]">{t.campusSubtitle}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white hover:bg-[#e5e5e5] dark:hover:bg-[#2f2f2f] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 mt-5 p-1 bg-[#e5e5e5] dark:bg-[#171717] rounded-xl border border-[#d4d4d4] dark:border-[#383838]">
            {(['student', 'admin'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  setPortal(kind);
                  if (kind === 'admin') setMode('login');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  portal === kind
                    ? 'bg-[#ffffff] text-[#0d0d0d] dark:bg-[#2f2f2f] dark:text-white shadow-xs'
                    : 'text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white'
                }`}
              >
                {kind === 'student' ? (lang === 'fr' ? 'Espace étudiant' : 'Student access') : (lang === 'fr' ? 'Espace admin' : 'Admin access')}
              </button>
            ))}
          </div>

          {/* Public registration is limited to student accounts. */}
          {portal === 'student' && (
          <div className="flex mt-5 p-1 bg-[#e5e5e5] dark:bg-[#171717] rounded-xl border border-[#d4d4d4] dark:border-[#383838]">
            <button
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'login'
                  ? 'bg-[#ffffff] text-[#0d0d0d] dark:bg-[#2f2f2f] dark:text-white shadow-xs'
                  : 'text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t.login}</span>
            </button>
            <button
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'register'
                  ? 'bg-[#ffffff] text-[#0d0d0d] dark:bg-[#2f2f2f] dark:text-white shadow-xs'
                  : 'text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{t.register}</span>
            </button>
          </div>
          )}
        </div>

        {/* Body Form */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          
          {/* Notifications */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-semibold flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'login' ? (
            /* LOGIN FORM */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#676767] dark:text-[#b4b4b4] mb-1.5">
                  {t.emailAddress}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8e8e8e] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] rounded-xl text-xs text-[#0d0d0d] dark:text-white placeholder:text-[#8e8e8e] focus:outline-none font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#676767] dark:text-[#b4b4b4] mb-1.5">
                  {t.password}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8e8e8e] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] rounded-xl text-xs text-[#0d0d0d] dark:text-white placeholder:text-[#8e8e8e] focus:outline-none font-medium"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] disabled:opacity-50 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? t.loggingIn : t.signIn}</span>
              </button>

            </form>
          ) : (
            /* REGISTER FORM */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#676767] dark:text-[#b4b4b4] mb-1">
                  {t.fullName}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8e8e8e] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Aristote Kuji"
                    className="w-full pl-10 pr-3.5 py-2 bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] rounded-xl text-xs text-[#0d0d0d] dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#676767] dark:text-[#b4b4b4] mb-1">
                  {t.emailAddress}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8e8e8e] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="student@mku.ac.ke"
                    className="w-full pl-10 pr-3.5 py-2 bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] rounded-xl text-xs text-[#0d0d0d] dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#676767] dark:text-[#b4b4b4] mb-1">
                  {t.password}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8e8e8e] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2 bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] rounded-xl text-xs text-[#0d0d0d] dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                  <label className="block text-xs font-bold text-[#676767] dark:text-[#b4b4b4] mb-1">
                    {t.studentId}
                  </label>
                  <input
                    type="text"
                    value={regStudentId}
                    onChange={(e) => setRegStudentId(e.target.value)}
                    placeholder="BIT/2024/76182"
                    className="w-full px-3 py-2 bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] rounded-xl text-xs text-[#0d0d0d] dark:text-white focus:outline-none"
                  />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#676767] dark:text-[#b4b4b4] mb-1">
                  Program / Course
                </label>
                <input
                  type="text"
                  value={regProgram}
                  onChange={(e) => setRegProgram(e.target.value)}
                  placeholder="BSc Information Technology"
                  className="w-full px-3 py-2 bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] rounded-xl text-xs text-[#0d0d0d] dark:text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] disabled:opacity-50 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 mt-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>{loading ? 'Creating...' : t.register}</span>
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};

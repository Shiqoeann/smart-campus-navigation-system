import React from 'react';
import {
  Compass,
  Calendar,
  QrCode,
  Sparkles,
  Search,
  Shield,
  User as UserIcon,
  MapPin,
  Menu,
  X,
  GraduationCap,
  Volume2,
} from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  activeTab: 'dashboard' | 'map' | 'timetable' | 'admin';
  setActiveTab: (tab: 'dashboard' | 'map' | 'timetable' | 'admin') => void;
  currentUser: User | null;
  onOpenSearch: () => void;
  onOpenQR: () => void;
  onToggleAIChat: () => void;
  onOpenAuth: () => void;
  currentLocationName: string;
  isNavigating: boolean;
  onOpenNavigationHUD: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenSearch,
  onOpenQR,
  onToggleAIChat,
  onOpenAuth,
  currentLocationName,
  isNavigating,
  onOpenNavigationHUD,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & University Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center text-white shadow-sm shadow-indigo-200">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-indigo-900 via-blue-900 to-indigo-800 bg-clip-text text-transparent">
                  SmartCampus
                </span>
                <span className="text-xs px-2 py-0.5 rounded-md font-bold bg-blue-100 text-blue-800 border border-blue-200">
                  MKU Main
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                Mount Kenya University • Thika
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'dashboard'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Compass className="w-4 h-4" />
              Dashboard
            </button>

            <button
              onClick={() => setActiveTab('map')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'map'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <MapPin className="w-4 h-4" />
              Campus Map
            </button>

            <button
              onClick={() => setActiveTab('timetable')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'timetable'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Calendar className="w-4 h-4" />
              My Timetable
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Shield className="w-4 h-4" />
              Admin
            </button>
          </nav>

          {/* Action Tools & User Profile */}
          <div className="flex items-center gap-2">
            
            {/* Active Navigation HUD indicator if routing */}
            {isNavigating && (
              <button
                onClick={onOpenNavigationHUD}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white animate-pulse shadow-sm hover:bg-emerald-700 transition-colors"
                title="Active Walk Route in progress"
              >
                <Compass className="w-3.5 h-3.5" />
                Live Walk HUD
              </button>
            )}

            {/* Quick Search Button */}
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-600 hover:text-slate-900 text-xs font-medium border border-slate-200 transition-all"
              title="Search buildings, rooms, facilities (Ctrl+K)"
            >
              <Search className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Search MKU...</span>
              <kbd className="hidden lg:inline text-[10px] bg-white px-1.5 py-0.5 rounded border border-slate-300 text-slate-400 font-mono">
                ⌘K
              </kbd>
            </button>

            {/* QR Scanner Trigger */}
            <button
              onClick={onOpenQR}
              className="p-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/70 transition-colors"
              title="Scan Campus QR Code location"
            >
              <QrCode className="w-4 h-4" />
            </button>

            {/* AI Assistant Button */}
            <button
              onClick={onToggleAIChat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 text-white text-xs font-bold shadow-xs hover:shadow-indigo-200 hover:opacity-95 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="hidden sm:inline">Ask AI</span>
            </button>

            {/* Current Position Tag */}
            <div
              onClick={onOpenQR}
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] text-slate-600 cursor-pointer hover:bg-slate-200/60"
              title="Click to update GPS / QR location"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-semibold text-slate-700 truncate max-w-[110px]">
                {currentLocationName || 'Main Gate'}
              </span>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 md:hidden text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setMobileMenuOpen(false);
            }}
            className={`w-full px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 ${
              activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Compass className="w-4 h-4" />
            Dashboard
          </button>

          <button
            onClick={() => {
              setActiveTab('map');
              setMobileMenuOpen(false);
            }}
            className={`w-full px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 ${
              activeTab === 'map' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <MapPin className="w-4 h-4" />
            Campus Map
          </button>

          <button
            onClick={() => {
              setActiveTab('timetable');
              setMobileMenuOpen(false);
            }}
            className={`w-full px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 ${
              activeTab === 'timetable' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            My Timetable
          </button>

          <button
            onClick={() => {
              setActiveTab('admin');
              setMobileMenuOpen(false);
            }}
            className={`w-full px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 ${
              activeTab === 'admin' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Shield className="w-4 h-4" />
            Admin Portal
          </button>
        </div>
      )}
    </header>
  );
};

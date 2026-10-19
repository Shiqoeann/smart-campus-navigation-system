import React from 'react';
import {
  Compass,
  Calendar,
  MapPin,
  QrCode,
  Sparkles,
  Search,
  Shield,
  GraduationCap,
  Navigation,
  ChevronRight,
  ArrowRight,
  Globe,
  LogIn,
  LogOut,
  User,
  Sun,
  Moon,
  Star,
} from 'lucide-react';
import { User as UserType } from '../types';
import { translations, Language } from '../i18n';
import { useTheme } from '../theme';

interface SidebarProps {
  activeTab: 'dashboard' | 'map' | 'timetable' | 'admin';
  setActiveTab: (tab: 'dashboard' | 'map' | 'timetable' | 'admin') => void;
  currentUser: UserType | null;
  onOpenSearch: () => void;
  onOpenQR: () => void;
  onToggleAIChat: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  currentLocationName: string;
  isNavigating: boolean;
  onOpenNavigationHUD: () => void;
  todayClassesCount?: number;
  destinationName?: string;
  lang: Language;
  onToggleLang: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenSearch,
  onOpenQR,
  onToggleAIChat,
  onOpenAuth,
  onLogout,
  currentLocationName,
  isNavigating,
  onOpenNavigationHUD,
  todayClassesCount = 0,
  destinationName,
  lang,
  onToggleLang,
}) => {
  const t = translations[lang];
  const { theme, toggleTheme } = useTheme();
  const isAdmin = currentUser?.role !== 'STUDENT';

  return (
    <aside className="hidden md:flex flex-col w-64 lg:w-72 shrink-0 h-screen sticky top-0 bg-white dark:bg-[#171717] text-gray-900 dark:text-white border-r border-purple-100 dark:border-[#383838] z-30 select-none transition-colors duration-200">
      
      {/* 1. UNIVERSITY BRANDING & LOGO */}
      <div className="p-5 border-b border-purple-50 dark:border-[#383838]">
        <div 
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-md font-bold group-hover:scale-105 transition-transform shadow-purple-500/20">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-gray-900 dark:text-white">
                SmartCampus
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded font-black bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                MKU
              </span>
            </div>
            <p className="text-[11px] text-purple-700 dark:text-purple-300 font-medium truncate">
              {t.campusSubtitle}
            </p>
          </div>
        </div>

        {/* Live GPS / Location status pill */}
        <div 
          onClick={onOpenQR}
          className="mt-4 p-2.5 rounded-2xl bg-purple-50/50 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] flex items-center justify-between cursor-pointer hover:border-purple-400 dark:hover:border-purple-500 transition-colors"
          title={t.qrCalibrate}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-purple-600"></span>
            </span>
            <div className="min-w-0">
              <div className="text-[9px] uppercase font-black text-gray-400 dark:text-gray-400 tracking-wider">{t.currentLocation}</div>
              <div className="text-xs font-bold text-gray-900 dark:text-white truncate">
                {currentLocationName || 'Main Gate A'}
              </div>
            </div>
          </div>

          <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-white dark:bg-[#2f2f2f] px-2 py-0.5 rounded-lg border border-purple-200 dark:border-[#424242]">
            {t.calibrate}
          </span>
        </div>
      </div>

      {/* 2. ACTIVE NAVIGATION LIVE BANNER */}
      {isNavigating && (
        <div className="p-3 bg-purple-50 dark:bg-[#212121] border-b border-purple-100 dark:border-[#383838]">
          <button
            onClick={onOpenNavigationHUD}
            className="w-full p-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-between shadow-md transition-all group"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Navigation className="w-4 h-4 animate-bounce text-amber-300 shrink-0" />
              <div className="text-left min-w-0">
                <span className="text-[10px] uppercase font-black tracking-wider text-purple-200 block">
                  {t.walkingMode}
                </span>
                <span className="text-xs truncate block">
                  {destinationName || 'Destination'}
                </span>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      )}

      {/* 3. PRIMARY NAVIGATION TABS */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="space-y-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-extrabold text-xs transition-all ${
              activeTab === 'dashboard'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#212121]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Compass className="w-4 h-4" />
              <span>{t.dashboard}</span>
            </div>
            {activeTab === 'dashboard' && <ChevronRight className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setActiveTab('map')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-extrabold text-xs transition-all ${
              activeTab === 'map'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#212121]'
            }`}
          >
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4" />
              <span>{t.campusMap} (2D/3D)</span>
            </div>
            {activeTab === 'map' && <ChevronRight className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setActiveTab('timetable')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-extrabold text-xs transition-all ${
              activeTab === 'timetable'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#212121]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4" />
              <span>{t.myTimetable}</span>
            </div>
            {todayClassesCount > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                activeTab === 'timetable'
                  ? 'bg-white text-purple-700'
                  : 'bg-purple-100 text-purple-700 dark:bg-[#2f2f2f] dark:text-white'
              }`}>
                {todayClassesCount}
              </span>
            )}
          </button>

          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-extrabold text-xs transition-all ${
                activeTab === 'admin'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#212121]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-purple-500" />
                <span>{t.adminPanel}</span>
              </div>
              {activeTab === 'admin' && <ChevronRight className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Search, AI & Utilities Section */}
        <div className="space-y-1">
          <div className="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-wider px-3.5 mb-1.5">
            {t.quickNavigation}
          </div>

          <button
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-bold text-xs text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#212121] transition-all"
          >
            <div className="flex items-center gap-3">
              <Search className="w-4 h-4 text-purple-500" />
              <span>{t.searchTitle}</span>
            </div>
            <span className="text-[10px] bg-purple-50 dark:bg-[#2f2f2f] text-purple-700 dark:text-gray-400 px-1.5 py-0.5 rounded border border-purple-100 dark:border-[#424242]">⌘K</span>
          </button>

          <button
            onClick={onToggleAIChat}
            className="w-full mt-1 p-3 rounded-2xl bg-purple-50/50 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] hover:border-purple-400 dark:hover:border-purple-500 transition-all text-left flex items-center justify-between group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-7 h-7 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-gray-900 dark:text-white truncate">
                  {t.aiAssistant}
                </div>
                <div className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                  {t.aiAssistantSubtitle}
                </div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-purple-600 transition-colors" />
          </button>

          <button
            onClick={onOpenQR}
            className="w-full mt-2 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#212121] border border-purple-100 dark:border-[#383838] hover:border-purple-400 dark:hover:border-purple-500 transition-all text-left flex items-center gap-3 text-xs font-bold text-gray-700 dark:text-gray-300 hover:text-purple-600"
          >
            <QrCode className="w-4 h-4 text-purple-600" />
            <span>{t.scanQrTitle}</span>
          </button>
        </div>
      </div>

      {/* 4. FOOTER: Theme Switch, Language & User Profile */}
      <div className="p-3 border-t border-purple-50 dark:border-[#383838] bg-white dark:bg-[#171717] space-y-2">
        
        {/* Theme & Language Toggles Row */}
        <div className="grid grid-cols-2 gap-2">
          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-purple-50/70 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] text-gray-900 dark:text-white flex items-center justify-center gap-2 text-xs font-bold hover:bg-purple-100 dark:hover:bg-[#2f2f2f] transition-colors"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-purple-700" />
                <span>Dark</span>
              </>
            )}
          </button>

          {/* Language Toggle (EN / FR / SW) */}
          <button
            onClick={onToggleLang}
            className="p-2 rounded-xl bg-purple-50/70 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] text-purple-800 dark:text-purple-200 flex items-center justify-center gap-1.5 text-xs font-extrabold hover:bg-purple-100 dark:hover:bg-[#2f2f2f] transition-colors"
            title="Toggle Language (EN / FR / SW)"
          >
            <Globe className="w-3.5 h-3.5 text-purple-600" />
            <span className="uppercase">{lang}</span>
          </button>
        </div>

        {/* User Account / Auth Section */}
        {currentUser ? (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between p-2 rounded-2xl bg-purple-50/50 dark:bg-[#212121] border border-purple-100 dark:border-[#383838]">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                  {currentUser?.name?.charAt(0) || 'U'}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-gray-900 dark:text-white truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-gray-500 truncate">
                    {isAdmin ? t.adminRole : t.studentRole}
                  </div>
                </div>
              </div>

            </div>

            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold text-red-500 dark:text-red-400 bg-white dark:bg-[#212121] rounded-xl border border-purple-100 dark:border-[#383838] hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.logout}</span>
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white font-black text-xs rounded-2xl flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <LogIn className="w-4 h-4" />
            <span>{t.signIn} / {t.signUp}</span>
          </button>
        )}
      </div>

    </aside>
  );
};

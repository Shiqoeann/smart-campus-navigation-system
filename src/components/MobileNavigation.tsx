import React, { useState } from 'react';
import {
  Compass,
  Calendar,
  MapPin,
  QrCode,
  Sparkles,
  Search,
  Shield,
  GraduationCap,
  Menu,
  X,
  Navigation,
  ChevronRight,
  ArrowRight,
  Globe,
  LogIn,
  LogOut,
  User,
  Sun,
  Moon,
} from 'lucide-react';
import { User as UserType } from '../types';
import { translations, Language } from '../i18n';
import { useTheme } from '../theme';

interface MobileNavigationProps {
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

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const t = translations[lang];
  const { theme, toggleTheme } = useTheme();
  const isAdmin = currentUser?.role !== 'STUDENT';

  const handleSelectTab = (tab: 'dashboard' | 'map' | 'timetable' | 'admin') => {
    setActiveTab(tab);
    setDrawerOpen(false);
  };

  return (
    <>
      {/* 1. TOP MOBILE HEADER BAR */}
      <header className="md:hidden sticky top-0 z-40 bg-white dark:bg-[#171717] text-gray-900 dark:text-white border-b border-purple-100 dark:border-[#383838] px-3.5 h-14 flex items-center justify-between shadow-xs select-none">
        
        {/* Brand & Logo */}
        <div 
          onClick={() => handleSelectTab('dashboard')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-black shadow-xs">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm tracking-tight text-gray-900 dark:text-white">
                SmartCampus
              </span>
              <span className="text-[9px] px-1 py-0.2 rounded font-black bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                MKU
              </span>
            </div>
          </div>
        </div>

        {/* Quick Action Icons */}
        <div className="flex items-center gap-1.5">
          {/* Active Navigation Floating Pill */}
          {isNavigating && (
            <button
              onClick={onOpenNavigationHUD}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-purple-600 text-white animate-pulse shadow-xs"
            >
              <Navigation className="w-3 h-3 text-amber-300" />
              <span>HUD</span>
            </button>
          )}

          {/* Quick Theme Toggle (Sun / Moon) */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-purple-50/60 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] text-gray-800 dark:text-white"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle Dark / Light theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-purple-700" />
            )}
          </button>

          {/* Quick Language Toggle */}
          <button
            onClick={onToggleLang}
            className="px-2 py-1.5 rounded-xl bg-purple-50/60 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase"
            title="Toggle Language"
          >
            {lang}
          </button>

          {/* Quick Search */}
          <button
            onClick={onOpenSearch}
            className="p-2 rounded-xl bg-purple-50/60 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] text-gray-800 dark:text-white transition-colors"
            aria-label={t.searchPlaceholder}
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Hamburger Drawer Toggle */}
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="p-2 rounded-xl bg-purple-50/60 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] text-gray-800 dark:text-white transition-colors"
            aria-label="Menu"
          >
            {drawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* 2. MOBILE SLIDE-OVER DRAWER MENU */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-4/5 max-w-xs bg-white dark:bg-[#171717] text-gray-900 dark:text-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200 border-r border-purple-100 dark:border-[#383838]">
            
            {/* Drawer Header */}
            <div className="p-4 border-b border-purple-100 dark:border-[#383838] flex items-center justify-between bg-purple-50/40 dark:bg-[#212121]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-black">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">
                    SmartCampus MKU
                  </h3>
                  <p className="text-[10px] text-purple-700 dark:text-purple-300">{t.campusSubtitle}</p>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-purple-100 dark:hover:bg-[#2f2f2f]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live GPS Location Pill */}
            <div className="p-3 bg-purple-50/30 dark:bg-[#1e1e1e] border-b border-purple-100 dark:border-[#383838]">
              <div 
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenQR();
                }}
                className="p-2.5 rounded-xl bg-white dark:bg-[#2f2f2f] border border-purple-100 dark:border-[#383838] flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-600"></span>
                  </span>
                  <div className="min-w-0">
                    <div className="text-[9px] uppercase font-black text-gray-400 dark:text-gray-500">{t.currentLocation}</div>
                    <div className="text-xs font-bold text-gray-900 dark:text-white truncate">
                      {currentLocationName || 'Gate A'}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-[#383838] px-2 py-0.5 rounded-md border border-purple-200 dark:border-[#424242]">
                  QR
                </span>
              </div>
            </div>

            {/* Navigation List */}
            <div className="flex-1 p-3 space-y-1.5 overflow-y-auto">
              <div className="text-[10px] font-black uppercase tracking-wider text-purple-900 dark:text-purple-200 px-2 pt-1">
                {t.campusNavigation}
              </div>

              <button
                onClick={() => handleSelectTab('dashboard')}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-[#212121] hover:text-purple-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Compass className="w-4 h-4" />
                  <span>{t.dashboard}</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-60" />
              </button>

              <button
                onClick={() => handleSelectTab('map')}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold transition-colors ${
                  activeTab === 'map'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-[#212121] hover:text-purple-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4" />
                  <span>{t.campusMap} (2D/3D)</span>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-100 dark:bg-[#2f2f2f] text-purple-700 dark:text-purple-300 font-black">
                  3D Tour
                </span>
              </button>

              <button
                onClick={() => handleSelectTab('timetable')}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold transition-colors ${
                  activeTab === 'timetable'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-[#212121] hover:text-purple-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4" />
                  <span>{t.timetable}</span>
                </div>
                {todayClassesCount > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 dark:bg-[#2f2f2f] text-purple-700 dark:text-white font-black">
                    {todayClassesCount}
                  </span>
                )}
              </button>

              {isAdmin && <button
                onClick={() => handleSelectTab('admin')}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold transition-colors ${
                  activeTab === 'admin'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-[#212121] hover:text-purple-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-purple-600" />
                  <span>{t.administration}</span>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-100 dark:bg-[#2f2f2f] text-purple-700 dark:text-purple-300 font-black uppercase">
                  Staff
                </span>
              </button>}

              {/* Theme & Language Quick Switches in Drawer */}
              <div className="pt-2 grid grid-cols-2 gap-2">
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-xl bg-purple-50/60 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] text-gray-900 dark:text-white flex items-center justify-center gap-2 text-xs font-bold"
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

                <button
                  onClick={onToggleLang}
                  className="p-2 rounded-xl bg-purple-50/60 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] text-purple-800 dark:text-purple-200 flex items-center justify-center gap-1.5 text-xs font-extrabold"
                >
                  <Globe className="w-3.5 h-3.5 text-purple-600" />
                  <span className="uppercase">{lang}</span>
                </button>
              </div>

              {/* Smart Actions */}
              <div className="pt-2">
                <div className="text-[10px] font-black uppercase tracking-wider text-purple-900 dark:text-purple-200 px-2 pb-1.5">
                  {t.facilitiesAndServices}
                </div>

                <button
                  onClick={() => {
                    setDrawerOpen(false);
                    onToggleAIChat();
                  }}
                  className="w-full p-2.5 rounded-xl bg-purple-50/50 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] text-left flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-gray-900 dark:text-white truncate">
                        {t.aiAssistant}
                      </div>
                      <div className="text-[10px] text-gray-500 truncate">{t.aiAssistantSubtitle}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
                </button>

                <button
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenQR();
                  }}
                  className="w-full mt-2 p-2.5 rounded-xl bg-purple-50/50 dark:bg-[#212121] border border-purple-100 dark:border-[#383838] flex items-center gap-2.5 text-xs font-bold text-gray-700 dark:text-gray-300"
                >
                  <QrCode className="w-4 h-4 text-purple-600" />
                  <span>{t.scanQrTitle}</span>
                </button>
              </div>
            </div>

            {/* Auth & Role Switcher in Drawer Footer */}
            <div className="p-3 border-t border-purple-100 dark:border-[#383838] bg-purple-50/40 dark:bg-[#212121]">
              {currentUser ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-[#171717] border border-purple-100 dark:border-[#383838]">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center font-black text-xs">
                        {currentUser?.name?.charAt(0) || 'U'}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-gray-900 dark:text-white truncate">
                          {currentUser.name}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {isAdmin ? t.adminRole : t.studentRole}
                        </div>
                      </div>
                    </div>

                  </div>

                  <button
                    onClick={() => {
                      setDrawerOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold text-red-500 dark:text-red-400 bg-white dark:bg-[#171717] rounded-xl border border-purple-100 dark:border-[#383838]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.logout}</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t.signIn} / {t.signUp}</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* 3. MOBILE BOTTOM NAVIGATION BAR (FIXED) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#171717]/95 backdrop-blur-lg border-t border-purple-100 dark:border-[#383838] shadow-xl px-2 py-1 flex items-center justify-around select-none text-gray-800 dark:text-white">
        
        {/* Dashboard */}
        <button
          onClick={() => handleSelectTab('dashboard')}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
            activeTab === 'dashboard'
              ? 'text-purple-600 dark:text-purple-400 font-black'
              : 'text-gray-400 hover:text-purple-600 dark:hover:text-white font-medium'
          }`}
        >
          <Compass className={`w-5 h-5 ${activeTab === 'dashboard' ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[10px] mt-0.5">{t.dashboard}</span>
        </button>

        {/* Map */}
        <button
          onClick={() => handleSelectTab('map')}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
            activeTab === 'map'
              ? 'text-purple-600 dark:text-purple-400 font-black'
              : 'text-gray-400 hover:text-purple-600 dark:hover:text-white font-medium'
          }`}
        >
          <MapPin className={`w-5 h-5 ${activeTab === 'map' ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[10px] mt-0.5">{t.campusMap}</span>
        </button>

        {/* Center QR Scan Floating Button */}
        <div className="relative -top-2">
          <button
            onClick={onOpenQR}
            className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-transform border-2 border-white dark:border-[#171717] shadow-purple-600/30"
            aria-label={t.scanQrTitle}
            title={t.scanQrTitle}
          >
            <QrCode className="w-5 h-5" />
          </button>
        </div>

        {/* Timetable */}
        <button
          onClick={() => handleSelectTab('timetable')}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all relative ${
            activeTab === 'timetable'
              ? 'text-purple-600 dark:text-purple-400 font-black'
              : 'text-gray-400 hover:text-purple-600 dark:hover:text-white font-medium'
          }`}
        >
          <Calendar className={`w-5 h-5 ${activeTab === 'timetable' ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[10px] mt-0.5">{t.timetable}</span>
          {todayClassesCount > 0 && (
            <span className="absolute top-0 right-2 w-2 h-2 rounded-full bg-purple-600" />
          )}
        </button>

        {/* AI Assistant */}
        <button
          onClick={onToggleAIChat}
          className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-gray-400 hover:text-purple-600 dark:hover:text-white transition-all"
        >
          <Sparkles className="w-5 h-5 text-purple-600" />
          <span className="text-[10px] mt-0.5">AI</span>
        </button>

      </nav>
    </>
  );
};

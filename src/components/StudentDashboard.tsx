import React from 'react';
import {
  Compass,
  Calendar,
  MapPin,
  QrCode,
  Sparkles,
  ArrowRight,
  Clock,
  BookOpen,
  User as UserIcon,
  CheckCircle2,
  Building2,
  Search,
  HeartPulse,
  Wifi,
  Shield,
  Layers,
  GraduationCap,
  Star,
  Play,
  Box,
} from 'lucide-react';
import { User, NextClassResponse, TimetableEntry, Building, Room, FavoritePlace } from '../types';
import { translations, Language } from '../i18n';
import { FavoritesSection } from './FavoritesSection';

interface StudentDashboardProps {
  user: User | null;
  nextClass: NextClassResponse | null;
  todayClasses: TimetableEntry[];
  buildings: Building[];
  rooms: Room[];
  favorites: FavoritePlace[];
  onAddFavorite: (fav: Omit<FavoritePlace, 'id' | 'addedAt'>) => void;
  onRemoveFavorite: (id: string) => void;
  onNavigateToFavorite: (fav: FavoritePlace) => void;
  onViewOnMap: (fav: FavoritePlace) => void;
  onNavigateToNextClass: () => void;
  onNavigateToClass: (entry: TimetableEntry) => void;
  onOpenTimetable: () => void;
  onOpenMap: () => void;
  onOpenQR: () => void;
  onOpenSearch: () => void;
  onOpenAIChat: () => void;
  onOpenCampusTour: () => void;
  onSelectBuilding: (buildingName: string) => void;
  lang: Language;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  user,
  nextClass,
  todayClasses,
  buildings,
  rooms,
  favorites,
  onAddFavorite,
  onRemoveFavorite,
  onNavigateToFavorite,
  onViewOnMap,
  onNavigateToNextClass,
  onNavigateToClass,
  onOpenTimetable,
  onOpenMap,
  onOpenQR,
  onOpenSearch,
  onOpenAIChat,
  onOpenCampusTour,
  onSelectBuilding,
  lang,
}) => {
  const t = translations[lang];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (lang === 'fr') {
      if (hour < 12) return 'Bonjour';
      if (hour < 18) return 'Bon après-midi';
      return 'Bonsoir';
    }
    if (lang === 'sw') {
      if (hour < 12) return 'Habari ya asubuhi';
      if (hour < 17) return 'Habari ya mchana';
      return 'Habari ya jioni';
    }
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const studentName = user?.name || 'Aristote Kuji';
  const entry = nextClass?.entry;
  const isClassNow = nextClass?.status === 'NOW';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* 1. TOP WELCOME HERO BAR (Royal Purple & Violet Theme) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-[#171717] p-6 sm:p-7 rounded-3xl text-gray-900 dark:text-white shadow-sm border border-purple-100 dark:border-[#383838] relative overflow-hidden">
        
        {/* Subtle decorative purple corner glow */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-extrabold px-3 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
              {user?.program || 'BSc Information Technology'} • Year 2
            </span>
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
              {user?.studentId ? `${t.studentId}: ${user.studentId}` : 'BIT/2024/76182'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">
            {getGreeting()}, <span className="text-purple-600 dark:text-purple-400 underline decoration-purple-300 underline-offset-4">{studentName}</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            {t.campusSubtitle}
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 flex-wrap">
          {/* 3D Campus Tour Launcher Button */}
          <button
            onClick={onOpenCampusTour}
            className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 fill-white text-white" />
            <span>{t.campusTour} 3D</span>
          </button>

          {/* AI Assistant Button */}
          <button
            onClick={onOpenAIChat}
            className="px-4 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.aiAssistant}</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN TWO-COLUMN GRID: NEXT CLASS & TODAY'S TIMELINE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: HERO NEXT CLASS CARD & QUICK ACTIONS (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-white dark:bg-[#171717] rounded-3xl p-6 sm:p-8 text-gray-900 dark:text-white shadow-sm border border-purple-100 dark:border-[#383838] relative overflow-hidden">
            {/* Status Header */}
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                  isClassNow
                    ? 'bg-purple-600 text-white animate-pulse'
                    : 'bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-800'
                }`}>
                  {isClassNow ? t.inProgress : t.nextLecture}
                </span>
                {nextClass?.minutesUntilStart !== undefined && nextClass.minutesUntilStart > 0 && (
                  <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {t.startingIn} {nextClass.minutesUntilStart} {t.minutes}
                  </span>
                )}
              </div>

              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                {entry?.dayOfWeek || 'Today'}
              </span>
            </div>

            {/* Course Title & Details */}
            {entry ? (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-purple-600 dark:text-purple-400 block mb-1">
                    {entry.courseCode}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-gray-900 dark:text-white">
                    {entry.courseName}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="flex items-center gap-3 bg-purple-50/50 dark:bg-[#212121] p-3.5 rounded-2xl border border-purple-100 dark:border-[#383838]">
                    <Clock className="w-5 h-5 text-purple-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider block">{t.time}</span>
                      <span className="font-black text-sm sm:text-base text-gray-900 dark:text-white">{entry.startTime} — {entry.endTime}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-purple-50/50 dark:bg-[#212121] p-3.5 rounded-2xl border border-purple-100 dark:border-[#383838]">
                    <Building2 className="w-5 h-5 text-purple-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider block">{t.room}</span>
                      <span className="font-black text-sm sm:text-base text-gray-900 dark:text-white">{entry.roomName}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-purple-50 dark:border-[#2f2f2f] text-xs text-gray-600 dark:text-gray-400">
                  <span className="flex items-center gap-1.5 font-medium">
                    <UserIcon className="w-4 h-4 text-purple-500" />
                    {entry.lecturer}
                  </span>
                  <span className="font-semibold text-purple-700 dark:text-purple-300">
                    {entry.buildingName} • Floor {entry.floor}
                  </span>
                </div>

                {/* Primary Navigate CTA */}
                <div className="pt-2">
                  <button
                    onClick={onNavigateToNextClass}
                    className="w-full py-3.5 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-sm sm:text-base shadow-lg shadow-purple-600/20 transition-all flex items-center justify-center gap-2 group active:scale-[0.99]"
                  >
                    <Compass className="w-5 h-5 group-hover:rotate-45 transition-transform text-amber-300" />
                    <span>{t.navigateToClass}</span>
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-purple-600 mx-auto stroke-1" />
                <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">{t.noMoreClassesToday}</h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">{t.greatJob}</p>
              </div>
            )}
          </div>

          {/* Quick Action Navigation Tiles */}
          <div className="space-y-3">
            <h3 className="font-black text-xs text-purple-900 dark:text-purple-200 uppercase tracking-wider">
              {t.quickNavigation}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={onOpenMap}
                className="p-4 rounded-2xl bg-white dark:bg-[#171717] hover:border-purple-500 border border-purple-100 dark:border-[#383838] shadow-xs transition-all text-left group flex flex-col justify-between"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-purple-200 dark:border-purple-800">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-extrabold text-sm text-gray-900 dark:text-white block">{t.interactiveMap}</span>
                  <span className="text-[11px] text-gray-500">MKU 2D/3D</span>
                </div>
              </button>

              <button
                onClick={onOpenCampusTour}
                className="p-4 rounded-2xl bg-white dark:bg-[#171717] hover:border-amber-400 border border-purple-100 dark:border-[#383838] shadow-xs transition-all text-left group flex flex-col justify-between"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-amber-200 dark:border-amber-800">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-extrabold text-sm text-gray-900 dark:text-white block">{t.campusTour}</span>
                  <span className="text-[11px] text-gray-500">3D Interactive</span>
                </div>
              </button>

              <button
                onClick={onOpenQR}
                className="p-4 rounded-2xl bg-white dark:bg-[#171717] hover:border-purple-500 border border-purple-100 dark:border-[#383838] shadow-xs transition-all text-left group flex flex-col justify-between"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-purple-200 dark:border-purple-800">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-extrabold text-sm text-gray-900 dark:text-white block">{t.scanQr}</span>
                  <span className="text-[11px] text-gray-500">Fast Locate</span>
                </div>
              </button>

              <button
                onClick={onOpenSearch}
                className="p-4 rounded-2xl bg-white dark:bg-[#171717] hover:border-purple-500 border border-purple-100 dark:border-[#383838] shadow-xs transition-all text-left group flex flex-col justify-between"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-purple-200 dark:border-purple-800">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-extrabold text-sm text-gray-900 dark:text-white block">{t.searchTitle}</span>
                  <span className="text-[11px] text-gray-500">Room 204, Labs</span>
                </div>
              </button>
            </div>
          </div>

          {/* 3. MY FAVORITES SECTION (Saved Custom Spots & Bookmarks) */}
          <FavoritesSection
            favorites={favorites}
            buildings={buildings}
            rooms={rooms}
            onAddFavorite={onAddFavorite}
            onRemoveFavorite={onRemoveFavorite}
            onNavigateToFavorite={onNavigateToFavorite}
            onViewOnMap={onViewOnMap}
            lang={lang}
          />

        </div>

        {/* RIGHT COLUMN: TODAY'S TIMELINE & FACILITIES */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white dark:bg-[#171717] rounded-3xl p-6 border border-purple-100 dark:border-[#383838] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-purple-50 dark:border-[#2f2f2f] pb-3">
              <div>
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white">{t.todaySchedule}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {todayClasses.length} {lang === 'fr' ? 'cours programmés' : lang === 'sw' ? 'masomo ya leo' : 'lectures today'}
                </p>
              </div>

              <button
                onClick={onOpenTimetable}
                className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
              >
                <span>{t.viewTimetable}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* List of Classes */}
            {todayClasses.length > 0 ? (
              <div className="space-y-3">
                {todayClasses.map((cls, idx) => (
                  <div
                    key={cls.id || idx}
                    className="p-3.5 rounded-2xl border border-purple-100 dark:border-[#383838] hover:border-purple-400 dark:hover:border-purple-600 bg-purple-50/30 dark:bg-[#212121] transition-all flex items-start justify-between gap-3 group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-purple-900 dark:text-purple-200 bg-purple-100 dark:bg-purple-950/70 px-2 py-0.5 rounded-md border border-purple-200 dark:border-purple-800">
                          {cls.startTime}
                        </span>
                        <span className="font-bold text-xs text-gray-600 dark:text-gray-300">
                          {cls.courseCode}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-sm text-gray-900 dark:text-white leading-snug">
                        {cls.courseName}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-purple-500" />
                        <span>{cls.buildingName} • <b>{cls.roomName}</b></span>
                      </p>
                    </div>

                    <button
                      onClick={() => onNavigateToClass(cls)}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-colors shrink-0 flex items-center gap-1 mt-1 shadow-xs"
                      title={t.navigateToClass}
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>{t.navigateToClass.split(' ')[0]}</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center space-y-2">
                <Calendar className="w-10 h-10 text-purple-400 mx-auto" />
                <p className="text-xs text-gray-500">{t.noClassesScheduled}</p>
              </div>
            )}
          </div>

          {/* Campus Highlights / Key Facilities Card */}
          <div className="bg-white dark:bg-[#171717] rounded-3xl p-5 border border-purple-100 dark:border-[#383838] text-gray-900 dark:text-white space-y-3 shadow-xs">
            <h4 className="font-black text-xs text-purple-900 dark:text-purple-200 uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-purple-600" />
              <span>{t.facilitiesAndServices}</span>
            </h4>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-purple-50/40 dark:bg-[#212121] border border-purple-100 dark:border-[#383838]">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-purple-600" />
                  <span className="font-bold">{t.libraryServices}</span>
                </div>
                <span className="text-purple-700 dark:text-purple-300 font-semibold bg-white dark:bg-[#2f2f2f] px-2 py-0.5 rounded text-[10px] border border-purple-200 dark:border-[#424242]">
                  {t.openNow} (22:00)
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-purple-50/40 dark:bg-[#212121] border border-purple-100 dark:border-[#383838]">
                <div className="flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-purple-600" />
                  <span className="font-bold">{t.ictHelpdesk}</span>
                </div>
                <span className="text-purple-700 dark:text-purple-300 font-semibold bg-white dark:bg-[#2f2f2f] px-2 py-0.5 rounded text-[10px] border border-purple-200 dark:border-[#424242]">
                  Gigabit Fibre
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-purple-50/40 dark:bg-[#212121] border border-purple-100 dark:border-[#383838]">
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-rose-500" />
                  <span className="font-bold">{t.healthCentre}</span>
                </div>
                <span className="text-purple-700 dark:text-purple-300 font-semibold bg-white dark:bg-[#2f2f2f] px-2 py-0.5 rounded text-[10px] border border-purple-200 dark:border-[#424242]">
                  24/7 Service
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

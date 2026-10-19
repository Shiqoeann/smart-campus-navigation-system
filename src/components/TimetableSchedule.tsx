import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Compass,
  Upload,
  Plus,
  RefreshCw,
  Trash2,
  BookOpen,
  User as UserIcon,
  CheckCircle2,
  Eye,
  GraduationCap,
} from 'lucide-react';
import { TimetableEntry, DayOfWeek } from '../types';
import { translations, Language } from '../i18n';

interface TimetableScheduleProps {
  entries: TimetableEntry[];
  onNavigateToClass: (entry: TimetableEntry) => void;
  onViewOnMap: (entry: TimetableEntry) => void;
  onOpenUploadModal: () => void;
  onOpenAddModal: () => void;
  onDeleteEntry: (id: number) => void;
  onResetDefaults: () => void;
  lang: Language;
}

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const TimetableSchedule: React.FC<TimetableScheduleProps> = ({
  entries,
  onNavigateToClass,
  onViewOnMap,
  onOpenUploadModal,
  onOpenAddModal,
  onDeleteEntry,
  onResetDefaults,
  lang,
}) => {
  const t = translations[lang];
  const [activeDay, setActiveDay] = useState<DayOfWeek>('Wednesday');

  const filteredEntries = entries.filter(e => e.dayOfWeek === activeDay);

  const getDayLabel = (d: DayOfWeek) => {
    switch (d) {
      case 'Monday': return t.mon;
      case 'Tuesday': return t.tue;
      case 'Wednesday': return t.wed;
      case 'Thursday': return t.thu;
      case 'Friday': return t.fri;
      case 'Saturday': return t.sat;
      case 'Sunday': return t.sun;
      default: return d;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* 1. TOP HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#ffffff] dark:bg-[#171717] text-[#0d0d0d] dark:text-[#f9f9f9] p-6 rounded-3xl border border-[#e5e5e5] dark:border-[#383838] shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#0d0d0d] dark:text-white tracking-tight">{t.weeklyTimetable}</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white border border-[#e5e5e5] dark:border-[#424242]">
              Semester 1 • 2026
            </span>
          </div>
          <p className="text-xs text-[#8e8e8e] mt-1">
            {t.campusSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Upload Timetable Button */}
          <button
            onClick={onOpenUploadModal}
            className="px-4 py-2 bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>{t.uploadTimetable}</span>
          </button>

          {/* Add Manual Class */}
          <button
            onClick={onOpenAddModal}
            className="px-3.5 py-2 bg-[#f4f4f4] dark:bg-[#212121] hover:bg-[#ececec] dark:hover:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white rounded-xl text-xs font-bold border border-[#e5e5e5] dark:border-[#383838] transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addClass}</span>
          </button>

          {/* Clear the signed-in student's timetable */}
          <button
            onClick={onResetDefaults}
            className="p-2 text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white rounded-xl bg-[#f4f4f4] dark:bg-[#212121] hover:bg-[#ececec] dark:hover:bg-[#2f2f2f] border border-[#e5e5e5] dark:border-[#383838] transition-colors"
            title="Clear my timetable"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. DAY SELECTOR PILLS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {DAYS.map(day => {
          const count = entries.filter(e => e.dayOfWeek === day).length;
          const isActive = activeDay === day;
          return (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all flex items-center gap-2 border ${
                isActive
                  ? 'bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] border-transparent shadow-xs'
                  : 'bg-[#ffffff] dark:bg-[#171717] text-[#676767] dark:text-[#b4b4b4] border-[#e5e5e5] dark:border-[#383838] hover:border-[#0d0d0d] dark:hover:border-white'
              }`}
            >
              <span>{getDayLabel(day)}</span>
              {count > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  isActive
                    ? 'bg-white/20 text-white dark:bg-black/20 dark:text-black'
                    : 'bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 3. TIMETABLE SCHEDULE LIST */}
      <div className="space-y-4">
        {filteredEntries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEntries.map(entry => (
              <div
                key={entry.id}
                className="p-5 rounded-3xl bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] hover:border-[#0d0d0d] dark:hover:border-white shadow-xs transition-all space-y-4 flex flex-col justify-between"
              >
                {/* Header: Course Code & Time */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-md bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white border border-[#e5e5e5] dark:border-[#424242]">
                      {entry.courseCode}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#8e8e8e]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{entry.startTime} — {entry.endTime}</span>
                    </div>
                  </div>

                  <h3 className="text-base sm:text-lg font-black text-[#0d0d0d] dark:text-white leading-snug">
                    {entry.courseName}
                  </h3>

                  {/* Room & Building */}
                  <div className="p-3 rounded-2xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#8e8e8e]" />
                      <span className="font-bold text-[#0d0d0d] dark:text-white">
                        {entry.buildingName}
                      </span>
                    </div>
                    <span className="font-black px-2 py-0.5 rounded bg-[#ffffff] dark:bg-[#2f2f2f] border border-[#e5e5e5] dark:border-[#424242] text-[#0d0d0d] dark:text-white">
                      {entry.roomName}
                    </span>
                  </div>

                  {entry.lecturerName && (
                    <p className="text-xs text-[#8e8e8e] flex items-center gap-1">
                      <UserIcon className="w-3.5 h-3.5" />
                      <span>{t.lecturer}: <strong className="text-[#0d0d0d] dark:text-white">{entry.lecturerName}</strong></span>
                    </p>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#e5e5e5] dark:border-[#383838]">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onNavigateToClass(entry)}
                      className="px-3.5 py-2 rounded-xl bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] text-xs font-black flex items-center gap-1.5 shadow-xs transition-colors"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>{t.navigateToClass}</span>
                    </button>

                    <button
                      onClick={() => onViewOnMap(entry)}
                      className="px-3 py-2 rounded-xl bg-[#f4f4f4] dark:bg-[#212121] hover:bg-[#ececec] dark:hover:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white text-xs font-bold border border-[#e5e5e5] dark:border-[#383838] flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Map</span>
                    </button>
                  </div>

                  <button
                    onClick={() => onDeleteEntry(entry.id)}
                    className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors"
                    title="Delete Class"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-3xl bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] space-y-3">
            <Calendar className="w-12 h-12 text-[#8e8e8e] mx-auto" />
            <h3 className="text-base font-bold text-[#0d0d0d] dark:text-white">{t.noClassesScheduled}</h3>
            <p className="text-xs text-[#8e8e8e] max-w-sm mx-auto">
              {t.freePeriod}
            </p>
            <button
              onClick={onOpenAddModal}
              className="px-4 py-2 rounded-xl bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addClass}</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

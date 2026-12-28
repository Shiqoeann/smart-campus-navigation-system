import { TimetableEntry, NextClassResponse, DayOfWeek, Building, Room } from '../src/types';
import { db } from './db';

const DAYS_ORDER: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const parts = timeStr.trim().split(':');
  if (parts.length < 2) return 0;
  const hours = parseInt(parts[0], 10) || 0;
  const minutes = parseInt(parts[1], 10) || 0;
  return hours * 60 + minutes;
}

export function formatMinutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

export function getCurrentDayName(dateObj?: Date): DayOfWeek {
  const d = dateObj || new Date();
  const dayIndex = new Date(d.toLocaleString("en-US",{timeZone:"Africa/Nairobi"})).getDay(); // 0 is Sunday, 1 is Monday...
  const map: Record<number, DayOfWeek> = {
    0: 'Sunday',
    1: 'Monday',
    2: 'Tuesday',
    3: 'Wednesday',
    4: 'Thursday',
    5: 'Friday',
    6: 'Saturday',
  };
  return map[dayIndex] || 'Monday';
}

export function getTodayClasses(studentId: number, day?: DayOfWeek): TimetableEntry[] {
  const currentDay = day || getCurrentDayName();
  const entries = db.getTimetableForStudent(studentId);
  return entries
    .filter(e => e.dayOfWeek === currentDay)
    .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));
}

export function getTomorrowClasses(studentId: number): { day: DayOfWeek; entries: TimetableEntry[] } {
  const today = getCurrentDayName();
  const todayIdx = DAYS_ORDER.indexOf(today);
  const tomorrowIdx = (todayIdx + 1) % 7;
  const tomorrow = DAYS_ORDER[tomorrowIdx];
  const entries = db.getTimetableForStudent(studentId)
    .filter(e => e.dayOfWeek === tomorrow)
    .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));
  return { day: tomorrow, entries };
}

export function getWeekTimetable(studentId: number): Record<DayOfWeek, TimetableEntry[]> {
  const entries = db.getTimetableForStudent(studentId);
  const weekMap: Record<DayOfWeek, TimetableEntry[]> = {
    Monday: [],
    Tuesday: [],
    Wednesday: [],
    Thursday: [],
    Friday: [],
    Saturday: [],
    Sunday: [],
  };

  for (const entry of entries) {
    if (weekMap[entry.dayOfWeek]) {
      weekMap[entry.dayOfWeek].push(entry);
    }
  }

  for (const day of DAYS_ORDER) {
    weekMap[day].sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));
  }

  return weekMap;
}

export function calculateNextClass(
  studentId: number,
  simulatedTimeStr?: string,
  simulatedDay?: DayOfWeek
): NextClassResponse {
  const entries = db.getTimetableForStudent(studentId);
  if (!entries.length) {
    return {
      hasClass: false,
      status: 'NO_MORE_CLASSES',
      message: 'No timetable entries found for this student.',
    };
  }

  const now = new Date();
  const currentDay = simulatedDay || getCurrentDayName(now);
  const currentMinutes = simulatedTimeStr
    ? parseTimeToMinutes(simulatedTimeStr)
    : parseTimeToMinutes(now.toLocaleTimeString("en-GB",{timeZone:"Africa/Nairobi",hour:"2-digit",minute:"2-digit"}));

  const todayEntries = entries
    .filter(e => e.dayOfWeek === currentDay)
    .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

  // 1. Check if a class is happening right now
  for (const entry of todayEntries) {
    const startM = parseTimeToMinutes(entry.startTime);
    const endM = parseTimeToMinutes(entry.endTime);

    if (currentMinutes >= startM && currentMinutes < endM) {
      const room = db.getRoomById(entry.roomId);
      const building = db.getBuildingById(entry.buildingId);
      const nodeId = room?.nodeId;

      return {
        hasClass: true,
        status: 'NOW',
        message: `Class in progress: ${entry.courseCode} (${entry.courseName}) in ${entry.buildingName} - ${entry.roomName}. Ends at ${entry.endTime}.`,
        entry,
        minutesRemaining: endM - currentMinutes,
        buildingCoordinates: building ? { latitude: building.latitude, longitude: building.longitude } : undefined,
        nodeId,
      };
    }
  }

  // 2. Check upcoming class today
  for (const entry of todayEntries) {
    const startM = parseTimeToMinutes(entry.startTime);
    if (startM > currentMinutes) {
      const room = db.getRoomById(entry.roomId);
      const building = db.getBuildingById(entry.buildingId);
      const nodeId = room?.nodeId;
      const minsUntil = startM - currentMinutes;

      return {
        hasClass: true,
        status: 'UPCOMING_TODAY',
        message: `Next class today: ${entry.courseCode} (${entry.courseName}) at ${entry.startTime} in ${entry.buildingName} - ${entry.roomName} (Starts in ${minsUntil} mins).`,
        entry,
        minutesUntilStart: minsUntil,
        buildingCoordinates: building ? { latitude: building.latitude, longitude: building.longitude } : undefined,
        nodeId,
      };
    }
  }

  // 3. Check upcoming class on subsequent days
  const currentDayIndex = DAYS_ORDER.indexOf(currentDay);
  for (let offset = 1; offset < 7; offset++) {
    const checkDayIndex = (currentDayIndex + offset) % 7;
    const checkDay = DAYS_ORDER[checkDayIndex];
    const dayClasses = entries
      .filter(e => e.dayOfWeek === checkDay)
      .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

    if (dayClasses.length > 0) {
      const nextEntry = dayClasses[0];
      const room = db.getRoomById(nextEntry.roomId);
      const building = db.getBuildingById(nextEntry.buildingId);
      const nodeId = room?.nodeId;

      return {
        hasClass: true,
        status: 'NEXT_DAY',
        message: `Next scheduled class is on ${checkDay} at ${nextEntry.startTime}: ${nextEntry.courseCode} (${nextEntry.courseName}) in ${nextEntry.buildingName} - ${nextEntry.roomName}.`,
        entry: nextEntry,
        buildingCoordinates: building ? { latitude: building.latitude, longitude: building.longitude } : undefined,
        nodeId,
      };
    }
  }

  return {
    hasClass: false,
    status: 'NO_MORE_CLASSES',
    message: 'No further classes scheduled this week.',
  };
}

export function getNextFreePeriod(studentId: number, day?: DayOfWeek): { isFreeNow: boolean; freeUntil?: string; message: string } {
  const currentDay = day || getCurrentDayName();
  const now = new Date();
  const currentMinutes = parseTimeToMinutes(now.toLocaleTimeString("en-GB",{timeZone:"Africa/Nairobi",hour:"2-digit",minute:"2-digit"}));
  const todayClasses = getTodayClasses(studentId, currentDay);

  if (!todayClasses.length) {
    return {
      isFreeNow: true,
      message: `You are free all day ${currentDay}! No scheduled classes.`,
    };
  }

  // Check if inside class
  for (const c of todayClasses) {
    const s = parseTimeToMinutes(c.startTime);
    const e = parseTimeToMinutes(c.endTime);
    if (currentMinutes >= s && currentMinutes < e) {
      return {
        isFreeNow: false,
        message: `In class (${c.courseCode}) until ${c.endTime}.`,
      };
    }
  }

  // Find next class today
  const nextClass = todayClasses.find(c => parseTimeToMinutes(c.startTime) > currentMinutes);
  if (nextClass) {
    return {
      isFreeNow: true,
      freeUntil: nextClass.startTime,
      message: `You are currently free until ${nextClass.startTime} (${nextClass.courseCode} in ${nextClass.roomName}).`,
    };
  }

  return {
    isFreeNow: true,
    message: `You are done with all classes for today! Enjoy your evening.`,
  };
}

export {parseTimetableText} from '../src/scheduleParser';

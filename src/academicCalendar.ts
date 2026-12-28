export interface AcademicCalendar { start: string; examStart: string; examEnd: string }
const DAY = 86400000;
export function validDate(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
}
export function preparationDate(start: string) { return new Date(Date.parse(start)+98*DAY).toISOString().slice(0,10); }
export function campusDate(now = new Date()) { return new Date(now.getTime()+3*3600000).toISOString().slice(0,10); }
export function calendarStatus(c?: AcademicCalendar, now = new Date()) {
  if (!c) return {phase:'Not configured', week:0, remaining:0, active:true};
  const today=campusDate(now), days=(Date.parse(today)-Date.parse(c.start))/DAY;
  const week=Math.max(0,Math.floor(days/7)+1);
  const phase=days<0?'Upcoming semester':days<98?'Learning':today<c.examStart?'Exam preparation':today<=c.examEnd?'Examination period':'Semester completed';
  return {phase,week,remaining:Math.max(0,Math.ceil((Date.parse(c.examStart)-Date.parse(today))/DAY)),active:phase==='Learning'};
}

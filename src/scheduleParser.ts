import type {Building,Room,TimetableEntry,DayOfWeek} from './types';
export const DAYS:DayOfWeek[]=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export type DraftEntry=Omit<TimetableEntry,'id'|'studentId'>;
const norm=(s:string)=>s.toUpperCase().replace(/[^A-Z0-9]/g,'');
const venuePattern=/\b(?:IT\s*LAB\s*[IVX]+|CT\s*\d+\s*:\s*\d+[A-Z]?|CC\s*\d+|BL\s*\d+\s*HALL|FLT\s*HALL\s*[IVX]+)\b/gi;
const validTime=(s:string)=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const dayOf=(s:string)=>DAYS.find(d=>d.slice(0,3).toLowerCase()===s.trim().slice(0,3).toLowerCase());
function row(code:string,title:string,day:DayOfWeek,start:string,end:string,venue:string,lecturer:string,buildingText:string,buildings:Building[],rooms:Room[]):DraftEntry {
 const bs=buildings.filter(b=>buildingText&&[b.name,b.code].some(x=>norm(x)===norm(buildingText)));
 const rs=rooms.filter(r=>venue&&[r.name,r.code].some(x=>norm(x)===norm(venue))&&(!bs.length||bs.some(b=>b.id===r.buildingId)));
 const r=rs.length===1?rs[0]:undefined;
 const b=r?buildings.find(b=>b.id===r.buildingId):bs.length===1?bs[0]:undefined;
 return {courseCode:code.trim().toUpperCase(),courseName:title.trim(),dayOfWeek:day,startTime:start,endTime:end,lecturerName:lecturer.trim(),roomId:r?.id||0,roomName:r?.name||venue,roomCode:r?.code||venue,buildingId:b?.id||0,buildingName:b?.name||buildingText,buildingCode:b?.code||'',colorTag:'purple'};
}
function splitDelimited(line:string):string[]{
 const delimiter=line.includes('\t')?'\t':line.includes('|')?'|':line.includes(';')&&!line.includes(',')?';':',';
 const parts:string[]=[];let quoted=false,value='';
 for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++;}else quoted=!quoted;}else if(c===delimiter&&!quoted){parts.push(value.trim());value='';}else value+=c;}parts.push(value.trim());return parts;
}
export function parseTimetableText(text:string,buildings:Building[],rooms:Room[]):DraftEntry[]{
 const result:DraftEntry[]=[];
 if(text.startsWith('MKU_GRID_JSON\n')){
  let records:any;try{records=JSON.parse(text.slice(14));}catch{return [];}if(!Array.isArray(records))return [];
  for(const r of records){
   if(typeof r?.text!=='string'||typeof r.label!=='string')continue;
   const day=dayOf(r.label),code=r.text.match(/\b[A-Z]{2,8}\s*\d{3,5}\b/i)?.[0];
   if(!day||!code||!validTime(r.startTime)||!validTime(r.endTime)||r.startTime>=r.endTime)continue;
   const lines=r.text.split(/\n/).map((s:string)=>s.trim()).filter(Boolean);
   const venues=[...r.text.matchAll(venuePattern)];const venue=venues.length===1?venues[0][0]:'';
   const title:string[]=[];let lecturer='';
   for(let i=0;i<lines.length;i++){
    let l=lines[i].replace(code,'').replace(/^[-–:\s]+/,'').replace(venue||'\u0000','').trim();
    if(!l)continue;
    if(i>0&&/^[A-Z][A-Z .'-]{5,}$/.test(l)&&!/^BSCCS\b/.test(l)){lecturer=l;continue;}
    if(i>0&&(/^(BSCCS|BSC|SECCS)\b/i.test(l)||l.length>70&&/[a-z]{10,}/.test(l)))continue;
    title.push(l);
   }
   result.push(row(code,title.join(' '),day,r.startTime,r.endTime,venue,lecturer,'',buildings,rooms));
  }
  return result;
 }
 for(const raw of text.split(/\r?\n/)){
  const p=splitDelimited(raw);if(p.length<7)continue;
  const day=dayOf(p[2]),start=p[3].replace(/^(\d):/,'0$1:'),end=p[4].replace(/^(\d):/,'0$1:');
  if(!day||!p[0]||!p[1]||!validTime(start)||!validTime(end)||start>=end)continue;
  result.push(row(p[0],p[1],day,start,end,p[6],p[7]||'',p[5],buildings,rooms));
 }
 return result;
}

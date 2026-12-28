import {db} from './db';
import {calculateNextClass,getTodayClasses,getTomorrowClasses,getWeekTimetable,getNextFreePeriod,getCurrentDayName} from './timetable';
import type {ChatMessage,TimetableEntry} from '../src/types';
interface ChatContext {studentId:number;currentLocationName?:string;currentLatitude?:number;currentLongitude?:number;currentQrCode?:string;allowExternal?:boolean}
export async function processAIChat(query:string,context:ChatContext):Promise<ChatMessage>{
 const norm=(v:string)=>v.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const q=norm(query),has=(v:string)=>!!norm(v)&&(' '+q+' ').includes(' '+norm(v)+' ');
 const answer=(content:string,actions:ChatMessage['actions']=[]):ChatMessage=>({id:'msg-'+Date.now(),sender:'assistant',content,timestamp:new Date().toLocaleTimeString('en-GB',{timeZone:'Africa/Nairobi',hour:'2-digit',minute:'2-digit'}),actions,quickReplies:['Where is my next class?','Classes today','Find the library','Find IT LAB IV'],aiProvider:'campus_brain'});
 const map=(id:number,label:string):NonNullable<ChatMessage['actions']>[number]=>({type:'view_building',label,payload:{buildingId:id}});
 const timetable:NonNullable<ChatMessage['actions']>[number]={type:'view_timetable',label:'Open teaching timetable',payload:{}};
 const entries=db.getTimetableForStudent(context.studentId),buildings=db.getBuildings(),rooms=db.getRooms();
 const summary=(e:TimetableEntry)=>e.courseCode+' — '+e.courseName+'\n'+e.dayOfWeek+' '+e.startTime+'–'+e.endTime+'\nVenue: '+[e.buildingName,e.roomName].filter(Boolean).join(' · ')+'\nLecturer: '+(e.lecturerName||'Not recorded');
 const classList=(list:TimetableEntry[],heading:string)=>answer(list.length?heading+'\n\n'+list.map(summary).join('\n\n'):entries.length?'No teaching classes are scheduled for '+heading.toLowerCase()+'.':'No teaching timetable is available. Check your programme, year and semester or upload a personal timetable.',[...list.filter(e=>e.buildingId).map(e=>map(e.buildingId,'Show '+e.courseCode+' venue')) ,timetable]);
 if(/\b(exam|exams|examination|examinations)\b/.test(q))return answer('This system currently provides normal teaching timetables only. Please consult your official university notices for other schedules.');
 if(/\b(next (class|lecture)|where is my class|where do i go)\b/.test(q)){
  const n=calculateNextClass(context.studentId);if(!n.entry)return classList([],'Next class');
  return answer((n.status==='NOW'?'Your class in progress:':'Your next teaching class:')+'\n\n'+summary(n.entry)+(n.entry.buildingId?'':'\nThis venue is not mapped yet.'),[...(n.entry.buildingId?[map(n.entry.buildingId,'Show class venue on map')]:[]),timetable]);
 }
 if(has('tomorrow')){const t=getTomorrowClasses(context.studentId);return classList(t.entries,t.day);}
 if(has('today')&&(has('class')||has('classes')||has('schedule')||has('timetable')||q==='today'))return classList(getTodayClasses(context.studentId),getCurrentDayName());
 if(has('free period')||has('am i free'))return answer(entries.length?getNextFreePeriod(context.studentId).message:'No teaching timetable is available yet.',[timetable]);
 const day=Object.keys(getWeekTimetable(context.studentId)).find(d=>has(d));
 if(day&&(has('class')||has('classes')||has('lecture')||has('timetable')||q===norm(day)))return classList(entries.filter(e=>e.dayOfWeek===day),day);
 const courses=entries.filter(e=>has(e.courseCode)||has(e.courseName));
 if(courses.length)return classList(courses,'Matching teaching classes');
 // Most specific match first, with compact aliases for venue codes such as CC6 and CT 8:1A.
 const match=(s:string)=>has(s)||has(s.replace(/[^a-z0-9]/gi,''));
 const candidates=rooms.flatMap(r=>[r.code,r.name].filter(match).map(key=>({r,score:norm(key).replace(/ /g,'').length}))).sort((a,b)=>b.score-a.score);
 if(candidates.length){
  const top=[...new Map(candidates.filter(c=>c.score===candidates[0].score).map(c=>[c.r.id,c.r])).values()];
  if(top.length>1)return answer('Several venues match. Please specify the building: '+top.map(r=>r.name+' ('+r.buildingName+')').join('; '));
  const r=top[0],b=buildings.find(b=>b.id===r.buildingId);
  if(b)return answer('**'+r.name+'** is in **'+b.name+'**.\nFloor: '+(r.floor<0?'Not verified':r.floor===0?'Ground floor':r.floor)+'\nVenue code: '+r.code+'\nBuilding coordinates: '+b.latitude.toFixed(6)+', '+b.longitude.toFixed(6)+'\n'+(b.openingHours?'Building hours: '+b.openingHours+'\n':'')+'The pin marks the building; use the floor and venue code indoors.',[map(b.id,'Show '+r.name+' on map')]);
 }
 const aliases:Record<string,string[]>={LIB:['library','maktaba'],ADMIN:['administration','admin','admissions','alumni plaza'],HEALTH:['clinic','health centre','health center'], 'STUD-CTR':['student centre','cafeteria','mess'], 'GATE-A':['main gate'], 'GATE-B':['gate b'], 'ICT-CTR':['ict centre','ict center','wifi'],CT:['chancellors tower','chancellor s tower'],HOSTEL:['hostels'],SPORTS:['sports ground']};
 const hits=buildings.flatMap(b=>[b.name,b.code,...(aliases[b.code]||[])].filter(match).map(k=>({b,score:norm(k).replace(/ /g,'').length}))).sort((a,b)=>b.score-a.score);
 if(hits.length){
  const top=[...new Map(hits.filter(x=>x.score===hits[0].score).map(x=>[x.b.id,x.b])).values()];if(top.length>1)return answer('Which building do you mean? '+top.map(b=>b.name).join('; '));
  const b=top[0];return answer('**'+b.name+'** ('+b.code+')\n'+b.description+'\nBuilding coordinates: '+b.latitude.toFixed(6)+', '+b.longitude.toFixed(6)+'\nOpening hours: '+(b.openingHours||'Not recorded'),[map(b.id,'Show '+b.name+' on map')]);
 }
 const fs=db.getFacilities().filter(f=>match(f.name)||has(f.type));if(fs.length===1){const f=fs[0],b=buildings.find(b=>b.id===f.buildingId);return answer(f.name+'\n'+f.description+(b?'\nBuilding: '+b.name:''),b?[map(b.id,'Show facility on map')]:[]);}
 if(has('timetable')||has('schedule'))return answer(entries.length?'Your teaching timetable contains '+entries.length+' weekly classes. Open the timetable for full details.':'No teaching timetable is available. Select the correct academic profile.',[timetable]);
 // Optional V4 hosted AI interprets unfamiliar wording. Location answers still use database records.
 if(context.allowExternal!==false){
  const key=process.env.GROQ_API_KEY||process.env.KOGNITIV_API_KEY;
  if(key?.trim()){
   try{
    const isGroq=Boolean(process.env.GROQ_API_KEY);
    const directory=[...buildings.map(b=>({name:b.name,code:b.code})),...rooms.map(r=>({name:r.name,code:r.code}))];
    const system='Classify a campus question. Return JSON only, with {"query":"next class"|"classes today"|"classes tomorrow"|"timetable"|"free period"|"exact listed name or code"|"unknown"}. Never generate directions or personal data. Directory: '+JSON.stringify(directory);
    const response=await fetch(isGroq?'https://api.groq.com/openai/v1/chat/completions':process.env.KOGNITIV_API_URL||'https://api.kognitivcore.app/v1/chat/completions',{
     method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
     body:JSON.stringify(isGroq?{model:process.env.GROQ_MODEL||'llama-3.3-70b-versatile',messages:[{role:'system',content:system},{role:'user',content:query}],temperature:0}:{model:process.env.KOGNITIV_MODEL||'kognitiv-core-v2.7',query:system+'\nQuestion: '+query}),signal:AbortSignal.timeout(6000)
    });
    if(response.ok){
     const data=await response.json(),raw=data.choices?.[0]?.message?.content||data.reply||data.response||data.output||data.text;
     if(typeof raw==='string'){const target=JSON.parse(raw).query;
      const allowed=['next class','classes today','classes tomorrow','timetable','free period',...directory.flatMap(d=>[d.name,d.code])];
      if(typeof target==='string'&&allowed.some(v=>norm(v)===norm(target))&&norm(target)!==q){
       const reply=await processAIChat(target,{...context,allowExternal:false});return {...reply,aiProvider:isGroq?'groq':'kognitiv'};
      }
     }
    }
   }catch{/* A provider failure never disables the campus assistant. */}
  }
 }
 if(/\b(where|location|directions|navigate|route|find|nearest|show|wapi|locate)\b/.test(q))return answer('I could not identify that location in the campus directory. Try the exact building or venue code, such as IT LAB IV, CC 1 or Library. I will not guess a location.');
 return answer('Hi! I can help you find campus buildings and venues, check your next class, view teaching schedules and locate facilities. Ask me “Where is IT LAB IV?” or “What classes do I have today?”',[{type:'view_map',label:'Open map',payload:{}},timetable]);
}

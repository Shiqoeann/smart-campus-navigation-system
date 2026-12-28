import React,{useState,useEffect} from 'react';
import {extractTimetableFile} from '../timetableFile';
import {DAYS,parseTimetableText,DraftEntry} from '../scheduleParser';
import {Building,Room,PublishedSchedule,User} from '../types';
const api=async(path:string,body?:unknown)=>{
 const token=localStorage.getItem('mku_token');if(!token)throw Error('Your session has ended. Sign in again.');
 const r=await fetch('/api/'+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const d=await r.json();if(!r.ok)throw Error(r.status===401?'Session expired. Sign in again.':d.error||'Request failed');return d;
};
const field='border border-gray-300 dark:border-gray-600 rounded-xl p-2.5 bg-white dark:bg-[#212121] w-full text-sm';
const primary='bg-purple-700 hover:bg-purple-800 text-white font-semibold rounded-xl px-4 py-2.5 disabled:opacity-60';
const secondary='border border-purple-300 rounded-xl px-4 py-2.5 text-sm font-semibold';
const blank=():DraftEntry=>({courseCode:'',courseName:'',dayOfWeek:'Monday',startTime:'08:00',endTime:'10:00',lecturerName:'',buildingId:0,buildingName:'',buildingCode:'',roomId:0,roomName:'',roomCode:'',colorTag:'purple'});
export function SharedSchedules({buildings,rooms,user}:{buildings:Building[],rooms:Room[],user:User}){
 const [program,P]=useState(''),[year,Y]=useState(''),[semester,S]=useState(''),[rows,R]=useState<DraftEntry[]>([]),[msg,M]=useState(''),[raw,T]=useState(''),[published,L]=useState<PublishedSchedule[]>([]),[busy,B]=useState(false),[fileName,F]=useState('');
 const [email,E]=useState(''),[name,N]=useState(''),[password,W]=useState('');
 const reload=()=>api('admin/schedules').then(L).catch(e=>M(e.message));useEffect(()=>{void reload();},[]);
 const change=(i:number,patch:Partial<DraftEntry>)=>R(old=>old.map((r,j)=>j===i?{...r,...patch}:r));
 const parse=(text:string)=>{const entries=parseTimetableText(text,buildings,rooms);R(entries);M(entries.length?entries.length+' classes extracted. Compare every row with your source before publishing.':'No complete rows detected. Add rows manually or use the CSV template.');};
 const missing=rows.filter(r=>!r.roomId).length;
 return <section className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
 <div className="rounded-3xl border border-purple-100 dark:border-gray-700 bg-white dark:bg-[#171717] p-5 space-y-4">
 <h2 className="text-xl font-bold">Teaching timetables</h2><p className="text-sm text-gray-500">Publish a weekly timetable to a programme, year and semester. Students with matching profiles receive it automatically.</p>
 <div className="grid sm:grid-cols-3 gap-3">
 <label className="text-sm font-medium">Programme<input list="published-cohorts" className={field} placeholder="e.g. BSCCS – AI" value={program} onChange={e=>P(e.target.value)}/></label>
 <datalist id="published-cohorts">{[...new Set(published.map(p=>p.program))].map(p=><option key={p} value={p}/>)}</datalist>
 <label className="text-sm font-medium">Year<select className={field} value={year} onChange={e=>Y(e.target.value)}><option value="">Select year</option>{[1,2,3,4,5,6,7].map(n=><option key={n} value={n}>Year {n}</option>)}</select></label>
 <label className="text-sm font-medium">Semester<select className={field} value={semester} onChange={e=>S(e.target.value)}><option value="">Select semester</option>{[1,2,3].map(n=><option key={n} value={n}>Semester {n}</option>)}</select></label>
 </div>
 <label className="block rounded-2xl border-2 border-dashed border-purple-300 p-4 cursor-pointer text-sm"><span className="font-bold block mb-1">Upload teaching timetable</span><span className="block mb-3 text-gray-500">PNG, JPG, WebP, PDF, CSV, XLSX or TXT • up to 10 MB. Image recognition requires internet the first time.</span><input type="file" accept=".png,.jpg,.jpeg,.webp,.pdf,.xlsx,.csv,.txt" disabled={busy} onChange={async e=>{const f=e.target.files?.[0];if(!f)return;B(true);M('Reading timetable…');F(f.name);try{const t=await extractTimetableFile(f);T(t);parse(t);}catch(e:any){M('Could not read file: '+e.message+'. You can still enter rows manually.');}finally{B(false);}}}/></label>
 <details className="text-sm"><summary className="cursor-pointer">Paste CSV or review source text</summary><textarea className={field+' mt-2 min-h-28'} value={raw} onChange={e=>T(e.target.value)} placeholder="CourseCode,CourseName,Day,StartTime,EndTime,Building,Room,Lecturer"/><button className={secondary} disabled={busy} onClick={()=>parse(raw)}>Extract rows</button> <a className="underline" href={'data:text/csv;charset=utf-8,'+encodeURIComponent('CourseCode,CourseName,Day,StartTime,EndTime,Building,Room,Lecturer\nBIT1001,Example class,Monday,08:00,10:00,,IT LAB I,Example lecturer\n')} download="teaching-template.csv">CSV template</a></details>
 </div>
 <div className="rounded-3xl border border-purple-100 dark:border-gray-700 bg-white dark:bg-[#171717] p-5 space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">Review classes ({rows.length})</h3><button className={secondary} onClick={()=>R(old=>[...old,blank()])} disabled={busy}>+ Add class</button></div>
 {fileName&&<p className="text-xs text-gray-500">Source: {fileName}</p>}
 {missing>0&&<p className="text-sm text-amber-700 dark:text-amber-300">{missing} venue(s) not linked. Keep the original venue text, or select a known building and room. Add missing venues in Campus administration.</p>}
 {!rows.length&&<p className="text-sm text-gray-500">Upload your file or add a class to get started.</p>}
 {rows.map((r,i)=><div key={i} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 border border-gray-200 dark:border-gray-700 rounded-2xl p-3">
 {([['courseCode','Unit code'],['courseName','Unit name'],['lecturerName','Lecturer'],['roomName','Venue as written']] as const).map(([k,label])=><label key={k} className="text-xs font-semibold">{label}<input className={field} value={r[k]||''} onChange={e=>change(i,{[k]:e.target.value,...(k==='roomName'?{roomId:0,roomCode:''}:{})})}/></label>)}
 <label className="text-xs font-semibold">Day<select className={field} value={r.dayOfWeek} onChange={e=>change(i,{dayOfWeek:e.target.value as DraftEntry['dayOfWeek']})}>{DAYS.map(d=><option key={d}>{d}</option>)}</select></label>
 <div className="grid grid-cols-2 gap-2">{(['startTime','endTime'] as const).map(k=><label key={k} className="text-xs font-semibold">{k==='startTime'?'Start':'End'}<input type="time" className={field} value={r[k]} onChange={e=>change(i,{[k]:e.target.value})}/></label>)}</div>
 <label className="text-xs font-semibold">Map building<select className={field} value={r.buildingId} onChange={e=>{const b=buildings.find(x=>x.id===+e.target.value);change(i,{buildingId:b?.id||0,buildingName:b?.name||'',buildingCode:b?.code||'',roomId:0});}}><option value={0}>Not mapped</option>{buildings.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
 <label className="text-xs font-semibold">Map venue<select className={field} value={r.roomId} onChange={e=>{const x=rooms.find(x=>x.id===+e.target.value);change(i,{roomId:x?.id||0,roomName:x?.name||r.roomName,roomCode:x?.code||''});}}><option value={0}>Not linked</option>{rooms.filter(x=>x.buildingId===r.buildingId).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
 <button className="text-red-600 text-sm self-end p-2 text-left" onClick={()=>R(old=>old.filter((_,j)=>j!==i))}>Remove class</button></div>)}
 <button className={primary} disabled={busy||!rows.length||!program.trim()||!year||!semester} onClick={async()=>{if(!confirm('Publish this timetable? This replaces the teaching timetable for the selected cohort.'))return;B(true);try{await api('admin/schedules',{program,year:+year,semester:+semester,kind:'teaching',entries:rows});M('Published successfully. Matching students can now view these classes.');void reload();}catch(e:any){M(e.message);}finally{B(false);}}}>Publish teaching timetable</button>
 <p role="status" className="text-sm font-medium text-purple-700 dark:text-purple-300">{busy?'Working…':msg}</p></div>
 <div className="rounded-3xl p-5 border dark:border-gray-700 space-y-2"><h3 className="font-bold">Published teaching timetables</h3>{!published.length&&<p className="text-sm text-gray-500">No timetables published yet.</p>}{published.map(s=><button key={s.id} className={'block text-left w-full '+secondary} onClick={()=>{P(s.program);Y(String(s.year));S(String(s.semester));R(s.entries);F('');M('Editing published timetable. Publish to save changes.');}}>{s.program} · Year {s.year} · Semester {s.semester} · {s.entries.length} classes — Edit</button>)}</div>
 {user.role==='SUPER_ADMIN'&&<form className="rounded-3xl p-5 border dark:border-gray-700 space-y-3" onSubmit={async e=>{e.preventDefault();try{await api('admin/lecturers',{email,name,password});W('');M('Lecturer account created.');}catch(e:any){M(e.message);}}}><h3 className="font-bold">Create lecturer account</h3><input className={field} required placeholder="Name" value={name} onChange={e=>N(e.target.value)}/><input className={field} required type="email" placeholder="Email" value={email} onChange={e=>E(e.target.value)}/><input className={field} required minLength={12} type="password" placeholder="Temporary password (12+ characters)" value={password} onChange={e=>W(e.target.value)}/><button className={primary}>Create lecturer</button></form>}
 </section>;
}

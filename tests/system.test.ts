import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import express from 'express';
import {db,hashPassword} from '../server/db';
import {authMiddleware,createJWT} from '../server/auth';
import {apiRouter} from '../server/routes';
import {parseTimetableText} from '../src/scheduleParser';
import {extractGridRows} from '../src/gridTimetable';
import {processAIChat} from '../server/ai';
import {calculateNextClass} from '../server/timetable';

process.env.JWT_SECRET='test-only-secret-not-for-deployment-1234567890';
const users=[
 {id:101,name:'Test Student',email:'student@example.test',role:'STUDENT' as const,studentId:'TEST001',program:'BSCCS AI',yearOfStudy:3,semester:1,createdAt:'2026-01-01'},
 {id:102,name:'Test Lecturer',email:'lecturer@example.test',role:'ADMIN' as const,createdAt:'2026-01-01'},
 {id:103,name:'Other Student',email:'other@example.test',role:'STUDENT' as const,program:'BSCCS AI',yearOfStudy:2,semester:1,createdAt:'2026-01-01'}
];
const fixture=JSON.parse(fs.readFileSync('tests/teaching-ocr-fixture.json','utf8'));
const state=db.getState();state.users=users;state.passwords={'101':hashPassword('test-password')};state.publishedSchedules=[];
const original=state.buildings.length;
const imported=db.importWorkbench();
let rows:ReturnType<typeof parseTimetableText>=[];
test('Workbench import preserves buildings and exact coordinates, and is idempotent',()=>{
 assert.ok(db.getBuildings().length>=original);assert.equal(db.getBuildings().find(b=>b.code==='CT')?.latitude,-1.044196);
 assert.ok(db.getBuildings().find(b=>b.code==='HOSTEL-OFFICE'));assert.equal(db.getRooms().find(r=>r.name==='IT LAB IV')?.floor,0);
 assert.equal(db.importWorkbench().alreadyImported,true);assert.ok(imported.roomsAdded>=13);
});
test('Merged teaching timetable cells from supplied screenshot: seven sessions and correct time boundaries',async()=>{
 const ocr=new Map(fixture.ocr.map(([r,c,v]:any)=>[fixture.grid[r][c],v]));
 const gridRows=await extractGridRows(fixture.grid,async cell=>String(ocr.get(cell)||''));
 rows=parseTimetableText('MKU_GRID_JSON\n'+JSON.stringify(gridRows),db.getBuildings(),db.getRooms());
 assert.equal(rows.length,7);
 assert.deepEqual(rows.map(r=>[r.dayOfWeek,r.startTime,r.endTime]),[
 ['Monday','10:00','13:00'],['Monday','13:00','16:00'],['Tuesday','07:00','10:00'],
 ['Wednesday','07:00','10:00'],['Wednesday','13:00','16:00'],['Wednesday','16:00','19:00'],['Friday','13:00','16:00']]);
 assert.equal(rows[0].lecturerName,'NYORO MICHAEL');assert.equal(rows[0].roomName,'IT LAB I');
 assert.equal(rows[5].roomName,'IT LAB IV');assert.equal(rows[6].roomId,0);
});
test('CSV handles quoted course names and preserves unknown venue',()=>{
 const [r]=parseTimetableText('CourseCode,CourseName,Day,StartTime,EndTime,Building,Room,Lecturer\nBIT1234,"Data, modelling",Monday,09:00,10:00,,Unknown venue,Test Lecturer',db.getBuildings(),db.getRooms());
 assert.equal(r.courseName,'Data, modelling');assert.equal(r.roomName,'Unknown venue');assert.equal(r.roomId,0);
});
test('AI location uses exact directory venue rather than a prefix or guessed pin',async()=>{
 const response=await processAIChat('Where is IT LAB IV?',{studentId:101});
 assert.match(response.content,/IT LAB IV/);assert.match(response.content,/Ground floor/);
 const b=db.getBuildings().find(x=>x.code==='MLT')!;
 assert.equal(response.actions?.[0].payload.buildingId,b.id);
 assert.match(response.content,/-1\.045725, 37\.085091/);
 const missing=await processAIChat('Where is entirely nonexistent space?',{studentId:101});assert.equal(missing.actions?.length,0);
});
test('HTTP authorization, lecturer publication, correct cohort, read-only student schedule, AI and removed endpoints',async()=>{
 // In-memory fixture: do not connect or alter any PostgreSQL database.
 const originalSave=db.saveState;db.saveState=async()=>{};
 const app=express();app.use(express.json());app.use(authMiddleware);app.use('/api',apiRouter);
 const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',()=>r()));
 const port=(server.address() as any).port;
 const request=async(path:string,u?:typeof users[number],body?:any,method?:string)=>{
  const response=await fetch('http://127.0.0.1:'+port+'/api/'+path,{method:method|| (body?'POST':'GET'),headers:{...(u?{Authorization:'Bearer '+createJWT(u)}:{}),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
  return {status:response.status,data:await response.json().catch(()=>null)};
 };
 try{
  assert.equal((await request('timetable')).status,401);
  const publish={program:'BSCCS AI',year:3,semester:1,kind:'teaching',entries:rows};
  assert.equal((await request('admin/schedules',users[0],publish)).status,403);
  assert.equal((await request('admin/schedules',users[1],{...publish,kind:'exam'})).status,400);
  assert.equal((await request('admin/schedules',users[1],publish)).status,200);
  const schedule=await request('timetable',users[0]);assert.equal(schedule.data.entries.length,7);assert.equal(schedule.data.published,true);
  assert.equal((await request('timetable',users[2])).data.entries.length,0);
  assert.equal((await request('timetable/bulk',users[0],{entries:[]})).status,409);
  assert.equal((await request('exams',users[0])).status,404);
  assert.equal((await request('user/me/calendar',users[0],{start:'2026-01-01'},'PUT')).status,404);
  assert.equal((await request('chat',users[0],{query:'Where is CC6?'})).status,200);
  assert.equal((await request('navigation/route',users[0],{})).status,400);
  assert.equal(calculateNextClass(101,'10:30','Monday').entry?.courseCode,'BIT4133');
  const login=await request('auth/student/login',undefined,{email:'TEST001',password:'test-password'});assert.equal(login.status,200);
 }finally{server.close();db.saveState=originalSave;}
});

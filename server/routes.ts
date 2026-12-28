import { Router, Request, Response, RequestHandler } from 'express';
import { db } from './db';
import { createJWT, AuthenticatedRequest, requireAuth, requireRole } from './auth';
import { calculateDijkstraRoute, findClosestNode, haversineDistance } from './navigation';
import {
  calculateNextClass,
  getTodayClasses,
  getTomorrowClasses,
  getWeekTimetable,
  getNextFreePeriod,
  parseTimetableText,
} from './timetable';
import { processAIChat } from './ai';
import { SearchResult, DayOfWeek, UserRole } from '../src/types';

export const apiRouter = Router();

const asyncHandler = (handler: RequestHandler): RequestHandler => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

apiRouter.use((req, res, next) => {
  if (req.path.startsWith('/auth/') && req.method === 'POST') return next();
  return requireAuth(req as AuthenticatedRequest, res, next);
});

// ==========================================
// 1. AUTHENTICATION ENDPOINTS
// ==========================================

apiRouter.post('/auth/student/register', asyncHandler(async (req: Request, res: Response) => {
  const { email, password, name, studentId, program } = req.body;

  if (typeof email !== 'string' || typeof password !== 'string' || password.length < 8 || typeof name !== 'string' || !email.trim() || !name.trim()) {
    return res.status(400).json({ error: 'A valid name, email, and password of at least 8 characters are required.' });
  }

  if (typeof studentId !== 'string' || !studentId.trim()) return res.status(400).json({error:'Registration number required.'});
  if (db.getState().users.some(u => u.studentId?.toLowerCase() === studentId.trim().toLowerCase())) return res.status(409).json({error:'Registration number already registered.'});
  const existing = db.findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = await db.createUser(
    {
      email: email.trim().toLowerCase(),
      name: name.trim(),
      role: 'STUDENT',
      studentId: studentId.trim().toUpperCase(),
      program: typeof program === 'string' ? program.trim() : undefined,
    },
    password
  );

  const token = createJWT(newUser);
  return res.status(201).json({
    message: 'Account registered successfully',
    token,
    user: newUser,
  });
}));

const loginForRole = (role: UserRole): RequestHandler => asyncHandler((req: Request, res: Response) => {
  const { email, password } = req.body;

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.findUserByEmail(email.trim()) || (role === "STUDENT" ? db.getState().users.find(u => u.studentId?.toLowerCase() === email.trim().toLowerCase()) : undefined);
  if (
    !user ||
    (user.role !== role && !(role === 'ADMIN' && user.role === 'SUPER_ADMIN')) ||
    !db.verifyPassword(user.id, password)
  ) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = createJWT(user);
  return res.json({
    message: 'Login successful',
    token,
    user,
  });
});

apiRouter.post('/auth/student/login', loginForRole('STUDENT'));
apiRouter.post('/auth/admin/login', loginForRole('ADMIN'));
apiRouter.post('/auth/logout', (_req: Request, res: Response) => {
  return res.json({ message: 'Logged out successfully' });
});

apiRouter.get('/auth/me', (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  return res.json({ user: req.user });
});

// ==========================================
// 2. CAMPUS DIRECTORY & METADATA ENDPOINTS
// ==========================================

apiRouter.get('/campus', (_req: Request, res: Response) => {
  const state = db.getState();
  return res.json({
    university: state.universities[0],
    campus: state.campuses[0],
    buildings: state.buildings,
    rooms: state.rooms,
    facilities: state.facilities,
    nodes: state.campusNodes,
    edges: state.campusEdges,
    qrLocations: db.getQRLocations(),
    courses: state.courses,
    lecturers: state.lecturers,
  });
});



apiRouter.put('/user/me/academic', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { program, yearOfStudy, semester } = req.body;
  if (req.user!.role !== 'STUDENT') return res.status(403).json({error: 'Students only'});
  if (typeof program !== 'string' || !program.trim() || program.length > 200 || !Number.isInteger(yearOfStudy) || yearOfStudy < 1 || yearOfStudy > 7 || ![1,2,3].includes(semester)) return res.status(400).json({error: 'Choose a valid programme, year and semester.'});
  return res.json({user: await db.updateAcademicProfile(req.user!.id, program.trim(), yearOfStudy, semester)});
}));

apiRouter.get('/user/me', (req: AuthenticatedRequest, res: Response) => {
  return res.json({ user: req.user });
});

apiRouter.get('/buildings', (_req: Request, res: Response) => {
  return res.json(db.getBuildings());
});

apiRouter.get('/buildings/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const building = db.getBuildingById(id);
  if (!building) {
    return res.status(404).json({ error: 'Building not found' });
  }
  const rooms = db.getRooms(id);
  return res.json({ ...building, rooms });
});

apiRouter.get('/rooms', (req: Request, res: Response) => {
  const buildingId = req.query.buildingId ? parseInt(req.query.buildingId as string, 10) : undefined;
  return res.json(db.getRooms(buildingId));
});

apiRouter.get('/rooms/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const room = db.getRoomById(id);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  const building = db.getBuildingById(room.buildingId);
  return res.json({ ...room, building });
});

apiRouter.get('/facilities', (_req: Request, res: Response) => {
  return res.json(db.getFacilities());
});

apiRouter.get('/nodes', (_req: Request, res: Response) => {
  return res.json(db.getNodes());
});

apiRouter.get('/edges', (_req: Request, res: Response) => {
  return res.json(db.getEdges());
});

// ==========================================
// 3. TIMETABLE ENDPOINTS
// ==========================================

apiRouter.get('/published/programs', (_req,res) => res.json([...new Set((db.getState().publishedSchedules || []).filter(s=>s.kind==='teaching').map(s=>s.program))]));
apiRouter.get('/admin/schedules', requireRole(['ADMIN','SUPER_ADMIN']), (_req,res)=>res.json((db.getState().publishedSchedules || []).filter(s=>s.kind==='teaching')));
apiRouter.post('/admin/lecturers', requireRole(['SUPER_ADMIN']), asyncHandler(async(req,res)=>{
 const {email,name,password}=req.body;
 if(typeof email!=='string'||!email.includes('@')||typeof name!=='string'||!name.trim()||typeof password!=='string'||password.length<12) return res.status(400).json({error:'Name, email and password (12+ characters) required.'});
 if(db.findUserByEmail(email.trim())) return res.status(409).json({error:'Account exists.'});
 await db.createUser({email:email.trim(),name:name.trim(),role:'ADMIN'},password);res.json({ok:true});
}));
apiRouter.post('/admin/schedules', requireRole(['ADMIN','SUPER_ADMIN']), asyncHandler(async(req,res)=>{
 const {program,year,semester,kind,entries}=req.body;
 if(typeof program!=='string'||!program.trim()||!Number.isInteger(year)||year<1||year>7||![1,2,3].includes(semester)||kind!=='teaching'||!Array.isArray(entries)||!entries.length||entries.length>1000) return res.status(400).json({error:'Invalid cohort or empty schedule.'});
 const time=/^([01]\d|2[0-3]):[0-5]\d$/;
 if(entries.some(e=>!e||typeof e.courseCode!=='string'||typeof e.courseName!=='string'||!e.courseCode.trim()||!e.courseName.trim()||!time.test(e.startTime)||!time.test(e.endTime)||e.startTime>=e.endTime||!['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].includes(e.dayOfWeek))) return res.status(400).json({error:'Check course, day and times.'});
 const state=db.getState(); const schedules=state.publishedSchedules || [];
 const id=JSON.stringify([program.trim().toLowerCase(),year,semester,kind]);
 const clean=entries.map((e,i)=>{const room=db.getRoomById(Number(e.roomId));const b=db.getBuildingById(room?.buildingId||Number(e.buildingId));return {courseCode:e.courseCode.trim(),courseName:e.courseName.trim(),lecturerName:e.lecturerName||'',dayOfWeek:e.dayOfWeek,startTime:e.startTime,endTime:e.endTime,colorTag:e.colorTag||'purple',id:-(i+1),studentId:0,buildingId:b?.id||0,buildingName:b?.name||e.buildingName||'',buildingCode:b?.code||'',roomId:room?.id||0,roomName:room?.name||e.roomName||'',roomCode:room?.code||'',nodeId:undefined};});
 state.publishedSchedules=[...schedules.filter(s=>s.id!==id),{id,program:program.trim(),year,semester,kind,entries:clean}]; await db.saveState();res.json({ok:true});
}));
apiRouter.get('/timetable', (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const entries = db.getTimetableForStudent(studentId);
  return res.json({ entries, total: entries.length, published: db.getPublishedForStudent(studentId,'teaching').length>0 });
});

apiRouter.get('/timetable/today', (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const day = req.query.day as DayOfWeek | undefined;
  const entries = getTodayClasses(studentId, day);
  return res.json({ entries, count: entries.length });
});

apiRouter.get('/timetable/tomorrow', (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const result = getTomorrowClasses(studentId);
  return res.json({ day: result.day, entries: result.entries, count: result.entries.length });
});

apiRouter.get('/timetable/week', (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  return res.json(getWeekTimetable(studentId));
});

apiRouter.get('/timetable/next-class', (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const simulatedTime = req.query.time as string | undefined;
  const simulatedDay = req.query.day as DayOfWeek | undefined;
  const result = calculateNextClass(studentId, simulatedTime, simulatedDay);
  return res.json(result);
});

apiRouter.get('/student/next-class', (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const simulatedTime = req.query.time as string | undefined;
  const simulatedDay = req.query.day as DayOfWeek | undefined;
  const result = calculateNextClass(studentId, simulatedTime, simulatedDay);
  return res.json(result);
});

apiRouter.get('/student/free-period', (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const day = req.query.day as DayOfWeek | undefined;
  return res.json(getNextFreePeriod(studentId, day));
});

apiRouter.use('/timetable', (req:AuthenticatedRequest,res,next)=>{
 if(req.method!=='GET'&&req.path!=='/upload'&&db.getPublishedForStudent(req.user!.id,'teaching').length) return res.status(409).json({error:'This teaching timetable is published by your lecturer and is read-only.'});
 next();
});
apiRouter.post('/timetable/bulk', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const { entries } = req.body;

  if (!Array.isArray(entries)) {
    return res.status(400).json({ error: 'Entries must be an array.' });
  }

  const saved = db.setTimetableForStudent(studentId, entries);
  await db.saveState();
  return res.json({
    message: 'Timetable saved successfully',
    entries: saved,
  });
}));

apiRouter.post('/timetable/upload', (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const { fileContent, fileName, mimeType } = req.body;

  if (!fileContent) {
    return res.status(400).json({ error: 'No file content provided for extraction.' });
  }

  // Security check: Validate file extension
  const allowedExtensions = ['.pdf', '.png', '.jpg', '.jpeg', '.csv', '.xlsx', '.txt'];
  const ext = fileName ? fileName.substring(fileName.lastIndexOf('.')).toLowerCase() : '.txt';

  if (fileName && !allowedExtensions.includes(ext)) {
    return res.status(400).json({
      error: `Unsupported file format '${ext}'. Allowed formats: PDF, PNG, JPG, CSV, XLSX, TXT`,
    });
  }

  const buildings = db.getBuildings();
  const rooms = db.getRooms();

  // Extraction pipeline: Validate -> Extract -> Normalize -> Return for student review
  const extracted = parseTimetableText(String(fileContent), buildings, rooms);

  return res.json({
    message: 'Timetable extracted successfully. Please review and make any edits before confirming.',
    extractedEntries: extracted,
    count: extracted.length,
    fileName: fileName || 'Uploaded_Timetable' + ext,
  });
});

apiRouter.post('/timetable/confirm-save', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const { entries } = req.body;

  if (!Array.isArray(entries)) {
    return res.status(400).json({ error: 'Entries must be an array.' });
  }

  const saved = db.setTimetableForStudent(studentId, entries);
  await db.saveState();
  return res.json({
    message: 'Timetable saved successfully',
    entries: saved,
  });
}));

apiRouter.post('/timetable/entries', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const entryData = req.body;

  const building = db.getBuildingById(entryData.buildingId);
  const room = db.getRoomById(entryData.roomId);

  const newEntry = db.addTimetableEntry({
    ...entryData,
    studentId,
    buildingName: building?.name || entryData.buildingName || '',
    buildingCode: building?.code || entryData.buildingCode || '',
    roomName: room?.name || entryData.roomName || '',
    roomCode: room?.code || entryData.roomCode || '',
  });

  await db.saveState();
  return res.status(201).json(newEntry);
}));

apiRouter.put('/timetable/entries/:id', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const entry = db.getState().timetableEntries.find(item => item.id === id && item.studentId === req.user!.id);
  if (!entry) {
    return res.status(404).json({ error: 'Timetable entry not found' });
  }
  const updated = db.updateTimetableEntry(id, { ...req.body, id: entry.id, studentId: entry.studentId });
  if (!updated) {
    return res.status(404).json({ error: 'Timetable entry not found' });
  }
  await db.saveState();
  return res.json(updated);
}));

apiRouter.delete('/timetable/entries/:id', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = parseInt(req.params.id, 10);
  const entry = db.getState().timetableEntries.find(item => item.id === id && item.studentId === req.user!.id);
  if (!entry) {
    return res.status(404).json({ error: 'Timetable entry not found' });
  }
  const deleted = db.deleteTimetableEntry(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Timetable entry not found' });
  }
  await db.saveState();
  return res.json({ message: 'Timetable entry deleted successfully' });
}));

apiRouter.post('/timetable/reset-default', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const entries = db.setTimetableForStudent(studentId, []);
  await db.saveState();
  return res.json({ message: 'Timetable cleared successfully', entries });
}));

// ==========================================
// 4. NAVIGATION & GRAPH ROUTING ENDPOINTS
// ==========================================

apiRouter.post('/navigation/route', (req: Request, res: Response) => {
  let {
    startNodeId,
    destinationNodeId,
    startLat,
    startLng,
    destinationLat,
    destinationLng,
    startQrCode,
    destinationRoomId,
    destinationBuildingId,
    requireAccessible = false,
    accessibleOnly = false,
  } = req.body;

  const isAccessible = Boolean(requireAccessible || accessibleOnly);

  // 1. Resolve starting node
  if (!startNodeId) {
    if (startQrCode) {
      const qr = db.getQRByCode(startQrCode);
      if (qr) startNodeId = qr.nodeId;
    } else if (startLat !== undefined && startLng !== undefined) {
      const closest = findClosestNode(Number(startLat), Number(startLng));
      if (closest) startNodeId = closest.id;
    }
  }

  // Default start to Main Gate (Node 1) if unspecified
  if (!startNodeId) {
    return res.status(400).json({error:'Select a starting landmark or position.'});
  }

  // 2. Resolve destination node
  if (!destinationNodeId) {
    if (destinationRoomId) {
      const room = db.getRoomById(Number(destinationRoomId));
      if (room && room.nodeId) {
        destinationNodeId = room.nodeId;
      } else if (room) {
        // Fallback to building node
        const bNodes = db.getNodes().filter(n => n.buildingId === room.buildingId);
        if (bNodes.length) destinationNodeId = bNodes[0].id;
      }
    } else if (destinationBuildingId) {
      const bNodes = db.getNodes().filter(n => n.buildingId === Number(destinationBuildingId));
      if (bNodes.length) destinationNodeId = bNodes[0].id;
    } else if (destinationLat !== undefined && destinationLng !== undefined) {
      const closest = findClosestNode(Number(destinationLat), Number(destinationLng));
      if (closest) destinationNodeId = closest.id;
    }
  }

  if (!destinationNodeId) {
    return res.status(400).json({error:'No mapped destination entrance. Select a valid route endpoint.'});
  }

  const route = calculateDijkstraRoute(Number(startNodeId), Number(destinationNodeId), isAccessible);
  return res.json(route);
});

apiRouter.get('/navigation/closest-node', (req: Request, res: Response) => {
  const lat = parseFloat(req.query.lat as string);
  const lng = parseFloat(req.query.lng as string);

  if (isNaN(lat) || isNaN(lng)) {
    return res.status(400).json({ error: 'Valid lat and lng query parameters required.' });
  }

  const node = findClosestNode(lat, lng);
  if (!node) {
    return res.status(404).json({ error: 'No campus nodes found.' });
  }

  const dist = haversineDistance(lat, lng, node.latitude, node.longitude);
  return res.json({ node, distanceMeters: Math.round(dist) });
});

// ==========================================
// 5. QR CODE LOCATION SYSTEM
// ==========================================

apiRouter.get('/qr', (_req: Request, res: Response) => {
  return res.json(db.getQRLocations());
});

apiRouter.get('/qr/:code', (req: AuthenticatedRequest, res: Response) => {
  const code = req.params.code;
  const qr = db.getQRByCode(code);

  if (!qr) {
    return res.status(404).json({ error: `QR Code '${code}' not recognized on Mount Kenya University campus.` });
  }

  const studentId = req.user!.id;
  const nextClass = calculateNextClass(studentId);
  const node = db.getNodeById(qr.nodeId);
  const building = qr.buildingId ? db.getBuildingById(qr.buildingId) : undefined;

  return res.json({
    location: qr,
    node,
    building,
    nextClass,
    message: `Location verified: ${qr.name}.`,
  });
});

apiRouter.post('/qr/scan', (req: AuthenticatedRequest, res: Response) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ error: 'QR code string is required.' });
  }

  const qr = db.getQRByCode(code);
  if (!qr) {
    return res.status(404).json({ error: `QR Code '${code}' is invalid or not registered in campus database.` });
  }

  const studentId = req.user!.id;
  const nextClass = calculateNextClass(studentId);

  return res.json({
    success: true,
    location: qr,
    nextClass,
    suggestedActions: [
      { action: 'navigate_next_class', label: 'Go to My Next Class' },
      { action: 'explore_nearby', label: 'Explore Nearby Facilities' },
      { action: 'open_map', label: 'View Position on Map' },
    ],
  });
});

// ==========================================
// 6. GLOBAL SEARCH ENGINE
// ==========================================

apiRouter.get('/search', (req: Request, res: Response) => {
  const q = (req.query.q as string || '').trim().toLowerCase();

  if (!q) {
    return res.json({
      buildings: [],
      rooms: [],
      facilities: [],
      courses: [],
      nodes: [],
    } as SearchResult);
  }

  const state = db.getState();

  const buildings = state.buildings.filter(
    b =>
      b.name.toLowerCase().includes(q) ||
      b.code.toLowerCase().includes(q) ||
      b.description.toLowerCase().includes(q) ||
      b.departments?.some(d => d.toLowerCase().includes(q)) ||
      b.facilities?.some(f => f.toLowerCase().includes(q))
  );

  const rooms = state.rooms.filter(
    r =>
      r.name.toLowerCase().includes(q) ||
      r.code.toLowerCase().includes(q) ||
      r.buildingName?.toLowerCase().includes(q)
  );

  const facilities = state.facilities.filter(
    f =>
      f.name.toLowerCase().includes(q) ||
      f.type.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q)
  );

  const courses = state.courses.filter(
    c =>
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q)
  );

  const nodes = state.campusNodes.filter(
    n =>
      n.name.toLowerCase().includes(q) ||
      (n.code && n.code.toLowerCase().includes(q))
  );

  return res.json({
    buildings,
    rooms,
    facilities,
    courses,
    nodes,
  } as SearchResult);
});

// ==========================================
// 7. AI ASSISTANT CHATBOT
// ==========================================

apiRouter.post('/chat', async (req: AuthenticatedRequest, res: Response) => {
  const { query, currentLocationName, currentLatitude, currentLongitude, currentQrCode } = req.body;

  if (!query || typeof query !== 'string' || query.length > 2000) {
    return res.status(400).json({ error: 'Query string is required.' });
  }

  const studentId = req.user!.id;

  try {
    const aiMessage = await processAIChat(query, {
      studentId,
      currentLocationName,
      currentLatitude,
      currentLongitude,
      currentQrCode,
    });
    // Imported campus coordinates and paths have not been independently surveyed.
    aiMessage.actions = aiMessage.actions?.map(action => action.type === 'navigate' && action.payload?.buildingId
      ? { ...action, type: 'view_building' as const, label: 'Show building on map' }
      : action).filter(action => action.type !== 'navigate');
    if (aiMessage.actions?.some(action => action.type === 'view_building' && action.payload?.buildingId)) {
      aiMessage.content += '\n\nMap pin uses the saved campus directory. The location has not been independently surveyed.';
    }
    return res.json(aiMessage);
  } catch (err: any) {
    console.error('Chat processing error:', err);
    return res.status(500).json({
      error: 'AI Assistant temporarily unavailable',
      fallback: 'You can still use Timetable and Campus Navigation features seamlessly.',
    });
  }
});

// ==========================================
// 8. ADMIN CRUD ENDPOINTS
// ==========================================

apiRouter.post('/admin/import-workbench', requireRole(['SUPER_ADMIN']), asyncHandler(async (_req: Request, res: Response) => {
  const result = db.importWorkbench();
  await db.saveState();
  return res.json(result);
}));

function validBuilding(b:any){return b&&typeof b.name==='string'&&b.name.trim()&&typeof b.code==='string'&&b.code.trim()&&typeof b.latitude==='number'&&Number.isFinite(b.latitude)&&Math.abs(b.latitude)<=90&&typeof b.longitude==='number'&&Number.isFinite(b.longitude)&&Math.abs(b.longitude)<=180&&Number.isInteger(b.floors)&&b.floors>=1;}
function validRoom(r:any){return r&&typeof r.name==='string'&&r.name.trim()&&typeof r.code==='string'&&r.code.trim()&&db.getBuildingById(Number(r.buildingId))&&Number.isInteger(r.floor)&&r.floor>=-1&&Number.isInteger(r.capacity)&&r.capacity>=0&&['lecture_hall','lab','office','seminar','auditorium','facility'].includes(r.type);}
apiRouter.post('/admin/buildings', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  if(!validBuilding(req.body))return res.status(400).json({error:"Enter the building name, code, coordinates and floor count."});
  const building = db.saveBuilding(req.body);
  await db.saveState();
  return res.status(201).json(building);
}));

apiRouter.put('/admin/buildings/:id', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  if(!db.getBuildingById(id)||!validBuilding(req.body))return res.status(400).json({error:"Invalid building or coordinates."});
  const building = db.saveBuilding({ ...req.body, id });
  await db.saveState();
  return res.json(building);
}));

apiRouter.delete('/admin/buildings/:id', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  db.deleteBuilding(id);
  await db.saveState();
  return res.json({ message: 'Building deleted successfully' });
}));

apiRouter.post('/admin/rooms', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  if(!validRoom(req.body))return res.status(400).json({error:"Enter a venue name, code, valid building, floor and capacity."});
  const room = db.saveRoom(req.body);
  await db.saveState();
  return res.status(201).json(room);
}));

apiRouter.put('/admin/rooms/:id', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  if(!db.getRoomById(id)||!validRoom(req.body))return res.status(400).json({error:"Invalid venue details."});
  const room = db.saveRoom({ ...req.body, id });
  await db.saveState();
  return res.json(room);
}));

apiRouter.delete('/admin/rooms/:id', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  db.deleteRoom(id);
  await db.saveState();
  return res.json({ message: 'Room deleted successfully' });
}));

apiRouter.post('/admin/nodes', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const node = db.saveNode(req.body);
  await db.saveState();
  return res.status(201).json(node);
}));

apiRouter.delete('/admin/nodes/:id', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  db.deleteNode(id);
  await db.saveState();
  return res.json({ message: 'Node deleted successfully' });
}));

apiRouter.post('/admin/edges', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const edge = db.saveEdge(req.body);
  await db.saveState();
  return res.status(201).json(edge);
}));

apiRouter.delete('/admin/edges/:id', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
  db.deleteEdge(id);
  await db.saveState();
  return res.json({ message: 'Edge deleted successfully' });
}));

apiRouter.post('/admin/reset-db', requireRole(['SUPER_ADMIN']), asyncHandler(async (_req: Request, res: Response) => {
  return res.status(410).json({error:'Reset is disabled to protect campus data.'});

}));

apiRouter.post('/admin/reset', requireRole(['SUPER_ADMIN']), asyncHandler(async (_req: Request, res: Response) => {
  return res.status(410).json({error:'Reset is disabled to protect campus data.'});

}));
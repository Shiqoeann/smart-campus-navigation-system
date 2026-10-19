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

  const existing = db.findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = await db.createUser(
    {
      email: email.trim().toLowerCase(),
      name: name.trim(),
      role: 'STUDENT',
      studentId: studentId || `MKU/${new Date().getFullYear()}/${Math.floor(10000 + Math.random() * 90000)}`,
      program: program || 'Bachelor of Science in Information Technology',
      yearOfStudy: 2,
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

  const user = db.findUserByEmail(email);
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
    qrLocations: state.qrLocations,
    courses: state.courses,
    lecturers: state.lecturers,
  });
});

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

apiRouter.get('/timetable', (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const entries = db.getTimetableForStudent(studentId);
  return res.json({ entries, total: entries.length });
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
    startNodeId = 1;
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
    destinationNodeId = 21; // Default to Block C Room 204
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

  if (!query || typeof query !== 'string') {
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

apiRouter.post('/admin/buildings', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const building = db.saveBuilding(req.body);
  await db.saveState();
  return res.status(201).json(building);
}));

apiRouter.put('/admin/buildings/:id', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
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
  const room = db.saveRoom(req.body);
  await db.saveState();
  return res.status(201).json(room);
}));

apiRouter.put('/admin/rooms/:id', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id, 10);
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

apiRouter.post('/admin/reset-db', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (_req: Request, res: Response) => {
  const state = await db.resetToSeed();
  const { users: _users, passwords: _passwords, ...publicState } = state;
  return res.json({ message: 'Database reset to MKU initial seed data', state: publicState });
}));

apiRouter.post('/admin/reset', requireRole(['ADMIN', 'SUPER_ADMIN']), asyncHandler(async (_req: Request, res: Response) => {
  const state = await db.resetToSeed();
  const { users: _users, passwords: _passwords, ...publicState } = state;
  return res.json({ message: 'Database reset to MKU initial seed data', state: publicState });
}));

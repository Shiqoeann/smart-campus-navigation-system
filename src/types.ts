export type UserRole = 'STUDENT' | 'ADMIN' | 'SUPER_ADMIN';

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  studentId?: string;
  program?: string;
  yearOfStudy?: number;
  createdAt: string;
}

export interface University {
  id: number;
  name: string;
  code: string;
  country: string;
  city: string;
  latitude: number;
  longitude: number;
}

export interface Campus {
  id: number;
  universityId: number;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
  zoomLevel: number;
  boundary?: [number, number][];
}

export interface Building {
  id: number;
  campusId: number;
  name: string;
  code: string;
  category: 'academic' | 'administrative' | 'library' | 'health' | 'services' | 'sports' | 'residential' | 'gate';
  description: string;
  latitude: number;
  longitude: number;
  floors: number;
  openingHours?: string;
  image?: string;
  departments?: string[];
  facilities?: string[];
}

export interface Room {
  id: number;
  buildingId: number;
  buildingName?: string;
  buildingCode?: string;
  name: string;
  code: string;
  floor: number;
  wing?: string;
  type: 'lecture_hall' | 'lab' | 'office' | 'seminar' | 'auditorium' | 'facility';
  capacity: number;
  hasProjector?: boolean;
  hasComputers?: boolean;
  hasAC?: boolean;
  notes?: string;
  nodeId?: number;
}

export interface Facility {
  id: number;
  campusId: number;
  buildingId?: number;
  name: string;
  type: 'restroom' | 'cafeteria' | 'atm' | 'parking' | 'first_aid' | 'wifi_zone' | 'library' | 'ict' | 'sports' | 'prayer_room' | 'help_desk';
  description: string;
  latitude: number;
  longitude: number;
  floor?: number;
  isAccessible: boolean;
  openingHours?: string;
}

export interface CampusNode {
  id: number;
  campusId: number;
  name: string;
  code?: string;
  latitude: number;
  longitude: number;
  floorLevel: number;
  type: 'gate' | 'building_entrance' | 'path_junction' | 'indoor_hallway' | 'stairs' | 'elevator' | 'landmark' | 'room_door';
  buildingId?: number;
  roomId?: number;
  isAccessible: boolean;
  description?: string;
}

export interface CampusEdge {
  id: number;
  campusId: number;
  fromNodeId: number;
  toNodeId: number;
  distanceMeters: number;
  surfaceType: 'paved' | 'walkway' | 'indoor_tile' | 'stairs' | 'ramp' | 'grass';
  isStairs: boolean;
  isAccessible: boolean;
  bidirectional: boolean;
}

export interface QRLocation {
  id: number;
  campusId: number;
  code: string;
  name: string;
  nodeId: number;
  latitude: number;
  longitude: number;
  buildingId?: number;
  floor?: number;
  description: string;
}

export interface Course {
  id: number;
  code: string;
  name: string;
  department: string;
  faculty: string;
  credits: number;
}

export interface Lecturer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  department: string;
  officeRoomId?: number;
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface TimetableEntry {
  id: number;
  studentId: number;
  courseCode: string;
  courseName: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // "11:00"
  endTime: string;   // "13:00"
  buildingId: number;
  buildingName: string;
  buildingCode: string;
  roomId: number;
  roomName: string;
  roomCode: string;
  lecturerName?: string;
  colorTag?: string;
  semester?: string;
  nodeId?: number;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  model?: string;
  suggestedActions?: {
    type: 'navigate' | 'view_map' | 'view_timetable' | 'view_building';
    label: string;
    payload: any;
  }[];
}

export interface NextClassResponse {
  hasClass: boolean;
  status: 'NOW' | 'UPCOMING_TODAY' | 'NEXT_DAY' | 'NO_MORE_CLASSES';
  message: string;
  entry?: TimetableEntry;
  minutesUntilStart?: number;
  minutesRemaining?: number;
  buildingCoordinates?: { latitude: number; longitude: number };
  nodeId?: number;
}

export interface NavigationRoute {
  success: boolean;
  distanceMeters: number;
  estimatedMinutes: number;
  pathNodes: CampusNode[];
  pathCoordinates: [number, number][];
  instructions: NavigationInstruction[];
  isAccessible: boolean;
}

export interface NavigationInstruction {
  step: number;
  text: string;
  distanceMeters: number;
  nodeId: number;
  coordinates: [number, number];
  iconType: 'start' | 'straight' | 'turn_left' | 'turn_right' | 'stairs' | 'elevator' | 'enter_building' | 'destination';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  actions?: {
    type: 'navigate' | 'view_map' | 'view_timetable' | 'view_building';
    label: string;
    payload: any;
  }[];
  quickReplies?: string[];
  aiProvider?: 'kognitiv' | 'groq' | 'campus_brain';
}

export interface SearchResult {
  buildings: Building[];
  rooms: Room[];
  facilities: Facility[];
  courses: Course[];
  nodes: CampusNode[];
}

export interface FavoritePlace {
  id: string;
  name: string;
  code?: string;
  category: 'academic' | 'library' | 'health' | 'services' | 'sports' | 'residential' | 'lab' | 'gate' | 'other';
  buildingName?: string;
  roomCode?: string;
  floor?: number;
  latitude: number;
  longitude: number;
  nodeId: number;
  description?: string;
  icon?: string;
  addedAt: string;
}

export interface CampusTourLandmark {
  id: number;
  title: string;
  code: string;
  category: string;
  latitude: number;
  longitude: number;
  nodeId: number;
  story: string;
  funFact: string;
  highlightRooms: string[];
  audioGuideText: string;
  floors: number;
  icon: string;
}

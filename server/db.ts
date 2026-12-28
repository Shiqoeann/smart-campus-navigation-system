import type { AcademicCalendar } from '../src/academicCalendar';
import crypto from 'crypto';
import { legacyBuildings, legacyVenues } from './legacyVenues';
import { Pool } from 'pg';
import {
  University,
  Campus,
  Building,
  Room,
  Facility,
  CampusNode,
  CampusEdge,
  QRLocation,
  Course,
  Lecturer,
  TimetableEntry,
  User,
} from '../src/types';

export interface DatabaseState {
  users: User[];
  passwords: Record<string, string>; // userId -> sha256 hash
  universities: University[];
  campuses: Campus[];
  buildings: Building[];
  rooms: Room[];
  facilities: Facility[];
  campusNodes: CampusNode[];
  campusEdges: CampusEdge[];
  qrLocations: QRLocation[];
  courses: Course[];
  lecturers: Lecturer[];
  timetableEntries: TimetableEntry[];
  workbenchImported?: boolean;
  publishedSchedules?: import("../src/types").PublishedSchedule[];
}

// Passwords are stored as per-user salted scrypt hashes.
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

// Initial Seed Data for Mount Kenya University (MKU) Main Campus
function getInitialSeedData(): DatabaseState {
  const university: University = {
    id: 1,
    name: 'Mount Kenya University',
    code: 'MKU',
    country: 'Kenya',
    city: 'Thika',
    latitude: -1.04455,
    longitude: 37.08160,
  };

  const campus: Campus = {
    id: 1,
    universityId: 1,
    name: 'Main Campus (Thika)',
    code: 'MKU-MAIN',
    latitude: -1.04455,
    longitude: 37.08160,
    zoomLevel: 17,
  };

  const buildings: Building[] = [
    {
      id: 1,
      campusId: 1,
      name: 'Main Gate (Gate A) - General Kago Rd',
      code: 'GATE-A',
      category: 'gate',
      description: 'Primary vehicular and pedestrian campus entrance on General Kago Road with 24/7 security clearance, visitor registration, and campus map kiosk.',
      latitude: -1.046947,
      longitude:  37.085992 ,
      floors: 1,
      openingHours: '24 Hours (7 Days)',
      departments: ['Campus Security & Safety', 'Visitor Information Desk'],
      facilities: ['Security Checkpoint', 'Information Desk', 'Visitor Parking', 'Turnstiles'],
    },
    {
      id: 2,
      campusId: 1,
      name: 'Alumni Plaza & Chancellor\'s Tower (Administration)',
      code: 'ADMIN',
      category: 'administrative',
      description: 'Executive administration complex housing the Founder & Chancellor suite, Vice Chancellor, Academic Registrar, Admissions, Student Finance, and Examinations Directorate.',
      latitude: -1.046803,
      longitude:  37.085477,
      floors: 6,
      openingHours: '08:00 - 17:00 (Mon - Fri)',
      departments: ['Vice Chancellor Suite', 'Academic Registrar', 'Student Finance & Cashier', 'Admissions Office', 'Examinations Directorate'],
      facilities: ['Student Finance Cash Office', 'Help Desk', 'Executive Boardrooms', 'Customer Service Hall'],
    },
    {
      id: 3,
      campusId: 1,
      name: 'Academic Library',
      code: 'LIB',
      category: 'library',
      description: 'Ultra-modern 4-storey academic library with over 150,000 volumes, automated RFID book loan system, e-resource multimedia hub, silent study carrels, and research thesis repository.',
      latitude: -1.046103,
      longitude:  37.085442,
      floors: 4,
      openingHours: '07:00 - 22:00 (Mon - Sat), 12:00 - 18:00 (Sun)',
      departments: ['Library Services', 'Research & Post-Graduate Resource Hub', 'Digital Repositories'],
      facilities: ['E-Resource Lab (120 PCs)', 'Silent Reading Carrels', 'Discussion Rooms', 'Book Loan Desk', 'Photocopy & Printing Kiosks'],
    },
    {
      id: 4,
      campusId: 1,
      name: 'Block A (School of Computing & Informatics)',
      code: 'BLOCK-A',
      sideName: 'MLT',
      category: 'academic',
      description: 'School of Computing & Informatics featuring Cisco Networking Lab, Software Engineering Incubator, Data Science Suites, and lecture halls 101 to 305.',
      latitude: -1.045703,
      longitude:  37.085075,
      floors: 4,
      openingHours: '07:00 - 21:00 (Mon - Sat)',
      departments: ['School of Computing & Informatics', 'Department of Information Technology', 'Cybersecurity Research Wing'],
      facilities: ['Computer Labs 1-4', 'Server Room', 'Faculty Staff Offices', 'High-Speed Wi-Fi'],
    },
    {
      id: 5,
      campusId: 1,
      name: 'Block B (School of Business & Economics)',
      code: 'BLOCK-B',
      sideName: 'CC',
      category: 'academic',
      description: 'School of Business and Economics, lecture amphitheaters B1 to B6, financial trading room simulator, accounting labs, and graduate seminar rooms.',
      latitude: -1.045094,
      longitude:  37.084839,
      floors: 3,
      openingHours: '07:00 - 21:00 (Mon - Sat)',
      departments: ['School of Business & Economics', 'Accounting & Finance', 'Management Science & Marketing'],
      facilities: ['Lecture Theaters B1-B6', 'Trading Floor Simulator', 'Faculty Lounge', 'Graduate Hall'],
    },
    {
      id: 6,
      campusId: 1,
      name: 'Block C (Engineering & Science Complex)',
      code: 'BLOCK-C',
      sideName: 'FLT',
      category: 'academic',
      description: 'State-of-the-art Engineering and Pure Sciences complex with specialized electronics, physics, chemistry, robotics, and Room 204 Advanced Programming Lab.',
      latitude:  -1.045038,
      longitude: 37.084597,
      floors: 4,
      openingHours: '07:00 - 21:30 (Mon - Sat)',
      departments: ['School of Engineering & Built Environment', 'Pure and Applied Sciences', 'Biomedical Technology'],
      facilities: ['Room 204 (Advanced Computing & Software Lab)', 'Electronics Workshop', 'Materials Testing Lab', 'Terrace Study Balcony'],
    },
    {
      id: 7,
      campusId: 1,
      name: 'ICT Innovation & AI Centre (M-Lab)',
      code: 'ICT-CTR',
      category: 'services',
      description: 'Center for Artificial Intelligence, Software Incubation, high-performance GPU cluster, campus fiber core NOC, and 24/7 IT student helpdesk.',
      latitude: -1.045794,
      longitude:  37.085689,
      floors: 2,
      openingHours: '08:00 - 20:00 (Mon - Sat)',
      departments: ['ICT Support Directorate', 'AI & Robotics Lab', 'Student Incubation Hub'],
      facilities: ['IT Helpdesk', 'High-Performance GPU AI Cluster', 'VR Testing Room', 'Fiber NOC'],
    },
    {
      id: 8,
      campusId: 1,
      name: 'MKU Health Centre & Sanatorium',
      code: 'HEALTH',
      category: 'health',
      description: 'Full-service accredited medical centre providing 24/7 outpatient care, clinical triage, licensed pharmacy, inpatient observation, and emergency ambulance dispatch.',
      latitude: -1.043933,
      longitude:  37.084774,
      floors: 2,
      openingHours: '24 Hours (7 Days)',
      departments: ['Clinical Medicine', 'Nursing Services', 'Pharmacy', 'Counseling & Mental Wellness'],
      facilities: ['Emergency Triage', 'Pharmacy Counter', 'Observation Ward', 'Ambulance Bay'],
    },
    {
      id: 9,
      campusId: 1,
      name: 'Student Centre & Main Dining Hall (Mess)',
      code: 'STUD-CTR',
      category: 'services',
      description: 'Vibrant student hub featuring subsidized student cafeteria, MKUSA student government secretariat, supermarket, Equity & KCB bank ATMs, and indoor sports hall.',
      latitude: -1.043402,
      longitude:  37.084672,
      floors: 2,
      openingHours: '06:30 - 22:00 (7 Days)',
      departments: ['Dean of Students', 'MKUSA Student Council', 'Catering & Hospitality'],
      facilities: ['Main Dining Hall', 'KCB & Equity Bank ATMs', 'Campus Bookshop', 'Indoor Games Arena'],
    },
    {
      id: 10,
      campusId: 1,
      name: 'Graduation Pavilion & Indoor Auditorium',
      code: 'PAVILION',
      category: 'academic',
      description: 'Massive 3,500-capacity indoor auditorium for university graduations, academic symposiums, international conferences, and guest keynotes.',
      latitude: -1.057621,
      longitude:  37.136064,
      floors: 2,
      openingHours: 'Events Dependent',
      departments: ['Events Management', 'Public Communications'],
      facilities: ['Main Stage Auditorium', 'VIP Green Room', 'Audio-Visual Control Booth', 'Concourse Restrooms'],
    },
    {
      id: 11,
      campusId: 1,
      name: 'Sports Complex & Athletic Grounds',
      code: 'SPORTS',
      category: 'sports',
      description: 'Standard athletics running track, FIFA-standard football pitch, basketball court, lawn tennis, volleyball court, and fully equipped fitness gym.',
      latitude: -1.04260,
      longitude: 37.08258,
      floors: 1,
      openingHours: '06:00 - 19:30 (7 Days)',
      departments: ['Department of Sports and Physical Education'],
      facilities: ['Football Pitch', 'Running Track', 'Basketball Court', 'Gymnasium & Changing Rooms'],
    },
    {
      id: 12,
      campusId: 1,
      name: 'Executive Student Hostels (Block H1 & H2)',
      code: 'HOSTEL',
      category: 'residential',
      description: 'On-campus student accommodation with study areas, laundry facilities, high-speed Wi-Fi, and 24-hour biometric security access.',
      latitude: -1.046486, 
      longitude:  37.084748,
      floors: 5,
      openingHours: 'Biometric Access (Residents)',
      departments: ['Hostel Management & Accommodation'],
      facilities: ['Common Room', 'Wi-Fi Study Lounge', 'Laundromat', 'Tuck Shop'],
    },
    {
      id: 13,
      campusId: 1,
      name: 'Pedestrian Gate B (Town Side / Garissa Rd)',
      code: 'GATE-B',
      category: 'gate',
      description: 'Secondary pedestrian exit leading directly towards Thika Commercial District, Garissa Road transit hub, and matatu stages.',
      latitude: -1.044464,
      longitude: 37.084721,
      floors: 1,
      openingHours: '06:00 - 22:00 (7 Days)',
      departments: ['Campus Security'],
      facilities: ['Security Turnstiles', 'Matatu Stage Access'],
    },
    {
      id: 14,
      campusId: 1,
      name: 'School of Pharmacy Complex (Block D)',
      code: 'PHARM',
      category: 'academic',
      description: 'Ultra-modern pharmacy building with pharmacology laboratories, sterile compounding cleanrooms, botanical drug research wing, and pharmaceutical formulation labs.',
      latitude: -1.04478,
      longitude: 37.08350,
      floors: 4,
      openingHours: '07:30 - 20:00 (Mon - Sat)',
      departments: ['School of Pharmacy', 'Pharmacology & Toxicology', 'Pharmaceutics & Chemistry'],
      facilities: ['Sterile Compounding Lab', 'Pharmacognosy Research Center', 'Lecture Theaters D1-D4'],
    },
    {
      id: 15,
      campusId: 1,
      name: 'School of Medicine & Health Sciences (Anatomy Complex)',
      code: 'MED-SCH',
      category: 'academic',
      description: 'Premier medical training complex with human anatomy dissection theatre, pathology histology labs, and clinical skills simulation ward linking to General Kago Hospital.',
      latitude: -1.04542,
      longitude: 37.08325,
      floors: 3,
      openingHours: '07:00 - 21:00 (Mon - Sat)',
      departments: ['School of Medicine', 'Human Anatomy', 'Medical Physiology', 'Pathology'],
      facilities: ['Anatomy Dissection Lab', 'Clinical Skills Ward', 'Simulation Lab', 'Seminar Rooms'],
    },
    {
      id: 16,
      campusId: 1,
      name: 'School of Education & Social Sciences (Block E)',
      code: 'BLOCK-E',
      category: 'academic',
      description: 'Faculty of Education and Social Sciences with spacious lecture amphitheaters, micro-teaching laboratories, and psychology observation suites.',
      latitude: -1.04382,
      longitude: 37.08300,
      floors: 3,
      openingHours: '07:00 - 20:30 (Mon - Sat)',
      departments: ['School of Education', 'Educational Psychology', 'Humanities & Social Sciences'],
      facilities: ['Micro-Teaching Labs', 'Lecture Amphitheaters E1-E4', 'Faculty Boardroom'],
    },
    {
      id: 17,
      campusId: 1,
      name: 'MKU Chapel & Multi-Faith Centre',
      code: 'CHAPEL',
      category: 'services',
      description: 'Campus interdenominational chapel, university chaplaincy offices, and dedicated multi-faith prayer and meditation rooms.',
      latitude: -1.047406,
      longitude:  37.085354,
      floors: 1,
      openingHours: '06:00 - 22:00 (7 Days)',
      departments: ['University Chaplaincy & Pastoral Care'],
      facilities: ['Main Sanctuary Hall', 'Christian Union Office', 'Muslim Prayer Room', 'Counseling Parlour'],
    },
    {
      id: 18,
      campusId: 1,
      name: 'MKU Botanical Green Garden & Study Pergolas',
      code: 'GARDEN',
      category: 'services',
      description: 'Serene landscaped garden with solar-powered study benches, high-speed Wi-Fi pergolas, and outdoor reading gazebos situated at the heart of campus.',
      latitude: -1.04445,
      longitude: 37.08212,
      floors: 1,
      openingHours: '06:00 - 22:00 (7 Days)',
      departments: ['Campus Grounds & Environment'],
      facilities: ['Solar Study Benches', 'Wi-Fi Gazebos', 'Pergola Shaded Lounges', 'Water Feature Fountain'],
    },
  ];

  const rooms: Room[] = [
    // Block C Rooms
    {
      id: 1,
      buildingId: 6,
      buildingName: 'Block C (Engineering & Science Complex)',
      buildingCode: 'BLOCK-C',
      name: 'Room 204 (Advanced Computing & Software Lab)',
      code: 'C-204',
      floor: 2,
      wing: 'East Wing',
      type: 'lecture_hall',
      capacity: 80,
      hasProjector: true,
      hasComputers: true,
      hasAC: true,
      notes: 'Main lecture room for Computer Science & Software Engineering classes.',
      nodeId: 21,
    },
    {
      id: 2,
      buildingId: 6,
      buildingName: 'Block C (Engineering & Science Complex)',
      buildingCode: 'BLOCK-C',
      name: 'Room 101 (Physics & Circuits Lab)',
      code: 'C-101',
      floor: 1,
      wing: 'West Wing',
      type: 'lab',
      capacity: 50,
      hasProjector: true,
      hasComputers: false,
      nodeId: 22,
    },
    {
      id: 3,
      buildingId: 6,
      buildingName: 'Block C (Engineering & Science Complex)',
      buildingCode: 'BLOCK-C',
      name: 'Room 302 (Embedded Systems Lab)',
      code: 'C-302',
      floor: 3,
      wing: 'North Wing',
      type: 'lab',
      capacity: 45,
      hasProjector: true,
      hasComputers: true,
      nodeId: 23,
    },
    // Block A Rooms
    {
      id: 4,
      buildingId: 4,
      buildingName: 'Block A (Computing & Informatics)',
      buildingCode: 'BLOCK-A',
      name: 'Lab 1 (IT LAB)',
      code: 'A-LAB1',
      floor: 1,
      wing: 'Ground Floor',
      type: 'lab',
      capacity: 60,
      hasProjector: true,
      hasComputers: true,
      nodeId: 15,
    },
    {
      id: 5,
      buildingId: 4,
      buildingName: 'Block A (Computing & Informatics)',
      buildingCode: 'BLOCK-A',
      name: 'Room 201 (Lecture Hall A)',
      code: 'A-201',
      floor: 2,
      wing: 'North Wing',
      type: 'lecture_hall',
      capacity: 120,
      hasProjector: true,
      hasComputers: false,
      nodeId: 16,
    },
    {
      id: 6,
      buildingId: 4,
      buildingName: 'Block A (Computing & Informatics)',
      buildingCode: 'BLOCK-A',
      name: 'Room 305 (Postgraduate Seminar Room)',
      code: 'A-305',
      floor: 3,
      wing: 'East Wing',
      type: 'seminar',
      capacity: 35,
      hasProjector: true,
      hasComputers: true,
      nodeId: 17,
    },
    // Block B Rooms
    {
      id: 7,
      buildingId: 5,
      buildingName: 'Block B (Business & Economics)',
      buildingCode: 'BLOCK-B',
      name: 'Room 102 (Microeconomics Hall)',
      code: 'B-102',
      floor: 1,
      wing: 'Main Corridor',
      type: 'lecture_hall',
      capacity: 100,
      hasProjector: true,
      hasComputers: false,
      nodeId: 18,
    },
    {
      id: 8,
      buildingId: 5,
      buildingName: 'Block B (Business & Economics)',
      buildingCode: 'BLOCK-B',
      name: 'Room 205 (Business Analytics Lab)',
      code: 'B-205',
      floor: 2,
      wing: 'South Wing',
      type: 'lab',
      capacity: 75,
      hasProjector: true,
      hasComputers: true,
      nodeId: 19,
    },
    // Library Rooms
    {
      id: 9,
      buildingId: 3,
      buildingName: 'Dr. William S. Ruto Academic Library',
      buildingCode: 'LIB',
      name: 'Library E-Resource Digital Hub',
      code: 'LIB-E-RES',
      floor: 2,
      wing: 'East Wing',
      type: 'lab',
      capacity: 120,
      hasProjector: true,
      hasComputers: true,
      nodeId: 13,
    },
    {
      id: 10,
      buildingId: 3,
      buildingName: 'Dr. William S. Ruto Academic Library',
      buildingCode: 'LIB',
      name: 'Library Seminar & Thesis Defense Room',
      code: 'LIB-SEM-1',
      floor: 3,
      wing: 'North Wing',
      type: 'seminar',
      capacity: 40,
      hasProjector: true,
      nodeId: 14,
    },
    // Admin Block Rooms
    {
      id: 11,
      buildingId: 2,
      buildingName: 'Administration Block',
      buildingCode: 'ADMIN',
      name: 'Academic Registrar Admissions Hall',
      code: 'ADM-REG-1',
      floor: 1,
      wing: 'Ground Level',
      type: 'office',
      capacity: 50,
      nodeId: 10,
    },
    {
      id: 12,
      buildingId: 2,
      buildingName: 'Administration Block',
      buildingCode: 'ADMIN',
      name: 'Finance & Student Accounts Inquiry',
      code: 'ADM-FIN-2',
      floor: 1,
      wing: 'West Wing',
      type: 'office',
      capacity: 30,
      nodeId: 11,
    },
    // ICT Center Rooms
    {
      id: 13,
      buildingId: 7,
      buildingName: 'ICT Innovation & AI Center',
      buildingCode: 'ICT-CTR',
      name: 'AI Robotics & Cloud Incubation Lab',
      code: 'ICT-AI-LAB',
      floor: 1,
      wing: 'Innovation Suite',
      type: 'lab',
      capacity: 50,
      hasProjector: true,
      hasComputers: true,
      nodeId: 24,
    },
    // Student Centre
    {
      id: 14,
      buildingId: 9,
      buildingName: 'Student Centre & Cafeteria (Mess)',
      buildingCode: 'STUD-CTR',
      name: 'Dean of Students Advisory Office',
      code: 'STUD-DEAN-1',
      floor: 2,
      wing: 'Upper Gallery',
      type: 'office',
      capacity: 25,
      nodeId: 27,
    },
    // Health Centre
    {
      id: 15,
      buildingId: 8,
      buildingName: 'MKU Health Centre & Sanatorium',
      buildingCode: 'HEALTH',
      name: 'Clinical Consultation Room 1',
      code: 'HLT-CONS-1',
      floor: 1,
      wing: 'Main Clinic',
      type: 'facility',
      capacity: 10,
      nodeId: 25,
    },
    // School of Pharmacy Rooms
    {
      id: 16,
      buildingId: 14,
      buildingName: 'School of Pharmacy Complex (Block D)',
      buildingCode: 'PHARM',
      name: 'Pharmaceutics & Sterile Compounding Lab',
      code: 'PHARM-101',
      floor: 1,
      wing: 'East Wing',
      type: 'lab',
      capacity: 65,
      hasProjector: true,
      hasComputers: true,
      nodeId: 34,
    },
    {
      id: 17,
      buildingId: 14,
      buildingName: 'School of Pharmacy Complex (Block D)',
      buildingCode: 'PHARM',
      name: 'Pharmacology Lecture Theater D2',
      code: 'PHARM-202',
      floor: 2,
      wing: 'North Wing',
      type: 'lecture_hall',
      capacity: 120,
      hasProjector: true,
      hasComputers: false,
      nodeId: 35,
    },
    // School of Medicine Rooms
    {
      id: 18,
      buildingId: 15,
      buildingName: 'School of Medicine & Health Sciences (Anatomy Complex)',
      buildingCode: 'MED-SCH',
      name: 'Human Anatomy Dissection Theatre',
      code: 'MED-ANAT-1',
      floor: 1,
      wing: 'Ground Level',
      type: 'lab',
      capacity: 80,
      hasProjector: true,
      hasAC: true,
      nodeId: 36,
    },
    {
      id: 19,
      buildingId: 15,
      buildingName: 'School of Medicine & Health Sciences (Anatomy Complex)',
      buildingCode: 'MED-SCH',
      name: 'Clinical Skills Simulation Ward',
      code: 'MED-SIM-2',
      floor: 2,
      wing: 'West Wing',
      type: 'lab',
      capacity: 50,
      hasProjector: true,
      nodeId: 37,
    },
    // School of Education Rooms
    {
      id: 20,
      buildingId: 16,
      buildingName: 'School of Education & Social Sciences (Block E)',
      buildingCode: 'BLOCK-E',
      name: 'Education Amphitheater E1',
      code: 'E-101',
      floor: 1,
      wing: 'Main Floor',
      type: 'lecture_hall',
      capacity: 150,
      hasProjector: true,
      nodeId: 38,
    },
  ];

  const facilities: Facility[] = [
    {
      id: 1,
      campusId: 1,
      buildingId: 9,
      name: 'Main Student Cafeteria (Mess)',
      type: 'cafeteria',
      description: 'Hot meals, breakfast, tea, chapati, beef stew, vegetarian delicacies at student prices.',
      latitude: -1.04525,
      longitude: 37.08222,
      floor: 1,
      isAccessible: true,
      openingHours: '06:30 - 21:00',
    },
    {
      id: 2,
      campusId: 1,
      buildingId: 9,
      name: 'KCB & Equity Bank ATM Hub',
      type: 'atm',
      description: '24/7 automated teller machines for cash withdrawal and deposits.',
      latitude: -1.04532,
      longitude: 37.08229,
      floor: 1,
      isAccessible: true,
      openingHours: '24 Hours',
    },
    {
      id: 3,
      campusId: 1,
      buildingId: 8,
      name: 'Emergency Pharmacy & First Aid',
      type: 'first_aid',
      description: 'Emergency medications, pain relief, first aid response team.',
      latitude: -1.04585,
      longitude: 37.08272,
      floor: 1,
      isAccessible: true,
      openingHours: '24 Hours',
    },
    {
      id: 4,
      campusId: 1,
      buildingId: 3,
      name: 'Library Printing & Photocopy Center',
      type: 'ict',
      description: 'Laser printing, spiral binding, document scanning and project printing services.',
      latitude: -1.04502,
      longitude: 37.08095,
      floor: 1,
      isAccessible: true,
      openingHours: '08:00 - 20:00',
    },
    {
      id: 5,
      campusId: 1,
      name: 'Main Campus Central Restrooms (Accessible)',
      type: 'restroom',
      description: 'Wheelchair accessible restrooms, baby changing stations, hygiene facilities.',
      latitude: -1.04450,
      longitude: 37.08187,
      floor: 1,
      isAccessible: true,
      openingHours: '06:00 - 22:00',
    },
    {
      id: 6,
      campusId: 1,
      name: 'Graduation Pavilion Parking & EV Charging',
      type: 'parking',
      description: 'Spacious secure parking for staff, students, and campus visitors.',
      latitude: -1.04300,
      longitude: 37.08067,
      isAccessible: true,
      openingHours: '24 Hours',
    },
    {
      id: 7,
      campusId: 1,
      buildingId: 7,
      name: 'MKU Eduroam / High-Speed Wi-Fi Hotspot',
      type: 'wifi_zone',
      description: '1 Gbps campus-wide wireless connection for authenticated student devices.',
      latitude: -1.04455,
      longitude: 37.08282,
      floor: 1,
      isAccessible: true,
      openingHours: '24 Hours',
    },
    {
      id: 8,
      campusId: 1,
      buildingId: 9,
      name: 'Inter-Faith Prayer Hall & Meditation Room',
      type: 'prayer_room',
      description: 'Quiet spiritual reflection space with ablution facilities.',
      latitude: -1.04520,
      longitude: 37.08237,
      floor: 2,
      isAccessible: true,
      openingHours: '06:00 - 21:00',
    },
    {
      id: 9,
      campusId: 1,
      buildingId: 18,
      name: 'Botanical Garden Solar Study Pergolas',
      type: 'wifi_zone',
      description: 'Solar charging stations with high-speed campus Wi-Fi and shaded wooden study benches.',
      latitude: -1.04445,
      longitude: 37.08212,
      floor: 1,
      isAccessible: true,
      openingHours: '06:00 - 22:00',
    },
    {
      id: 10,
      campusId: 1,
      buildingId: 17,
      name: 'University Chapel Sanctuary',
      type: 'prayer_room',
      description: 'Campus interdenominational worship hall and pastoral counseling rooms.',
      latitude: -1.04605,
      longitude: 37.08192,
      floor: 1,
      isAccessible: true,
      openingHours: '06:00 - 22:00',
    },
  ];

  // Campus Navigation Nodes (for Dijkstra routing graph)
  const campusNodes: CampusNode[] = [
    { id: 1, campusId: 1, name: 'Main Gate Entrance', code: 'N-GATE-A', latitude: -1.04670, longitude: 37.08062, floorLevel: 1, type: 'gate', buildingId: 1, isAccessible: true, description: 'Main Gate security checkpoint' },
    { id: 2, campusId: 1, name: 'South Boulevard Walkway', code: 'N-SOUTH-AVE', latitude: -1.04610, longitude: 37.08095, floorLevel: 1, type: 'path_junction', isAccessible: true, description: 'Junction leading to Admin Block and Library' },
    { id: 3, campusId: 1, name: 'Library Front Plaza', code: 'N-LIB-PLAZA', latitude: -1.04510, longitude: 37.08085, floorLevel: 1, type: 'building_entrance', buildingId: 3, isAccessible: true, description: 'Entrance to Academic Library' },
    { id: 4, campusId: 1, name: 'Admin Block Front Entrance', code: 'N-ADM-ENT', latitude: -1.04580, longitude: 37.08125, floorLevel: 1, type: 'building_entrance', buildingId: 2, isAccessible: true, description: 'Administration Block Main Doors' },
    { id: 5, campusId: 1, name: 'Central Campus Roundabout (Fountain)', code: 'N-FOUNTAIN', latitude: -1.04480, longitude: 37.08157, floorLevel: 1, type: 'landmark', isAccessible: true, description: 'Main campus landmark fountain & direction hub' },
    { id: 6, campusId: 1, name: 'Block A Entrance (Computing)', code: 'N-BLKA-ENT', latitude: -1.04435, longitude: 37.08148, floorLevel: 1, type: 'building_entrance', buildingId: 4, isAccessible: true, description: 'Block A Ground Floor Entrance' },
    { id: 7, campusId: 1, name: 'Block B Entrance (Business)', code: 'N-BLKB-ENT', latitude: -1.04410, longitude: 37.08248, floorLevel: 1, type: 'building_entrance', buildingId: 5, isAccessible: true, description: 'Block B Main Entrance' },
    { id: 8, campusId: 1, name: 'Science & Engineering Courtyard', code: 'N-ENG-COURT', latitude: -1.04380, longitude: 37.08178, floorLevel: 1, type: 'path_junction', isAccessible: true, description: 'Paved walkway between Block A, C, and Pavilion' },
    { id: 9, campusId: 1, name: 'Block C Ground Floor Entrance', code: 'N-BLKC-ENT', latitude: -1.04350, longitude: 37.08192, floorLevel: 1, type: 'building_entrance', buildingId: 6, isAccessible: true, description: 'Block C Engineering Complex Foyer' },
    { id: 10, campusId: 1, name: 'Admin Block - Admissions Desk', code: 'N-ADM-ROOM1', latitude: -1.04582, longitude: 37.08128, floorLevel: 1, type: 'room_door', buildingId: 2, roomId: 11, isAccessible: true },
    { id: 11, campusId: 1, name: 'Admin Block - Finance Office', code: 'N-ADM-ROOM2', latitude: -1.04577, longitude: 37.08131, floorLevel: 1, type: 'room_door', buildingId: 2, roomId: 12, isAccessible: true },
    { id: 12, campusId: 1, name: 'Library 1st Floor Foyer', code: 'N-LIB-F1', latitude: -1.04512, longitude: 37.08088, floorLevel: 1, type: 'indoor_hallway', buildingId: 3, isAccessible: true },
    { id: 13, campusId: 1, name: 'Library 2nd Floor E-Resource Hub', code: 'N-LIB-F2', latitude: -1.04510, longitude: 37.08085, floorLevel: 2, type: 'room_door', buildingId: 3, roomId: 9, isAccessible: true },
    { id: 14, campusId: 1, name: 'Library 3rd Floor Seminar Room', code: 'N-LIB-F3', latitude: -1.04508, longitude: 37.08083, floorLevel: 3, type: 'room_door', buildingId: 3, roomId: 10, isAccessible: true },
    { id: 15, campusId: 1, name: 'Block A Lab 1 (Cisco Lab)', code: 'N-BLKA-LAB1', latitude: -1.04435, longitude: 37.08148, floorLevel: 1, type: 'room_door', buildingId: 4, roomId: 4, isAccessible: true },
    { id: 16, campusId: 1, name: 'Block A Room 201 (Lecture Hall)', code: 'N-BLKA-R201', latitude: -1.04435, longitude: 37.08148, floorLevel: 2, type: 'room_door', buildingId: 4, roomId: 5, isAccessible: true },
    { id: 17, campusId: 1, name: 'Block A Room 305 (Seminar)', code: 'N-BLKA-R305', latitude: -1.04435, longitude: 37.08148, floorLevel: 3, type: 'room_door', buildingId: 4, roomId: 6, isAccessible: true },
    { id: 18, campusId: 1, name: 'Block B Room 102 (Microeconomics)', code: 'N-BLKB-R102', latitude: -1.04410, longitude: 37.08248, floorLevel: 1, type: 'room_door', buildingId: 5, roomId: 7, isAccessible: true },
    { id: 19, campusId: 1, name: 'Block B Room 205 (Analytics Lab)', code: 'N-BLKB-R205', latitude: -1.04410, longitude: 37.08248, floorLevel: 2, type: 'room_door', buildingId: 5, roomId: 8, isAccessible: true },
    { id: 20, campusId: 1, name: 'Block C Ground Floor Lobby', code: 'N-BLKC-F1', latitude: -1.04350, longitude: 37.08192, floorLevel: 1, type: 'indoor_hallway', buildingId: 6, isAccessible: true },
    { id: 21, campusId: 1, name: 'Block C Room 204 (Structured Programming)', code: 'N-BLKC-R204', latitude: -1.04350, longitude: 37.08192, floorLevel: 2, type: 'room_door', buildingId: 6, roomId: 1, isAccessible: true, description: 'Room 204 East Wing on 2nd Floor' },
    { id: 22, campusId: 1, name: 'Block C Room 101 (Physics Lab)', code: 'N-BLKC-R101', latitude: -1.04350, longitude: 37.08192, floorLevel: 1, type: 'room_door', buildingId: 6, roomId: 2, isAccessible: true },
    { id: 23, campusId: 1, name: 'Block C Room 302 (Embedded Systems)', code: 'N-BLKC-R302', latitude: -1.04350, longitude: 37.08192, floorLevel: 3, type: 'room_door', buildingId: 6, roomId: 3, isAccessible: true },
    { id: 24, campusId: 1, name: 'ICT Center AI Innovation Lab', code: 'N-ICT-AI', latitude: -1.04452, longitude: 37.08270, floorLevel: 1, type: 'room_door', buildingId: 7, roomId: 13, isAccessible: true },
    { id: 25, campusId: 1, name: 'Health Centre Consultation Room', code: 'N-HLT-CONS', latitude: -1.04585, longitude: 37.08280, floorLevel: 1, type: 'room_door', buildingId: 8, roomId: 15, isAccessible: true },
    { id: 26, campusId: 1, name: 'Student Centre Mess & Dining Entrance', code: 'N-MESS-ENT', latitude: -1.04528, longitude: 37.08218, floorLevel: 1, type: 'building_entrance', buildingId: 9, isAccessible: true },
    { id: 27, campusId: 1, name: 'Student Centre Dean Advisory Office', code: 'N-STUD-DEAN', latitude: -1.04528, longitude: 37.08218, floorLevel: 2, type: 'room_door', buildingId: 9, roomId: 14, isAccessible: true },
    { id: 28, campusId: 1, name: 'Graduation Pavilion Main Entry', code: 'N-PAV-ENT', latitude: -1.04292, longitude: 37.08108, floorLevel: 1, type: 'building_entrance', buildingId: 10, isAccessible: true },
    { id: 29, campusId: 1, name: 'Sports Grounds Gate', code: 'N-SPORTS-GATE', latitude: -1.04260, longitude: 37.08258, floorLevel: 1, type: 'gate', buildingId: 11, isAccessible: true },
    { id: 30, campusId: 1, name: 'Hostels H1 Foyer Entrance', code: 'N-HOSTEL-ENT', latitude: -1.04610, longitude: 37.08338, floorLevel: 1, type: 'building_entrance', buildingId: 12, isAccessible: true },
    { id: 31, campusId: 1, name: 'Pedestrian Gate B (Town Side)', code: 'N-GATE-B', latitude: -1.04240, longitude: 37.08018, floorLevel: 1, type: 'gate', buildingId: 13, isAccessible: true },
    { id: 32, campusId: 1, name: 'East Promenade Junction', code: 'N-EAST-PROM', latitude: -1.04470, longitude: 37.08247, floorLevel: 1, type: 'path_junction', isAccessible: true, description: 'Crossway between Student Centre, ICT, and Health' },
    { id: 33, campusId: 1, name: 'North Pavilion Pathway', code: 'N-NORTH-PATH', latitude: -1.04310, longitude: 37.08137, floorLevel: 1, type: 'path_junction', isAccessible: true },
    { id: 34, campusId: 1, name: 'School of Pharmacy Entrance (Block D)', code: 'N-PHARM-ENT', latitude: -1.04478, longitude: 37.08350, floorLevel: 1, type: 'building_entrance', buildingId: 14, isAccessible: true, description: 'Pharmacy Block main entrance' },
    { id: 35, campusId: 1, name: 'Pharmacy Pharmacology Lab D2', code: 'N-PHARM-LAB', latitude: -1.04478, longitude: 37.08350, floorLevel: 2, type: 'room_door', buildingId: 14, roomId: 17, isAccessible: true },
    { id: 36, campusId: 1, name: 'School of Medicine Entrance', code: 'N-MED-ENT', latitude: -1.04542, longitude: 37.08325, floorLevel: 1, type: 'building_entrance', buildingId: 15, isAccessible: true, description: 'Medical school atrium' },
    { id: 37, campusId: 1, name: 'Medicine Anatomy Lab', code: 'N-MED-ANAT', latitude: -1.04542, longitude: 37.08325, floorLevel: 1, type: 'room_door', buildingId: 15, roomId: 18, isAccessible: true },
    { id: 38, campusId: 1, name: 'School of Education Entrance (Block E)', code: 'N-BLKE-ENT', latitude: -1.04382, longitude: 37.08300, floorLevel: 1, type: 'building_entrance', buildingId: 16, isAccessible: true },
    { id: 39, campusId: 1, name: 'MKU Chapel Sanctuary Foyer', code: 'N-CHAPEL-ENT', latitude: -1.04608, longitude: 37.08190, floorLevel: 1, type: 'building_entrance', buildingId: 17, isAccessible: true },
    { id: 40, campusId: 1, name: 'Botanical Garden Central Gazebo', code: 'N-GARDEN-HUB', latitude: -1.04446, longitude: 37.08212, floorLevel: 1, type: 'landmark', buildingId: 18, isAccessible: true, description: 'Solar study benches and Wi-Fi garden' },
  ];

  // Campus Edges (Connecting graph nodes with distances in meters)
  const campusEdges: CampusEdge[] = [
    // Main Gate to South Walkway
    { id: 1, campusId: 1, fromNodeId: 1, toNodeId: 2, distanceMeters: 65, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    // South Walkway to Admin Entrance & Library Plaza
    { id: 2, campusId: 1, fromNodeId: 2, toNodeId: 4, distanceMeters: 55, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 3, campusId: 1, fromNodeId: 2, toNodeId: 3, distanceMeters: 70, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    // South Walkway to Chapel
    { id: 4, campusId: 1, fromNodeId: 2, toNodeId: 39, distanceMeters: 80, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    // Admin Entrance to Fountain & Central Roundabout
    { id: 5, campusId: 1, fromNodeId: 4, toNodeId: 5, distanceMeters: 80, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    // Library Plaza to Fountain
    { id: 6, campusId: 1, fromNodeId: 3, toNodeId: 5, distanceMeters: 75, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    // Fountain to Block A Entrance
    { id: 7, campusId: 1, fromNodeId: 5, toNodeId: 6, distanceMeters: 60, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    // Fountain to Botanical Garden
    { id: 8, campusId: 1, fromNodeId: 5, toNodeId: 40, distanceMeters: 50, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    // Botanical Garden to Block A
    { id: 9, campusId: 1, fromNodeId: 40, toNodeId: 6, distanceMeters: 45, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    // Botanical Garden to East Promenade
    { id: 10, campusId: 1, fromNodeId: 40, toNodeId: 32, distanceMeters: 40, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    // Fountain to East Promenade Junction
    { id: 11, campusId: 1, fromNodeId: 5, toNodeId: 32, distanceMeters: 90, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    // East Promenade to Block B, Mess, ICT, Health
    { id: 12, campusId: 1, fromNodeId: 32, toNodeId: 7, distanceMeters: 65, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 13, campusId: 1, fromNodeId: 32, toNodeId: 26, distanceMeters: 60, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 14, campusId: 1, fromNodeId: 32, toNodeId: 24, distanceMeters: 45, surfaceType: 'indoor_tile', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 15, campusId: 1, fromNodeId: 32, toNodeId: 25, distanceMeters: 110, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    // East Promenade to Pharmacy & Medicine
    { id: 16, campusId: 1, fromNodeId: 32, toNodeId: 34, distanceMeters: 95, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 17, campusId: 1, fromNodeId: 25, toNodeId: 36, distanceMeters: 55, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 18, campusId: 1, fromNodeId: 36, toNodeId: 34, distanceMeters: 60, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 19, campusId: 1, fromNodeId: 34, toNodeId: 38, distanceMeters: 85, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 20, campusId: 1, fromNodeId: 7, toNodeId: 38, distanceMeters: 60, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 21, campusId: 1, fromNodeId: 25, toNodeId: 30, distanceMeters: 70, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    // Block A to Science & Engineering Courtyard
    { id: 22, campusId: 1, fromNodeId: 6, toNodeId: 8, distanceMeters: 75, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    // Science Courtyard to Block C Entrance
    { id: 23, campusId: 1, fromNodeId: 8, toNodeId: 9, distanceMeters: 30, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    // Science Courtyard to North Pavilion Pathway
    { id: 24, campusId: 1, fromNodeId: 8, toNodeId: 33, distanceMeters: 60, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    // North Pathway to Pavilion Entry
    { id: 25, campusId: 1, fromNodeId: 33, toNodeId: 28, distanceMeters: 45, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    // North Pathway to Gate B (Town Side)
    { id: 26, campusId: 1, fromNodeId: 33, toNodeId: 31, distanceMeters: 130, surfaceType: 'paved', isStairs: false, isAccessible: true, bidirectional: true },
    // Block C to Sports Ground
    { id: 27, campusId: 1, fromNodeId: 9, toNodeId: 29, distanceMeters: 115, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    // Block B to Sports Ground
    { id: 28, campusId: 1, fromNodeId: 7, toNodeId: 29, distanceMeters: 135, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },
    // Block A to Block B cross-path
    { id: 29, campusId: 1, fromNodeId: 6, toNodeId: 7, distanceMeters: 95, surfaceType: 'walkway', isStairs: false, isAccessible: true, bidirectional: true },

    // Indoor Room Links for Admin Block
    { id: 30, campusId: 1, fromNodeId: 4, toNodeId: 10, distanceMeters: 12, surfaceType: 'indoor_tile', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 31, campusId: 1, fromNodeId: 4, toNodeId: 11, distanceMeters: 15, surfaceType: 'indoor_tile', isStairs: false, isAccessible: true, bidirectional: true },

    // Indoor Room Links for Library
    { id: 32, campusId: 1, fromNodeId: 3, toNodeId: 12, distanceMeters: 10, surfaceType: 'indoor_tile', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 33, campusId: 1, fromNodeId: 12, toNodeId: 13, distanceMeters: 25, surfaceType: 'stairs', isStairs: true, isAccessible: true, bidirectional: true },
    { id: 34, campusId: 1, fromNodeId: 13, toNodeId: 14, distanceMeters: 25, surfaceType: 'stairs', isStairs: true, isAccessible: true, bidirectional: true },

    // Indoor Room Links for Block A
    { id: 35, campusId: 1, fromNodeId: 6, toNodeId: 15, distanceMeters: 15, surfaceType: 'indoor_tile', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 36, campusId: 1, fromNodeId: 6, toNodeId: 16, distanceMeters: 30, surfaceType: 'stairs', isStairs: true, isAccessible: true, bidirectional: true },
    { id: 37, campusId: 1, fromNodeId: 16, toNodeId: 17, distanceMeters: 25, surfaceType: 'stairs', isStairs: true, isAccessible: true, bidirectional: true },

    // Indoor Room Links for Block B
    { id: 38, campusId: 1, fromNodeId: 7, toNodeId: 18, distanceMeters: 18, surfaceType: 'indoor_tile', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 39, campusId: 1, fromNodeId: 7, toNodeId: 19, distanceMeters: 35, surfaceType: 'stairs', isStairs: true, isAccessible: true, bidirectional: true },

    // Indoor Room Links for Block C (Crucial for Room 204!)
    { id: 40, campusId: 1, fromNodeId: 9, toNodeId: 20, distanceMeters: 10, surfaceType: 'indoor_tile', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 41, campusId: 1, fromNodeId: 20, toNodeId: 22, distanceMeters: 12, surfaceType: 'indoor_tile', isStairs: false, isAccessible: true, bidirectional: true },
    { id: 42, campusId: 1, fromNodeId: 20, toNodeId: 21, distanceMeters: 28, surfaceType: 'stairs', isStairs: true, isAccessible: true, bidirectional: true },
    { id: 43, campusId: 1, fromNodeId: 21, toNodeId: 23, distanceMeters: 25, surfaceType: 'stairs', isStairs: true, isAccessible: true, bidirectional: true },

    // Student Centre Upper floor link
    { id: 44, campusId: 1, fromNodeId: 26, toNodeId: 27, distanceMeters: 22, surfaceType: 'stairs', isStairs: true, isAccessible: true, bidirectional: true },

    // Pharmacy & Medicine Indoor links
    { id: 45, campusId: 1, fromNodeId: 34, toNodeId: 35, distanceMeters: 30, surfaceType: 'stairs', isStairs: true, isAccessible: true, bidirectional: true },
    { id: 46, campusId: 1, fromNodeId: 36, toNodeId: 37, distanceMeters: 15, surfaceType: 'indoor_tile', isStairs: false, isAccessible: true, bidirectional: true },
  ];

  // Quick QR Locations across Campus for real QR Scanning & position fixing
  const qrLocations: QRLocation[] = [
    { id: 1, campusId: 1, code: 'QR-001', name: 'Main Gate Security Post', nodeId: 1, latitude: -1.04655, longitude: 37.08059, buildingId: 1, floor: 1, description: 'QR Code stationed at Main Gate A pedestrian turnstile' },
    { id: 2, campusId: 1, code: 'QR-002', name: 'Administration Foyer Wall', nodeId: 4, latitude: -1.04560, longitude: 37.08127, buildingId: 2, floor: 1, description: 'Wall plaque next to Academic Registrar & Cashier' },
    { id: 3, campusId: 1, code: 'QR-003', name: 'Library Entrance Atrium', nodeId: 3, latitude: -1.04520, longitude: 37.08082, buildingId: 3, floor: 1, description: 'Information desk stand at Dr. Ruto Academic Library' },
    { id: 4, campusId: 1, code: 'QR-004', name: 'Block A Computing Foyer', nodeId: 6, latitude: -1.04430, longitude: 37.08147, buildingId: 4, floor: 1, description: 'Ground floor main notice board in Block A' },
    { id: 5, campusId: 1, code: 'QR-005', name: 'Block B Business Lobby', nodeId: 7, latitude: -1.04410, longitude: 37.08237, buildingId: 5, floor: 1, description: 'Notice board near Room 101-105' },
    { id: 6, campusId: 1, code: 'QR-006', name: 'Block C 1st Floor Lobby', nodeId: 9, latitude: -1.04340, longitude: 37.08187, buildingId: 6, floor: 1, description: 'Engineering building central staircase pillar' },
    { id: 7, campusId: 1, code: 'QR-007', name: 'ICT Innovation Lab Door', nodeId: 24, latitude: -1.04455, longitude: 37.08282, buildingId: 7, floor: 1, description: 'Robotics & AI Center main portal' },
    { id: 8, campusId: 1, code: 'QR-008', name: 'MKU Health Clinic Triage', nodeId: 25, latitude: -1.04585, longitude: 37.08272, buildingId: 8, floor: 1, description: 'Pharmacy and triage waiting hall' },
    { id: 9, campusId: 1, code: 'QR-009', name: 'Student Mess & Cafeteria', nodeId: 26, latitude: -1.04525, longitude: 37.08222, buildingId: 9, floor: 1, description: 'Food serving counters & cafeteria entrance' },
    { id: 10, campusId: 1, code: 'QR-010', name: 'Central Fountain Landmark', nodeId: 5, latitude: -1.04480, longitude: 37.08157, floor: 1, description: 'Campus circular garden fountain hub' },
    { id: 11, campusId: 1, code: 'QR-011', name: 'Sports Grounds Pavilion', nodeId: 29, latitude: -1.04270, longitude: 37.08257, buildingId: 11, floor: 1, description: 'Athletics & pitch players bench' },
    { id: 12, campusId: 1, code: 'QR-012', name: 'Hostel H1 Biometric Gate', nodeId: 30, latitude: -1.04610, longitude: 37.08337, buildingId: 12, floor: 1, description: 'Student residences main security turnstile' },
    { id: 13, campusId: 1, code: 'QR-013', name: 'Pedestrian Gate B (Town)', nodeId: 31, latitude: -1.04245, longitude: 37.08022, buildingId: 13, floor: 1, description: 'North-West exit towards Thika Central Bus Station' },
    { id: 14, campusId: 1, code: 'QR-014', name: 'School of Pharmacy Plaza', nodeId: 34, latitude: -1.04475, longitude: 37.08352, buildingId: 14, floor: 1, description: 'Pharmacy Block Entrance Pillar' },
    { id: 15, campusId: 1, code: 'QR-015', name: 'Medical School Entrance', nodeId: 36, latitude: -1.04535, longitude: 37.08322, buildingId: 15, floor: 1, description: 'Anatomy and Medical Complex Atrium' },
    { id: 16, campusId: 1, code: 'QR-016', name: 'Botanical Garden Hub', nodeId: 40, latitude: -1.04445, longitude: 37.08212, buildingId: 18, floor: 1, description: 'Study Gazebo Wi-Fi post' },
  ];

  const courses: Course[] = [
    { id: 1, code: 'BIT 2201', name: 'Structured Programming (C/C++)', department: 'Information Technology', faculty: 'School of Computing & Informatics', credits: 4 },
    { id: 2, code: 'BBIT 3102', name: 'Database Systems & Cloud Storage', department: 'Information Technology', faculty: 'School of Computing & Informatics', credits: 3 },
    { id: 3, code: 'BCS 2104', name: 'Data Structures & Algorithms', department: 'Computer Science', faculty: 'School of Computing & Informatics', credits: 4 },
    { id: 4, code: 'BBM 1205', name: 'Principles of Management & Economics', department: 'Business Administration', faculty: 'School of Business & Economics', credits: 3 },
    { id: 5, code: 'MAT 2101', name: 'Calculus & Linear Algebra', department: 'Mathematics & Statistics', faculty: 'School of Pure & Applied Sciences', credits: 3 },
    { id: 6, code: 'BIT 4103', name: 'Artificial Intelligence & Neural Networks', department: 'Computer Science', faculty: 'School of Computing & Informatics', credits: 4 },
  ];

  const lecturers: Lecturer[] = [
    { id: 1, name: 'Dr. Kennedy Mwangi', email: 'kmwangi@mku.ac.ke', phone: '+254 722 100 201', department: 'Information Technology', officeRoomId: 6 },
    { id: 2, name: 'Prof. Grace Wanjiku', email: 'gwanjiku@mku.ac.ke', phone: '+254 733 405 812', department: 'Computer Science', officeRoomId: 6 },
    { id: 3, name: 'Dr. Patrick Omondi', email: 'pomondi@mku.ac.ke', phone: '+254 711 902 334', department: 'Business & Economics', officeRoomId: 8 },
    { id: 4, name: 'Dr. Jane Ndung\'u', email: 'jndungu@mku.ac.ke', phone: '+254 720 551 890', department: 'Mathematics', officeRoomId: 2 },
  ];

  // Realistic Weekly Timetable for a sample student (Computer Science / IT Year 2)
  const timetableEntries: TimetableEntry[] = [
    // Monday
    {
      id: 1,
      studentId: 1,
      courseCode: 'MAT 2101',
      courseName: 'Calculus & Linear Algebra',
      dayOfWeek: 'Monday',
      startTime: '08:00',
      endTime: '10:00',
      buildingId: 4,
      buildingName: 'Block A (Computing & Informatics)',
      buildingCode: 'BLOCK-A',
      roomId: 5,
      roomName: 'Room 201 (Lecture Hall A)',
      roomCode: 'A-201',
      lecturerName: 'Dr. Jane Ndung\'u',
      colorTag: 'indigo',
      semester: 'Jan-Apr 2026',
    },
    {
      id: 2,
      studentId: 1,
      courseCode: 'BBIT 3102',
      courseName: 'Database Systems & Cloud Storage',
      dayOfWeek: 'Monday',
      startTime: '10:30',
      endTime: '12:30',
      buildingId: 4,
      buildingName: 'Block A (Computing & Informatics)',
      buildingCode: 'BLOCK-A',
      roomId: 4,
      roomName: 'Lab 1 (Networking & Cisco Lab)',
      roomCode: 'A-LAB1',
      lecturerName: 'Prof. Grace Wanjiku',
      colorTag: 'blue',
      semester: 'Jan-Apr 2026',
    },
    // Tuesday
    {
      id: 3,
      studentId: 1,
      courseCode: 'BBM 1205',
      courseName: 'Principles of Management & Economics',
      dayOfWeek: 'Tuesday',
      startTime: '09:00',
      endTime: '11:00',
      buildingId: 5,
      buildingName: 'Block B (Business & Economics)',
      buildingCode: 'BLOCK-B',
      roomId: 7,
      roomName: 'Room 102 (Microeconomics Hall)',
      roomCode: 'B-102',
      lecturerName: 'Dr. Patrick Omondi',
      colorTag: 'amber',
      semester: 'Jan-Apr 2026',
    },
    {
      id: 4,
      studentId: 1,
      courseCode: 'BCS 2104',
      courseName: 'Data Structures & Algorithms',
      dayOfWeek: 'Tuesday',
      startTime: '14:00',
      endTime: '16:30',
      buildingId: 4,
      buildingName: 'Block A (Computing & Informatics)',
      buildingCode: 'BLOCK-A',
      roomId: 4,
      roomName: 'Lab 1 (Networking & Cisco Lab)',
      roomCode: 'A-LAB1',
      lecturerName: 'Prof. Grace Wanjiku',
      colorTag: 'purple',
      semester: 'Jan-Apr 2026',
    },
    // Wednesday (THE FEATURED CLASS: 11:00 Structured Programming in Block C Room 204)
    {
      id: 5,
      studentId: 1,
      courseCode: 'MAT 2101',
      courseName: 'Calculus Tutorial & Problem Solving',
      dayOfWeek: 'Wednesday',
      startTime: '08:00',
      endTime: '10:00',
      buildingId: 4,
      buildingName: 'Block A (Computing & Informatics)',
      buildingCode: 'BLOCK-A',
      roomId: 5,
      roomName: 'Room 201 (Lecture Hall A)',
      roomCode: 'A-201',
      lecturerName: 'Dr. Jane Ndung\'u',
      colorTag: 'indigo',
      semester: 'Jan-Apr 2026',
    },
    {
      id: 6,
      studentId: 1,
      courseCode: 'BBIT 3102',
      courseName: 'Database Systems & SQL Practicals',
      dayOfWeek: 'Wednesday',
      startTime: '10:00',
      endTime: '11:00',
      buildingId: 3,
      buildingName: 'Dr. William S. Ruto Academic Library',
      buildingCode: 'LIB',
      roomId: 9,
      roomName: 'Library E-Resource Digital Hub',
      roomCode: 'LIB-E-RES',
      lecturerName: 'Prof. Grace Wanjiku',
      colorTag: 'blue',
      semester: 'Jan-Apr 2026',
    },
    {
      id: 7,
      studentId: 1,
      courseCode: 'BIT 2201',
      courseName: 'Structured Programming (C/C++ Advanced Lab)',
      dayOfWeek: 'Wednesday',
      startTime: '11:00',
      endTime: '13:00',
      buildingId: 6,
      buildingName: 'Block C (Engineering & Science Complex)',
      buildingCode: 'BLOCK-C',
      roomId: 1,
      roomName: 'Room 204 (Advanced Computing & Software Lab)',
      roomCode: 'C-204',
      lecturerName: 'Dr. Kennedy Mwangi',
      colorTag: 'emerald',
      semester: 'Jan-Apr 2026',
    },
    // Thursday
    {
      id: 8,
      studentId: 1,
      courseCode: 'BIT 4103',
      courseName: 'Artificial Intelligence & Neural Networks',
      dayOfWeek: 'Thursday',
      startTime: '10:00',
      endTime: '12:30',
      buildingId: 7,
      buildingName: 'ICT Innovation & AI Center',
      buildingCode: 'ICT-CTR',
      roomId: 13,
      roomName: 'AI Robotics & Cloud Incubation Lab',
      roomCode: 'ICT-AI-LAB',
      lecturerName: 'Dr. Kennedy Mwangi',
      colorTag: 'rose',
      semester: 'Jan-Apr 2026',
    },
    {
      id: 9,
      studentId: 1,
      courseCode: 'BCS 2104',
      courseName: 'Data Structures Coding Workshop',
      dayOfWeek: 'Thursday',
      startTime: '14:00',
      endTime: '16:00',
      buildingId: 4,
      buildingName: 'Block A (Computing & Informatics)',
      buildingCode: 'BLOCK-A',
      roomId: 4,
      roomName: 'Lab 1 (Networking & Cisco Lab)',
      roomCode: 'A-LAB1',
      lecturerName: 'Prof. Grace Wanjiku',
      colorTag: 'purple',
      semester: 'Jan-Apr 2026',
    },
    // Friday
    {
      id: 10,
      studentId: 1,
      courseCode: 'BBM 1205',
      courseName: 'Business Entrepreneurship & Venture Lab',
      dayOfWeek: 'Friday',
      startTime: '09:00',
      endTime: '11:30',
      buildingId: 5,
      buildingName: 'Block B (Business & Economics)',
      buildingCode: 'BLOCK-B',
      roomId: 8,
      roomName: 'Room 205 (Business Analytics Lab)',
      roomCode: 'B-205',
      lecturerName: 'Dr. Patrick Omondi',
      colorTag: 'amber',
      semester: 'Jan-Apr 2026',
    },
    {
      id: 11,
      studentId: 1,
      courseCode: 'BIT 2201',
      courseName: 'Structured Programming Code Review & Peer Exam',
      dayOfWeek: 'Friday',
      startTime: '14:00',
      endTime: '16:00',
      buildingId: 6,
      buildingName: 'Block C (Engineering & Science Complex)',
      buildingCode: 'BLOCK-C',
      roomId: 1,
      roomName: 'Room 204 (Advanced Computing & Software Lab)',
      roomCode: 'C-204',
      lecturerName: 'Dr. Kennedy Mwangi',
      colorTag: 'emerald',
      semester: 'Jan-Apr 2026',
    },
  ];

  return {
    users: [],
    passwords: {},
    universities: [university],
    campuses: [campus],
    buildings,
    rooms,
    facilities,
    campusNodes,
    campusEdges,
    qrLocations,
    courses,
    lecturers,
    timetableEntries,
  };
}

class DatabaseService {
  private state: DatabaseState;
  private readonly pool: Pool;
  private writeQueue: Promise<void> = Promise.resolve();
  private initialized = false;

  constructor() {
    this.pool = new Pool(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {});
    this.state = getInitialSeedData();
    this.state.timetableEntries = [];
  }

  public async initialize(): Promise<void> {
    if (this.initialized) return;
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL must point to a PostgreSQL database.');
    }
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS campus_state (
        id SMALLINT PRIMARY KEY CHECK (id = 1),
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS campus_users (
        id BIGSERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('STUDENT', 'ADMIN', 'SUPER_ADMIN')),
        password_hash TEXT NOT NULL,
        student_id TEXT,
        program TEXT,
        year_of_study INTEGER,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await this.pool.query(`ALTER TABLE campus_users ADD COLUMN IF NOT EXISTS semester INTEGER`);
    await this.pool.query(`ALTER TABLE campus_users ADD COLUMN IF NOT EXISTS academic_calendar JSONB`);
    const campusState = await this.pool.query<{ data: Omit<DatabaseState, 'users' | 'passwords'> }>(
      'SELECT data FROM campus_state WHERE id = 1'
    );
    if (campusState.rowCount) {
      const seed = getInitialSeedData();
      seed.timetableEntries = [];
      this.state = { ...seed, ...campusState.rows[0].data, users: [], passwords: {} };
    } else {
      this.importWorkbench();
      await this.saveState();
    }

    const users = await this.pool.query<{
      id: string;
      email: string;
      name: string;
      role: User['role'];
      password_hash: string;
      student_id: string | null;
      program: string | null;
      year_of_study: number | null;
      semester: number | null;
      academic_calendar: AcademicCalendar | null;
      created_at: Date;
    }>('SELECT id, email, name, role, password_hash, student_id, program, year_of_study, semester, academic_calendar, created_at FROM campus_users ORDER BY id');
    this.state.users = users.rows.map(row => ({
      id: Number(row.id),
      email: row.email,
      name: row.name,
      role: row.role,
      studentId: row.student_id || undefined,
      program: row.program || undefined,
      yearOfStudy: row.year_of_study || undefined,
      semester: row.semester || undefined,
      academicCalendar: row.academic_calendar || undefined,
      createdAt: row.created_at.toISOString(),
    }));
    this.state.passwords = Object.fromEntries(users.rows.map(row => [row.id, row.password_hash]));

    const adminEmail = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim();
    const adminPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;
    if (adminEmail || adminPassword) {
      if (!adminEmail || !adminPassword || adminPassword.length < 12) {
        throw new Error('Configure both BOOTSTRAP_ADMIN_EMAIL and a BOOTSTRAP_ADMIN_PASSWORD of at least 12 characters.');
      }
      await this.createBootstrapAdmin(
        adminEmail,
        process.env.BOOTSTRAP_ADMIN_NAME?.trim() || 'SmartCampus Administrator',
        adminPassword
      );
    }
    this.initialized = true;
  }

  public saveState(): Promise<void> {
    const { users: _users, passwords: _passwords, ...persistedState } = this.state;
    const snapshot = JSON.stringify(persistedState);
    this.writeQueue = this.writeQueue.catch(() => undefined).then(async () => {
      await this.pool.query(
        `INSERT INTO campus_state (id, data, updated_at)
         VALUES (1, $1::jsonb, NOW())
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
        [snapshot]
      );
    });
    return this.writeQueue;
  }

  public getState(): DatabaseState {
    return this.state;
  }

  public async resetToSeed(): Promise<DatabaseState> {
    const users = this.state.users;
    const passwords = this.state.passwords;
    const seed = getInitialSeedData();
    seed.timetableEntries = [];
    this.state = { ...seed, users, passwords };
    await this.saveState();
    return this.state;
  }

  // Users & Auth Queries
  public findUserByEmail(email: string): User | undefined {
    return this.state.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public findUserById(id: number): User | undefined {
    return this.state.users.find(u => u.id === id);
  }

  public verifyPassword(userId: number, passwordInput: string): boolean {
    const hash = this.state.passwords[String(userId)];
    if (!hash) return false;
    const [salt, storedHash] = hash.split(':');
    if (!salt || !storedHash) return false;
    const actualHash = crypto.scryptSync(passwordInput, salt, 64);
    const expectedHash = Buffer.from(storedHash, 'hex');
    return expectedHash.length === actualHash.length && crypto.timingSafeEqual(actualHash, expectedHash);
  }

  public async updateCalendar(id: number, calendar: AcademicCalendar): Promise<User> {
    await this.pool.query(`UPDATE campus_users SET academic_calendar=$1 WHERE id=$2`, [JSON.stringify(calendar), id]);
    const user = this.findUserById(id)!;
    user.academicCalendar = calendar;
    return user;
  }

  public async updateAcademicProfile(id: number, program: string, yearOfStudy: number, semester: number): Promise<User> {
    await this.pool.query(`UPDATE campus_users SET program=$1, year_of_study=$2, semester=$3 WHERE id=$4`, [program, yearOfStudy, semester, id]);
    const user = this.findUserById(id)!;
    Object.assign(user, { program, yearOfStudy, semester });
    return user;
  }

  public async createUser(user: Omit<User, 'id' | 'createdAt'>, passwordInput: string): Promise<User> {
    const passwordHash = hashPassword(passwordInput);
    const result = await this.pool.query<{ id: string; created_at: Date }>(
      `INSERT INTO campus_users (email, name, role, password_hash, student_id, program, year_of_study)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, created_at`,
      [user.email.trim().toLowerCase(), user.name, user.role, passwordHash, user.studentId || null, user.program || null, user.yearOfStudy || null]
    );
    const newUser: User = {
      ...user,
      email: user.email.trim().toLowerCase(),
      id: Number(result.rows[0].id),
      createdAt: result.rows[0].created_at.toISOString(),
    };
    this.state.users.push(newUser);
    this.state.passwords[String(newUser.id)] = passwordHash;
    return newUser;
  }

  public async createBootstrapAdmin(email: string, name: string, password: string): Promise<void> {
    const existing = this.findUserByEmail(email);
    if (existing) {
      if (existing.role === 'STUDENT') {
        throw new Error('The configured bootstrap admin email already belongs to a student account.');
      }
      return;
    }
    await this.createUser({ email, name, role: 'SUPER_ADMIN' }, password);
  }

  // Buildings & Rooms Queries
  public getBuildings(): Building[] {
    return this.state.buildings;
  }

  public getBuildingById(id: number): Building | undefined {
    return this.state.buildings.find(b => b.id === id);
  }

  public getRooms(buildingId?: number): Room[] {
    if (buildingId) {
      return this.state.rooms.filter(r => r.buildingId === buildingId);
    }
    return this.state.rooms;
  }

  public getRoomById(id: number): Room | undefined {
    return this.state.rooms.find(r => r.id === id);
  }

  // Facilities Queries
  public getFacilities(): Facility[] {
    return this.state.facilities;
  }

  // Nodes & Edges Queries
  public getNodes(): CampusNode[] {
    return this.state.campusNodes;
  }

  public getNodeById(id: number): CampusNode | undefined {
    return this.state.campusNodes.find(n => n.id === id);
  }

  public getEdges(): CampusEdge[] {
    return this.state.campusEdges;
  }

  // QR Queries
  public getQRLocations(): QRLocation[] {
    return this.state.qrLocations.map(qr =>
    {
      const building =
      this.state.buildings.find(
        b => b.id === qr.buildingId
      );
      if (building) {
        return {
          ...qr,
          latitude: building.latitude,
          longitude: building.longitude
        };
      }
      return qr;
    } );
  }

  public getQRByCode(code: string): QRLocation | undefined {
    return this.state.qrLocations().find(q => q.code.toUpperCase() === code.toUpperCase());
  }

  // Timetable Queries
  public getTimetableForStudent(studentId: number): TimetableEntry[] {
    const shared = this.getPublishedForStudent(studentId, 'teaching');
    return (shared.length ? shared : this.state.timetableEntries.filter(t => t.studentId === studentId)).map(e=>{
      const room=this.getRoomById(e.roomId),building=this.getBuildingById(room?.buildingId||e.buildingId);
      return {...e,roomId:room?.id||0,roomName:room?.name||e.roomName,roomCode:room?.code||e.roomCode,buildingId:building?.id||0,buildingName:building?.name||e.buildingName,buildingCode:building?.code||e.buildingCode};
    });
  }
  public getPublishedForStudent(studentId: number, kind: 'teaching' | 'exam'): TimetableEntry[] {
    const u = this.findUserById(studentId);
    if (!u?.program || !u.yearOfStudy || !u.semester) return [];
    return (this.state.publishedSchedules || []).filter(s => s.kind === kind && s.program.trim().toLowerCase() === u.program!.trim().toLowerCase() && s.year === u.yearOfStudy && s.semester === u.semester).flatMap(s => s.entries.map(e => ({...e, studentId})));
  }

  public addTimetableEntry(entry: Omit<TimetableEntry, 'id'>): TimetableEntry {
    const nextId = Math.max(...this.state.timetableEntries.map(t => t.id), 0) + 1;
    const newEntry: TimetableEntry = {
      ...entry,
      id: nextId,
    };
    this.state.timetableEntries.push(newEntry);
    return newEntry;
  }

  public updateTimetableEntry(id: number, updates: Partial<TimetableEntry>): TimetableEntry | null {
    const index = this.state.timetableEntries.findIndex(t => t.id === id);
    if (index === -1) return null;
    this.state.timetableEntries[index] = {
      ...this.state.timetableEntries[index],
      ...updates,
    };
    return this.state.timetableEntries[index];
  }

  public deleteTimetableEntry(id: number): boolean {
    const initialLen = this.state.timetableEntries.length;
    this.state.timetableEntries = this.state.timetableEntries.filter(t => t.id !== id);
    if (this.state.timetableEntries.length !== initialLen) {
      return true;
    }
    return false;
  }

  public setTimetableForStudent(studentId: number, entries: Omit<TimetableEntry, 'id' | 'studentId'>[]): TimetableEntry[] {
    // Remove existing entries for this student
    this.state.timetableEntries = this.state.timetableEntries.filter(t => t.studentId !== studentId);
    let nextId = Math.max(...this.state.timetableEntries.map(t => t.id), 0) + 1;
    const added: TimetableEntry[] = [];
    for (const e of entries) {
      const entry: TimetableEntry = {
        ...e,
        id: nextId++,
        studentId,
      };
      this.state.timetableEntries.push(entry);
      added.push(entry);
    }
    return added;
  }

  public importWorkbench() {
    if(this.state.workbenchImported) return {added:0,updated:0,roomsAdded:0,alreadyImported:true};
    const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const aliases: Record<string,string> = { ADMIN:'ADMIN', LIB:'LIB', SC:'STUD-CTR', HOSTEL:'HOSTEL-OFFICE' };
    const ids = new Map<string, Building>();
    let added = 0, updated = 0, roomsAdded = 0;
    for (const old of legacyBuildings) {
      const existing = this.state.buildings.find(b => normalize(b.code) === normalize(aliases[old.building_code] || old.building_code) || normalize(b.name) === normalize(old.building_name));
      const latitude = Number(old.latitude), longitude = Number(old.longitude);
      const building = this.saveBuilding(existing ? {...existing, latitude, longitude, openingHours:old.opening_time.slice(0,5)+" - "+old.closing_time.slice(0,5), ...(old.building_code === 'ADMIN' && existing.name === "Alumni Plaza & Chancellor's Tower (Administration)" ? {name:'Alumni Plaza (Administration)'} : {})} : {
        campusId:1, name:old.building_name.trim(), code:aliases[old.building_code]||old.building_code, description:old.description, latitude, longitude,
        floors:old.building_code==='CT'?8:old.building_code==='MLT'?3:1, category: ['FIN','HOSTEL','ADMIN'].includes(old.building_code) ? 'administrative' : 'academic', openingHours:old.opening_time.slice(0,5)+' - '+old.closing_time.slice(0,5)
      });
      ids.set(normalize(old.building_name), building);
      if(existing) updated++; else added++;
    }
    for (const old of legacyVenues) {
      const b = ids.get(normalize(old.building_name)); if (!b) continue;
      const floor = /second/i.test(old.floor) ? 2 : /first/i.test(old.floor) ? 1 : 0;
      const existing = this.state.rooms.find(r => r.buildingId === b.id && (normalize(r.name) === normalize(old.venue_name) || normalize(r.code) === normalize(old.venue_name)));
      this.saveRoom({...existing, buildingId:b.id, name:existing?.name || old.venue_name, code:existing?.code || old.venue_name, floor, type:old.venue_type === 'Computer Lab' ? 'lab' : old.venue_type === 'Lecture Hall' ? 'lecture_hall' : old.venue_type === 'Office' ? 'office' : 'facility', capacity:existing?.capacity || 0, notes: 'Workbench floor: '+old.floor, nodeId:undefined});
      if (!existing) roomsAdded++;
    }
    // The supplied teaching screenshot contains these venue codes. Their parent
    // building is inferred from the CT/CC code; floor is intentionally unknown.
    for(const [code,parent] of [['CT 8:1A','CT'],['CT 7:3A','CT'],['CT 8:3A','CT'],['CC 6','CC'],['CC 7','CC']]){
      const b=this.state.buildings.find(b=>b.code===parent);if(!b)continue;
      if(!this.state.rooms.some(r=>r.buildingId===b.id&&[r.name,r.code].some(v=>normalize(v)===normalize(code)))){
        this.saveRoom({name:code,code,buildingId:b.id,floor:-1,capacity:0,type:'lecture_hall',notes:'Teaching timetable venue; parent inferred from code. Confirm building and floor on campus.'});roomsAdded++;
      }
    }
    this.state.workbenchImported=true;
    return {added, updated, roomsAdded};
  }

  // Admin CRUD helper functions
  public saveBuilding(building: Omit<Building, 'id'> & { id?: number }): Building {
    if (building.id) {
      const idx = this.state.buildings.findIndex(b => b.id === building.id);
      if (idx >= 0) {
        this.state.buildings[idx] = { ...this.state.buildings[idx], ...building } as Building;
        for (const r of this.state.rooms.filter(r=>r.buildingId===building.id)) { r.buildingName=building.name; r.buildingCode=building.code; }
        return this.state.buildings[idx];
      }
    }
    const newId = Math.max(...this.state.buildings.map(b => b.id), 0) + 1;
    const newB: Building = { ...building, id: newId };
    this.state.buildings.push(newB);
    return newB;
  }

  public deleteBuilding(id: number): boolean {
    this.state.buildings = this.state.buildings.filter(b => b.id !== id);
    this.state.rooms = this.state.rooms.filter(r => r.buildingId !== id);
    return true;
  }

  public saveRoom(room: Omit<Room, 'id'> & { id?: number }): Room {
    const building = this.getBuildingById(room.buildingId);
    const roomWithBuilding: Room = {
      ...room,
      buildingName: building?.name || room.buildingName || '',
      buildingCode: building?.code || room.buildingCode || '',
      id: room.id || (Math.max(...this.state.rooms.map(r => r.id), 0) + 1),
    };
    const idx = this.state.rooms.findIndex(r => r.id === roomWithBuilding.id);
    if (idx >= 0) {
      this.state.rooms[idx] = roomWithBuilding;
    } else {
      this.state.rooms.push(roomWithBuilding);
    }
    return roomWithBuilding;
  }

  public deleteRoom(id: number): boolean {
    this.state.rooms = this.state.rooms.filter(r => r.id !== id);
    return true;
  }

  public saveNode(node: Omit<CampusNode, 'id'> & { id?: number }): CampusNode {
    const id = node.id || (Math.max(...this.state.campusNodes.map(n => n.id), 0) + 1);
    const fullNode: CampusNode = { ...node, id };
    const idx = this.state.campusNodes.findIndex(n => n.id === id);
    if (idx >= 0) {
      this.state.campusNodes[idx] = fullNode;
    } else {
      this.state.campusNodes.push(fullNode);
    }
    return fullNode;
  }

  public deleteNode(id: number): boolean {
    this.state.campusNodes = this.state.campusNodes.filter(n => n.id !== id);
    this.state.campusEdges = this.state.campusEdges.filter(e => e.fromNodeId !== id && e.toNodeId !== id);
    return true;
  }

  public saveEdge(edge: Omit<CampusEdge, 'id'> & { id?: number }): CampusEdge {
    const id = edge.id || (Math.max(...this.state.campusEdges.map(e => e.id), 0) + 1);
    const fullEdge: CampusEdge = { ...edge, id };
    const idx = this.state.campusEdges.findIndex(e => e.id === id);
    if (idx >= 0) {
      this.state.campusEdges[idx] = fullEdge;
    } else {
      this.state.campusEdges.push(fullEdge);
    }
    return fullEdge;
  }

  public deleteEdge(id: number): boolean {
    this.state.campusEdges = this.state.campusEdges.filter(e => e.id !== id);
    return true;
  }
}

export const db = new DatabaseService();

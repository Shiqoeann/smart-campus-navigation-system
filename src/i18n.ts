export type Language = 'en' | 'sw' | 'fr';

export interface Translations {
  // Navigation & Brands
  brandName: string;
  campusSubtitle: string;
  dashboard: string;
  campusMap: string;
  timetable: string;
  administration: string;
  currentLocation: string;
  qrCalibrate: string;
  searchPlaceholder: string;
  searchTitle: string;
  satellite: string;
  streets: string;
  topography: string;
  
  // Auth
  signIn: string;
  signUp: string;
  login: string;
  register: string;
  createAccount: string;
  welcomeBack: string;
  authSubtitle: string;
  emailAddress: string;
  password: string;
  fullName: string;
  studentId: string;
  degreeProgram: string;
  role: string;
  studentRole: string;
  adminRole: string;
  signOut: string;
  logout: string;
  noAccount: string;
  hasAccount: string;
  demoAccounts: string;
  quickDemoLogin: string;
  loggingIn: string;
  creatingAccount: string;
  authSuccess: string;
  loginRequired: string;
  invalidCredentials: string;
  
  // Dashboard
  overview: string;
  welcome: string;
  nextLecture: string;
  inProgress: string;
  startingIn: string;
  noMoreClassesToday: string;
  freePeriod: string;
  todaySchedule: string;
  viewTimetable: string;
  navigateToClass: string;
  viewOnMap: string;
  quickCampusNav: string;
  facilitiesAndServices: string;
  totalBuildings: string;
  activeNodes: string;
  qrBeacons: string;
  studySpaces: string;
  libraryServices: string;
  healthCentre: string;
  studentHub: string;
  cafeteria: string;
  ictHelpdesk: string;
  liveStatus: string;
  openNow: string;

  // Favorites
  myFavorites: string;
  myFavoritesSubtitle: string;
  addFavorite: string;
  removeFavorite: string;
  noFavoritesYet: string;
  addCustomFavorite: string;
  favoriteSaved: string;

  // Campus Tour & 3D Interactive Exploration
  campusTour: string;
  campusTourSubtitle: string;
  exploreMode: string;
  clickAnywhereToExplore: string;
  locationDiscovered: string;
  autoTour: string;
  nextLandmark: string;
  previousLandmark: string;
  listenAudio: string;
  stopAudio: string;
  discoveredCount: string;
  tourGuideBadge: string;
  explore3DHint: string;

  // Live GPS & Location
  liveGps: string;
  mkuSimulation: string;
  gpsCalibrated: string;
  useMyDeviceGps: string;
  useMkuCoordinates: string;
  accuracy: string;
  distanceAway: string;
  
  // Map & Navigation
  campusNavigation: string;
  routePlanner: string;
  from: string;
  to: string;
  startNavigation: string;
  clearRoute: string;
  distance: string;
  walkingTime: string;
  accessibleRoute: string;
  stepByStepDirections: string;
  startHudMode: string;
  recenterMap: string;
  buildingDirectory: string;
  roomsInBuilding: string;
  floor: string;
  floors: string;
  capacity: string;
  seats: string;
  projector: string;
  computers: string;
  activeNavigation: string;
  destination: string;
  step: string;
  nextStep: string;
  previousStep: string;
  youHaveArrived: string;
  allBuildings: string;
  academics: string;
  library: string;
  medical: string;

  // Timetable
  weeklyTimetable: string;
  addClass: string;
  uploadTimetable: string;
  autoExtractAI: string;
  day: string;
  time: string;
  course: string;
  room: string;
  building: string;
  lecturer: string;
  mon: string;
  tue: string;
  wed: string;
  thu: string;
  fri: string;
  sat: string;
  sun: string;
  noClassesScheduled: string;

  // AI Assistant
  aiAssistant: string;
  aiAssistantSubtitle: string;
  askAi: string;
  askAiPlaceholder: string;
  suggestedQuestions: string;
  send: string;
  clearChat: string;
  askAboutLocation: string;

  // QR Scanner
  scanQr: string;
  scanQrTitle: string;
  scanQrSubtitle: string;
  scanQrInstruction: string;
  pointCamera: string;
  simulateQuickScan: string;
  simulateQr: string;
  calibrate: string;
  locationFixed: string;
  navigateToNextClass: string;

  // Admin
  adminPanel: string;
  adminPortal: string;
  adminOverview: string;
  buildings: string;
  rooms: string;
  routingGraphTopology: string;
  manageBuildings: string;
  manageRooms: string;
  manageNodes: string;
  manageQRCodes: string;
  addBuilding: string;
  addRoom: string;
  buildingName: string;
  buildingCode: string;
  category: string;
  delete: string;
  save: string;
  resetDatabase: string;

  // General
  language: string;
  english: string;
  swahili: string;
  french: string;
  minutes: string;
  meters: string;
  close: string;
  cancel: string;
  confirm: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    brandName: 'SmartCampus MKU',
    campusSubtitle: 'Mount Kenya University • Main Campus Thika',
    dashboard: 'Dashboard',
    campusMap: 'Campus Map',
    timetable: 'Timetable',
    administration: 'Administration',
    currentLocation: 'Current Position',
    qrCalibrate: 'Calibrate with QR',
    searchPlaceholder: 'Search buildings, rooms, courses, ATMs...',
    searchTitle: 'Global Campus Search',
    satellite: 'Satellite',
    streets: 'Streets',
    topography: 'Topography',

    signIn: 'Sign In',
    signUp: 'Sign Up',
    login: 'Login',
    register: 'Create Account',
    createAccount: 'Create New Account',
    welcomeBack: 'Welcome Back',
    authSubtitle: 'Access personalized campus navigation, your lecture timetable, and smart AI assistance.',
    emailAddress: 'Email Address',
    password: 'Password',
    fullName: 'Full Name',
    studentId: 'Student Registration No.',
    degreeProgram: 'Degree Program / Faculty',
    role: 'Account Role',
    studentRole: 'Student',
    adminRole: 'Staff / Administrator',
    signOut: 'Sign Out',
    logout: 'Logout',
    noAccount: "Don't have an account?",
    hasAccount: 'Already have an account?',
    demoAccounts: 'Quick Demo Access',
    quickDemoLogin: 'Instant Demo Login',
    loggingIn: 'Signing in...',
    creatingAccount: 'Registering account...',
    authSuccess: 'Authenticated successfully',
    loginRequired: 'Please login to access this feature',
    invalidCredentials: 'Invalid email or password',

    overview: 'Campus Overview',
    welcome: 'Welcome',
    nextLecture: 'Next Scheduled Lecture',
    inProgress: 'Class in progress now',
    startingIn: 'Starts in',
    noMoreClassesToday: 'No more classes scheduled for today',
    freePeriod: 'Free Study Period',
    todaySchedule: "Today's Schedule",
    viewTimetable: 'View Full Timetable',
    navigateToClass: 'Navigate to Lecture Room',
    viewOnMap: 'View on Map',
    quickCampusNav: 'Quick Navigation Points',
    facilitiesAndServices: 'Key Facilities & Services',
    totalBuildings: 'Campus Buildings',
    activeNodes: 'Navigation Nodes',
    qrBeacons: 'QR Calibration Posts',
    studySpaces: 'Quiet Study Spaces',
    libraryServices: 'Academic Library',
    healthCentre: 'University Clinic',
    studentHub: 'Student Centre & Mess',
    cafeteria: 'Cafeteria & Catering',
    ictHelpdesk: 'ICT Innovation Hub',
    liveStatus: 'Active',
    openNow: 'Open Now',

    // Favorites
    myFavorites: 'My Favorite Positions',
    myFavoritesSubtitle: 'Quick one-tap navigation to your saved study labs, lecture halls, and facilities.',
    addFavorite: 'Add to Favorites',
    removeFavorite: 'Remove',
    noFavoritesYet: 'No favorite positions saved yet. Tap "Add Favorite" to bookmark any campus hall or lab!',
    addCustomFavorite: 'Add Favorite Place',
    favoriteSaved: 'Position added to favorites',

    // Campus Tour & 3D Interactive Exploration
    campusTour: 'Interactive Campus Tour',
    campusTourSubtitle: 'Explore Mount Kenya University in 3D game style with audio commentary & facts.',
    exploreMode: '3D Campus Tour Mode',
    clickAnywhereToExplore: 'Click anywhere on the campus map or tap a landmark to explore in 3D!',
    locationDiscovered: 'Location Discovered!',
    autoTour: 'Auto Guided Tour',
    nextLandmark: 'Next Stop',
    previousLandmark: 'Previous Stop',
    listenAudio: 'Voice Guide',
    stopAudio: 'Stop Voice',
    discoveredCount: 'Exploration Progress',
    tourGuideBadge: 'MKU Explorer Tour',
    explore3DHint: 'Tap any building to unveil its labs, faculties, and secrets',

    // Live GPS & Location
    liveGps: 'Live Device GPS',
    mkuSimulation: 'MKU Campus GPS Mode',
    gpsCalibrated: 'GPS Position Locked',
    useMyDeviceGps: 'Use Live GPS',
    useMkuCoordinates: 'Center MKU Thika',
    accuracy: 'Accuracy',
    distanceAway: 'away',

    campusNavigation: 'Campus Route Finder',
    routePlanner: 'Directions & Route Planner',
    from: 'Starting Point',
    to: 'Destination',
    startNavigation: 'Calculate Shortest Route',
    clearRoute: 'Clear Route',
    distance: 'Distance',
    walkingTime: 'Est. Walk Time',
    accessibleRoute: 'Wheelchair Accessible',
    stepByStepDirections: 'Turn-by-Turn Guidance',
    startHudMode: 'Launch Walking HUD',
    recenterMap: 'Center Campus',
    buildingDirectory: 'Building Directory',
    roomsInBuilding: 'Rooms & Facilities',
    floor: 'Floor',
    floors: 'Floors',
    capacity: 'Capacity',
    seats: 'seats',
    projector: 'Projector',
    computers: 'Computer Lab',
    activeNavigation: 'Active Route in Progress',
    destination: 'Destination',
    step: 'Step',
    nextStep: 'Next Step',
    previousStep: 'Previous Step',
    youHaveArrived: 'You Have Arrived!',
    allBuildings: 'All Buildings',
    academics: 'Academics',
    library: 'Library',
    medical: 'Health & Medical',

    weeklyTimetable: 'Weekly Academic Timetable',
    addClass: 'Add Class Session',
    uploadTimetable: 'Upload PDF / Image Timetable',
    autoExtractAI: 'AI Schedule Scanner',
    day: 'Day',
    time: 'Time',
    course: 'Course / Unit',
    room: 'Room',
    building: 'Building',
    lecturer: 'Lecturer',
    mon: 'Monday',
    tue: 'Tuesday',
    wed: 'Wednesday',
    thu: 'Thursday',
    fri: 'Friday',
    sat: 'Saturday',
    sun: 'Sunday',
    noClassesScheduled: 'No classes scheduled for this day',

    aiAssistant: 'MKU Campus AI Assistant',
    aiAssistantSubtitle: 'Ask questions regarding lecture halls, departments, services, or get navigation guidance.',
    askAi: 'Ask Campus AI',
    askAiPlaceholder: 'e.g. Where is Room 204 or the ICT Innovation Lab?',
    suggestedQuestions: 'Suggested Inquiries',
    send: 'Send',
    clearChat: 'Clear History',
    askAboutLocation: 'Ask AI about this location',

    scanQr: 'Scan QR Beacon',
    scanQrTitle: 'Campus QR Scanner',
    scanQrSubtitle: 'Scan any blue QR beacon plaque located across MKU campus to accurately set your location.',
    scanQrInstruction: 'Point your camera at any campus QR beacon plaque or select a simulated beacon.',
    pointCamera: 'Point camera at campus QR plaque',
    simulateQuickScan: 'Or select a known location below to simulate scan',
    simulateQr: 'Simulate QR Scan',
    calibrate: 'Calibrate Location',
    locationFixed: 'Position calibrated successfully',
    navigateToNextClass: 'Navigate to Next Class',

    adminPanel: 'Campus Infrastructure Administration',
    adminPortal: 'Admin Portal',
    adminOverview: 'Campus Map & Room Management',
    buildings: 'Buildings',
    rooms: 'Rooms & Labs',
    routingGraphTopology: 'Graph Topology',
    manageBuildings: 'Buildings',
    manageRooms: 'Rooms & Labs',
    manageNodes: 'Graph Nodes',
    manageQRCodes: 'QR Locations',
    addBuilding: 'Add New Building',
    addRoom: 'Add New Room',
    buildingName: 'Building Name',
    buildingCode: 'Building Code',
    category: 'Category',
    delete: 'Delete',
    save: 'Save Changes',
    resetDatabase: 'Reset to Factory MKU Data',

    language: 'Language',
    english: 'English',
    swahili: 'Kiswahili (Kenya)',
    french: 'Français',
    minutes: 'min',
    meters: 'm',
    close: 'Close',
    cancel: 'Cancel',
    confirm: 'Confirm',
  },
  sw: {
    brandName: 'SmartCampus MKU',
    campusSubtitle: 'Chuo Kikuu cha Mount Kenya • Chuo Kikuu cha Thika',
    dashboard: 'Dashibodi',
    campusMap: 'Ramani ya Chuo',
    timetable: 'Ratiba ya Masomo',
    administration: 'Usimamizi',
    currentLocation: 'Mahali Ulipo Sasa',
    qrCalibrate: 'Sawazisha kwa QR',
    searchPlaceholder: 'Tafuta majengo, vyumba, masomo, ATM...',
    searchTitle: 'Utafutaji wa Chuo',
    satellite: 'Satelaiti',
    streets: 'Mitaa',
    topography: 'Mandhari',

    signIn: 'Ingia',
    signUp: 'Jisajili',
    login: 'Ingia Akaunti',
    register: 'Fungua Akaunti',
    createAccount: 'Fungua Akaunti Mpya',
    welcomeBack: 'Karibu Tena',
    authSubtitle: 'Fikia mfumo wa maelekezo ya chuo, ratiba yako ya masomo, na msaidizi mahiri wa AI.',
    emailAddress: 'Barua Pepe',
    password: 'Nenosiri',
    fullName: 'Jina Kamili',
    studentId: 'Nambari ya Usajili ya Mwanafunzi',
    degreeProgram: 'Programu ya Masomo / Kitivo',
    role: 'Wajibu wa Akaunti',
    studentRole: 'Mwanafunzi',
    adminRole: 'Msimamizi wa Chuo',
    signOut: 'Toka',
    logout: 'Toka Akaunti',
    noAccount: 'Huna akaunti bado?',
    hasAccount: 'Je, tayari una akaunti?',
    demoAccounts: 'Akaunti za Jaribio la Haraka',
    quickDemoLogin: 'Ingia Haraka ya Jaribio',
    loggingIn: 'Inaingia...',
    creatingAccount: 'Inasajili akaunti...',
    authSuccess: 'Umefanikiwa kuingia',
    loginRequired: 'Tafadhali ingia ili kutumia huduma hii',
    invalidCredentials: 'Barua pepe au nenosiri si sahihi',

    overview: 'Muhtasari wa Chuo',
    welcome: 'Karibu',
    nextLecture: 'Kipindi Kinachofuata',
    inProgress: 'Kipindi kinaendelea sasa',
    startingIn: 'Kinaanza baada ya',
    noMoreClassesToday: 'Hakuna vipindi vingine vilivyopangwa leo',
    freePeriod: 'Muda wa Mapumziko / Kujisomea',
    todaySchedule: 'Ratiba ya Masomo ya Leo',
    viewTimetable: 'Tazama Ratiba Kamili',
    navigateToClass: 'Nenda Kwenye Chumba cha Somo',
    viewOnMap: 'Tazama Kwenye Ramani',
    quickCampusNav: 'Maeneo Maarufu ya Haraka',
    facilitiesAndServices: 'Huduma Muhimu za Chuo',
    totalBuildings: 'Majengo ya Chuo',
    activeNodes: 'Njia za Ramani',
    qrBeacons: 'Vituo vya QR',
    studySpaces: 'Maeneo ya Kujisomea',
    libraryServices: 'Maktaba ya Chuo',
    healthCentre: 'Zahanati / Kituo cha Afya',
    studentHub: 'Kituo cha Wanafunzi & Mkahawa',
    cafeteria: 'Mkahawa wa Wanafunzi',
    ictHelpdesk: 'Kituo cha TEHAMA na Teknolojia',
    liveStatus: 'Inafanya Kazi',
    openNow: 'Imefunguliwa Sasa',

    // Favorites
    myFavorites: 'Maeneo Ninayopenda (Vipendwa)',
    myFavoritesSubtitle: 'Fikia kwa mguso mmoja njia za kwenda maabara, kumbi za mihadhara na huduma zako.',
    addFavorite: 'Weka Vipendwa',
    removeFavorite: 'Ondoa',
    noFavoritesYet: 'Bado hujaweka maeneo ya vipendwa. Bonyeza "Weka Vipendwa" kuongeza eneo!',
    addCustomFavorite: 'Ongeza Eneo la Vipendwa',
    favoriteSaved: 'Eneo limehifadhiwa kwenye vipendwa',

    // Campus Tour & 3D Interactive Exploration
    campusTour: 'Ziara ya Chuo Kikuu 3D',
    campusTourSubtitle: 'Gundua majengo ya MKU kwa njia ya 3D kama mchezo na maelezo ya sauti.',
    exploreMode: 'Hali ya Ziara ya 3D',
    clickAnywhereToExplore: 'Bonyeza popote kwenye ramani ili kuvumbua jengo au eneo katika 3D!',
    locationDiscovered: 'Umevumbua Eneo Jipya!',
    autoTour: 'Ziara ya Moja kwa Moja',
    nextLandmark: 'Eneo Linalofuata',
    previousLandmark: 'Eneo Liliopita',
    listenAudio: 'Sikiliza Sauti',
    stopAudio: 'Simamisha Sauti',
    discoveredCount: 'Maendeleo ya Uvumbuzi',
    tourGuideBadge: 'Mvumbuzi wa MKU',
    explore3DHint: 'Gusa jengo lolote kufahamu maabara, vitivo na siri zake',

    // Live GPS & Location
    liveGps: 'GPS Halisi ya Kifaa',
    mkuSimulation: 'GPS ya Chuo cha MKU',
    gpsCalibrated: 'GPS Imerekebishwa',
    useMyDeviceGps: 'Tumia GPS Halisi',
    useMkuCoordinates: 'Weka Kwenye Chuo MKU',
    accuracy: 'Usahihi',
    distanceAway: 'kutoka hapa',

    campusNavigation: 'Uelekezaji wa Njia Chuo',
    routePlanner: 'Mpangaji wa Njia Fupi',
    from: 'Unapotoka',
    to: 'Unapokwenda',
    startNavigation: 'Tafuta Njia Fupi Zaidi',
    clearRoute: 'Futa Njia',
    distance: 'Umbali',
    walkingTime: 'Muda wa Kutembea',
    accessibleRoute: 'Njia ya Walemavu / Rampu',
    stepByStepDirections: 'Maelekezo Hatua kwa Hatua',
    startHudMode: 'Fungua Uelekezaji wa HUD',
    recenterMap: 'Weka Ramani Katikati',
    buildingDirectory: 'Orodha ya Majengo',
    roomsInBuilding: 'Vyumba na Maabara',
    floor: 'Ghorofa',
    floors: 'Ghorofa',
    capacity: 'Uwezo',
    seats: 'viti',
    projector: 'Projekta',
    computers: 'Maabara ya Kompyuta',
    activeNavigation: 'Safari Inaendelea',
    destination: 'Mwisho wa Safari',
    step: 'Hatua',
    nextStep: 'Hatua Inayofuata',
    previousStep: 'Hatua Iliyopita',
    youHaveArrived: 'Umewasili Eneo Lako!',
    allBuildings: 'Majengo Yote',
    academics: 'Masomo & Vitivo',
    library: 'Maktaba',
    medical: 'Kituo cha Afya',

    weeklyTimetable: 'Ratiba ya Wiki ya Masomo',
    addClass: 'Ongeza Somo Jipya',
    uploadTimetable: 'Pakia Ratiba (PDF au Picha)',
    autoExtractAI: 'Uchanganuzi wa AI wa Ratiba',
    day: 'Siku',
    time: 'Saa',
    course: 'Somo / Kitengo',
    room: 'Chumba',
    building: 'Jengo',
    lecturer: 'Mhadhiri',
    mon: 'Jumatatu',
    tue: 'Jumanne',
    wed: 'Jumatano',
    thu: 'Alhamisi',
    fri: 'Ijumaa',
    sat: 'Jumamosi',
    sun: 'Jumapili',
    noClassesScheduled: 'Hakuna masomo yaliyopangwa siku hii',

    aiAssistant: 'Msaidizi wa AI wa SmartCampus MKU',
    aiAssistantSubtitle: 'Uliza kuhusu vyumba vya mihadhara, ofisi, huduma za chuo, au pata maelekezo ya njia.',
    askAi: 'Uliza AI ya Chuo',
    askAiPlaceholder: 'mfano: Chumba cha 204 kiko wapi au Maabara ya ICT?',
    suggestedQuestions: 'Maswali Yanayopendekezwa',
    send: 'Tuma',
    clearChat: 'Futa Historia',
    askAboutLocation: 'Uliza AI kuhusu eneo hili',

    scanQr: 'Changanua QR',
    scanQrTitle: 'Kichanganuzi cha QR cha Chuo',
    scanQrSubtitle: 'Changanua bango la QR lililopo kwenye jengo au nguzo ndani ya chuo ili kurekebisha mahali ulipo.',
    scanQrInstruction: 'Elekeza kamera kwenye bango la QR au chagua eneo la jaribio.',
    pointCamera: 'Elekeza kamera kwenye bango la QR',
    simulateQuickScan: 'Au chagua eneo hapa chini kufanya jaribio la haraka',
    simulateQr: 'Jaribu Kuchanganua QR',
    calibrate: 'Sawazisha Mahali Ulipo',
    locationFixed: 'Mahali ulipo pamerekebishwa kikamilifu',
    navigateToNextClass: 'Nenda Kwenye Somo Linalofuata',

    adminPanel: 'Usimamizi wa Miundombinu ya Chuo',
    adminPortal: 'Lango la Usimamizi',
    adminOverview: 'Usimamizi wa Ramani na Vyumba',
    buildings: 'Majengo',
    rooms: 'Vyumba & Maabara',
    routingGraphTopology: 'Mpangilio wa Ramani',
    manageBuildings: 'Majengo',
    manageRooms: 'Vyumba & Maabara',
    manageNodes: 'Ncha za Ramani',
    manageQRCodes: 'Maeneo ya QR',
    addBuilding: 'Ongeza Jengo Jipya',
    addRoom: 'Ongeza Chumba Kipya',
    buildingName: 'Jina la Jengo',
    buildingCode: 'Nambari ya Jengo',
    category: 'Aina ya Jengo',
    delete: 'Futa',
    save: 'Hifadhi Mabadiliko',
    resetDatabase: 'Rejesha Data Asilia za MKU',

    language: 'Lugha',
    english: 'English',
    swahili: 'Kiswahili (Kenya)',
    french: 'Français',
    minutes: 'dak',
    meters: 'm',
    close: 'Funga',
    cancel: 'Ghairi',
    confirm: 'Thibitisha',
  },
  fr: {
    brandName: 'SmartCampus MKU',
    campusSubtitle: 'Mount Kenya University • Campus Principal Thika',
    dashboard: 'Tableau de Bord',
    campusMap: 'Carte du Campus',
    timetable: 'Emploi du Temps',
    administration: 'Administration',
    currentLocation: 'Position Actuelle',
    qrCalibrate: 'Calibrer via QR',
    searchPlaceholder: 'Rechercher bâtiments, salles, labos, amphis...',
    searchTitle: 'Recherche Globale du Campus',
    satellite: 'Satellite',
    streets: 'Rues & 2D',
    topography: 'Topographie',

    signIn: 'Connexion',
    signUp: 'Inscription',
    login: 'Se Connecter',
    register: 'Créer un Compte',
    createAccount: 'Créer un Nouveau Compte',
    welcomeBack: 'Bon retour parmi nous',
    authSubtitle: 'Accédez à la navigation sur mesure du campus, à votre emploi du temps et à l’assistant IA.',
    emailAddress: 'Adresse Email',
    password: 'Mot de passe',
    fullName: 'Nom Complet',
    studentId: 'Numéro d’Étudiant',
    degreeProgram: 'Filière / Programme d’Étude',
    role: 'Rôle du Compte',
    studentRole: 'Étudiant',
    adminRole: 'Administrateur / Personnel',
    signOut: 'Déconnexion',
    logout: 'Se Déconnecter',
    noAccount: 'Pas encore de compte ?',
    hasAccount: 'Vous avez déjà un compte ?',
    demoAccounts: 'Accès Démo Rapide',
    quickDemoLogin: 'Connexion Démo Instantanée',
    loggingIn: 'Connexion en cours...',
    creatingAccount: 'Création du compte...',
    authSuccess: 'Authentification réussie',
    loginRequired: 'Veuillez vous connecter pour accéder à cette fonctionnalité',
    invalidCredentials: 'Email ou mot de passe invalide',

    overview: 'Aperçu du Campus',
    welcome: 'Bienvenue',
    nextLecture: 'Prochain Cours Programmé',
    inProgress: 'Cours en cours actuellement',
    startingIn: 'Débute dans',
    noMoreClassesToday: 'Aucun autre cours programmé aujourd’hui',
    freePeriod: 'Période d’Étude Libre',
    todaySchedule: 'Programme d’Aujourd’hui',
    viewTimetable: 'Voir l’Emploi du Temps Complet',
    navigateToClass: 'Naviguer vers la Salle',
    viewOnMap: 'Voir sur la Carte',
    quickCampusNav: 'Accès Rapides Campus',
    facilitiesAndServices: 'Services & Infrastructures Clés',
    totalBuildings: 'Bâtiments du Campus',
    activeNodes: 'Noeuds de Navigation',
    qrBeacons: 'Balises QR de Calibrage',
    studySpaces: 'Espaces d’Étude Silencieux',
    libraryServices: 'Bibliothèque Universitaire',
    healthCentre: 'Centre Médical & Clinique',
    studentHub: 'Centre Étudiant & Cafétéria',
    cafeteria: 'Cafétéria & Restauration',
    ictHelpdesk: 'Pôle Innovation & IA',
    liveStatus: 'Actif',
    openNow: 'Ouvert Maintenant',

    // Favorites
    myFavorites: 'Mes Positions Favorites',
    myFavoritesSubtitle: 'Accédez en un clic à vos labos, amphis et lieux favoris avec calcul d’itinéraire direct.',
    addFavorite: 'Ajouter aux Favoris',
    removeFavorite: 'Supprimer',
    noFavoritesYet: 'Aucune position favorite pour l’instant. Cliquez sur "Ajouter un Favori" pour sauvegarder une salle ou un bâtiment !',
    addCustomFavorite: 'Ajouter un Lieu Favori',
    favoriteSaved: 'Lieu ajouté à vos favoris avec succès',

    // Campus Tour & 3D Interactive Exploration
    campusTour: 'Campus Tour Interactif',
    campusTourSubtitle: 'Explorez Mount Kenya University en mode jeu 3D immersif avec guide vocal et anecdotes.',
    exploreMode: 'Mode Campus Tour 3D',
    clickAnywhereToExplore: 'Clique n’importe où sur la carte ou touche un bâtiment pour explorer en 3D !',
    locationDiscovered: 'Lieu Découvert !',
    autoTour: 'Visite Guidée Automatique',
    nextLandmark: 'Étape Suivante',
    previousLandmark: 'Étape Précédente',
    listenAudio: 'Guide Vocal',
    stopAudio: 'Arrêter la Voix',
    discoveredCount: 'Progression de la Découverte',
    tourGuideBadge: 'Explorateur MKU',
    explore3DHint: 'Touche un bâtiment pour révéler ses labos, facultés et secrets',

    // Live GPS & Location
    liveGps: 'GPS Réel de l’Appareil',
    mkuSimulation: 'Mode GPS Campus MKU',
    gpsCalibrated: 'Position GPS Verrouillée',
    useMyDeviceGps: 'Utiliser mon vrai GPS',
    useMkuCoordinates: 'Centrer sur MKU Thika',
    accuracy: 'Précision',
    distanceAway: 'd’ici',

    campusNavigation: 'Recherche d’Itinéraire',
    routePlanner: 'Planificateur d’Itinéraire',
    from: 'Point de Départ',
    to: 'Destination',
    startNavigation: 'Calculer le Trajet le Plus Court',
    clearRoute: 'Effacer l’Itinéraire',
    distance: 'Distance',
    walkingTime: 'Temps de Marche Estimé',
    accessibleRoute: 'Itinéraire Accessible PMR / Rampes',
    stepByStepDirections: 'Instructions Pas à Pas',
    startHudMode: 'Lancer le Guidage HUD',
    recenterMap: 'Recentrer le Campus',
    buildingDirectory: 'Annuaire des Bâtiments',
    roomsInBuilding: 'Salles & Installations',
    floor: 'Étage',
    floors: 'Étages',
    capacity: 'Capacité',
    seats: 'places',
    projector: 'Vidéoprojecteur',
    computers: 'Salle Informatique',
    activeNavigation: 'Guidage en Cours',
    destination: 'Destination Finale',
    step: 'Étape',
    nextStep: 'Étape Suivante',
    previousStep: 'Étape Précédente',
    youHaveArrived: 'Vous Êtes Arrivé !',
    allBuildings: 'Tous les Bâtiments',
    academics: 'Facultés & Cours',
    library: 'Bibliothèque',
    medical: 'Santé & Médical',

    weeklyTimetable: 'Emploi du Temps Hebdomadaire',
    addClass: 'Ajouter une Séance de Cours',
    uploadTimetable: 'Importer Emploi du Temps (PDF/Image)',
    autoExtractAI: 'Extraction Automatique par IA',
    day: 'Jour',
    time: 'Heure',
    course: 'Matière / UE',
    room: 'Salle',
    building: 'Bâtiment',
    lecturer: 'Enseignant',
    mon: 'Lundi',
    tue: 'Mardi',
    wed: 'Mercredi',
    thu: 'Jeudi',
    fri: 'Vendredi',
    sat: 'Samedi',
    sun: 'Dimanche',
    noClassesScheduled: 'Aucun cours programmé ce jour-ci',

    aiAssistant: 'Assistant IA SmartCampus MKU',
    aiAssistantSubtitle: 'Posez des questions sur les amphis, départements, services ou demandez un itinéraire.',
    askAi: 'Demander à l’IA du Campus',
    askAiPlaceholder: 'ex: Où se trouve la Salle 204 ou le Labo d’Innovation ICT ?',
    suggestedQuestions: 'Questions Fréquentes',
    send: 'Envoyer',
    clearChat: 'Effacer la Discussion',
    askAboutLocation: 'Interroger l’IA sur ce lieu',

    scanQr: 'Scanner Balise QR',
    scanQrTitle: 'Scanner QR du Campus',
    scanQrSubtitle: 'Scannez n’importe quelle plaque QR bleue sur le campus MKU pour calibrer votre position exacte.',
    scanQrInstruction: 'Pointez votre caméra vers la plaque QR ou choisissez un point simulé.',
    pointCamera: 'Pointez la caméra sur la balise QR',
    simulateQuickScan: 'Ou choisissez un lieu ci-dessous pour simuler un scan',
    simulateQr: 'Simuler un Scan QR',
    calibrate: 'Calibrer ma Position',
    locationFixed: 'Position calibrée avec succès',
    navigateToNextClass: 'Naviguer vers le Prochain Cours',

    adminPanel: 'Administration des Infrastructures',
    adminPortal: 'Portail Administrateur',
    adminOverview: 'Gestion de la Carte et des Salles',
    buildings: 'Bâtiments',
    rooms: 'Salles & Laboratoires',
    routingGraphTopology: 'Topologie du Réseau',
    manageBuildings: 'Bâtiments',
    manageRooms: 'Salles & Labos',
    manageNodes: 'Noeuds de Guidage',
    manageQRCodes: 'Balises QR',
    addBuilding: 'Ajouter un Bâtiment',
    addRoom: 'Ajouter une Salle',
    buildingName: 'Nom du Bâtiment',
    buildingCode: 'Code du Bâtiment',
    category: 'Catégorie',
    delete: 'Supprimer',
    save: 'Enregistrer les Modifications',
    resetDatabase: 'Réinitialiser aux Données d’Usine MKU',

    language: 'Langue',
    english: 'English',
    swahili: 'Kiswahili (Kenya)',
    french: 'Français',
    minutes: 'min',
    meters: 'm',
    close: 'Fermer',
    cancel: 'Annuler',
    confirm: 'Confirmer',
  },
};


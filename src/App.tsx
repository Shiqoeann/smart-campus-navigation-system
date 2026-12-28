import {SharedSchedules} from './components/SharedSchedules';
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { MobileNavigation } from './components/MobileNavigation';
import { StudentDashboard } from './components/StudentDashboard';
import { CampusMap } from './components/CampusMap';
import { TimetableSchedule } from './components/TimetableSchedule';
import { AdminPanel } from './components/AdminPanel';
import { TimetableUploadModal } from './components/TimetableUploadModal';
import { NavigationHUD } from './components/NavigationHUD';
import { QRScannerModal } from './components/QRScannerModal';
import { AIChatDrawer } from './components/AIChatDrawer';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { AuthModal } from './components/AuthModal';

import {
  Building,
  Room,
  Facility,
  CampusNode,
  CampusEdge,
  QRLocation,
  User,
  NextClassResponse,
  TimetableEntry,
  NavigationRoute,
  FavoritePlace,
} from './types';
import { Language, translations } from './i18n';

const MKU_MAIN_GATE = { lat: -1.04655, lng: 37.08059 };
const MKU_SCHOOL_COORDS = { lat: -1.046604, lng: 37.085263 };
const ICT_INNOVATION_CENTER = { lat: -1.04455, lng: 37.08282 };
const MKU_BLOCK_C = { lat: -1.0435, lng: 37.08192 };

const DEFAULT_FAVORITES: FavoritePlace[] = [
  {
    id: 'fav-1',
    name: 'Dr. William S. Ruto Academic Library',
    code: 'LIB',
    category: 'library',
    buildingName: 'Dr. William S. Ruto Academic Library',
    floor: 2,
    latitude: -1.04505,
    longitude: 37.08092,
    nodeId: 3,
    description: 'Quiet study carrels & E-resource research lab on Floor 2',
    addedAt: new Date().toISOString(),
  },
  {
    id: 'fav-2',
    name: 'Block C — Room 204 (Advanced Computing Lab)',
    code: 'ROOM-204',
    category: 'academic',
    buildingName: 'Block C (Engineering & Science Complex)',
    roomCode: '204',
    floor: 2,
    latitude: -1.04335,
    longitude: 37.08192,
    nodeId: 21,
    description: 'High-speed software development & AI lab',
    addedAt: new Date().toISOString(),
  },
  {
    id: 'fav-3',
    name: 'ICT Innovation & AI Centre (M-Lab)',
    code: 'ICT-CTR',
    category: 'services',
    buildingName: 'ICT Innovation Centre',
    floor: 1,
    latitude: -1.04455,
    longitude: 37.08282,
    nodeId: 24,
    description: 'GPU cluster, VR sandbox & tech startup incubator',
    addedAt: new Date().toISOString(),
  },
];

export function App() {
  // Navigation & View State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'map' | 'timetable' | 'admin'>('dashboard');
  
  // Language State (French / English / Swahili)
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('mku_lang') as Language;
    return (saved === 'fr' || saved === 'sw' || saved === 'en') ? saved : 'en';
  });

  const handleToggleLang = () => {
    setLang(prev => {
      let next: Language = 'en';
      if (prev === 'en') next = 'fr';
      else if (prev === 'fr') next = 'sw';
      else next = 'en';
      localStorage.setItem('mku_lang', next);
      return next;
    });
  };

  // Favorites State
  const [favorites, setFavorites] = useState<FavoritePlace[]>(() => {
    try {
      const saved = localStorage.getItem('mku_favorites');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_FAVORITES;
  });

  const handleAddFavorite = (newFav: Omit<FavoritePlace, 'id' | 'addedAt'>) => {
    const favItem: FavoritePlace = {
      ...newFav,
      id: `fav-${Date.now()}`,
      addedAt: new Date().toISOString(),
    };
    const updated = [favItem, ...favorites];
    setFavorites(updated);
    localStorage.setItem('mku_favorites', JSON.stringify(updated));
  };

  const handleRemoveFavorite = (id: string) => {
    const updated = favorites.filter(f => f.id !== id);
    setFavorites(updated);
    localStorage.setItem('mku_favorites', JSON.stringify(updated));
  };

  // Data State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [nodes, setNodes] = useState<CampusNode[]>([]);
  const [edges, setEdges] = useState<CampusEdge[]>([]);
  const [qrLocations, setQrLocations] = useState<QRLocation[]>([]);
  const [publishedTimetable,setPublishedTimetable]=useState(false);
  const [timetableEntries, setTimetableEntries] = useState<TimetableEntry[]>([]);
  const [nextClass, setNextClass] = useState<NextClassResponse | null>(null);
  const [todayClasses, setTodayClasses] = useState<TimetableEntry[]>([]);

  // Active Routing State
  const [activeRoute, setActiveRoute] = useState<NavigationRoute | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [targetDestinationNodeId, setTargetDestinationNodeId] = useState<number | null>(null);
  const [destinationName, setDestinationName] = useState<string>('');
  const [currentLocationName, setCurrentLocationName] = useState<string>('Location not selected');
  const [currentNodeId, setCurrentNodeId] = useState<number>(0);
  const [userPosition, setUserPosition] = useState<{ lat: number; lng: number } | null>(null);

  // Modal & Drawer Visibility States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isQROpen, setIsQROpen] = useState(false);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [aiQuery,setAIQuery]=useState("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isWalkingHUDOpen, setIsWalkingHUDOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Safe fetch helper that guarantees valid JSON without throwing HTML parse errors
  const safeFetchJson = async <T,>(url: string, options?: RequestInit): Promise<T | null> => {
    try {
      const token = localStorage.getItem('mku_token');
      const headers = new Headers(options?.headers || {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(url, { ...options, headers });
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    }
  };

  const getAuthHeaders = (json = false): Headers => {
    const headers = new Headers();
    const token = localStorage.getItem('mku_token');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (json) headers.set('Content-Type', 'application/json');
    return headers;
  };

  // 1. Initial Data Fetching
  const fetchCampusData = async () => {
    try {
      // Fetch Campus Overview
      const data = await safeFetchJson<any>('/api/campus');
      if (data) {
        if (data.buildings) setBuildings(data.buildings);
        if (data.rooms) setRooms(data.rooms);
        if (data.facilities) setFacilities(data.facilities);
        if (data.nodes) setNodes(data.nodes);
        if (data.edges) setEdges(data.edges);
        if (data.qrLocations) setQrLocations(data.qrLocations);
      }

      // Fetch User info
      const userData = await safeFetchJson<{ user: User }>('/api/user/me');
      if (userData?.user) {
        setCurrentUser(userData.user);
      }

      // Fetch Timetable & Next Class
      refreshTimetable();
    } catch (err) {
      console.warn('Campus data fetch info:', err);
    }
  };

  const refreshTimetable = async () => {
    try {
      const ttData = await safeFetchJson<any>('/api/timetable');
      if (ttData) {
        setPublishedTimetable(Boolean(ttData.published));
        setTimetableEntries(ttData.entries || (Array.isArray(ttData) ? ttData : []));
      }

      const nextData = await safeFetchJson<NextClassResponse>('/api/timetable/next-class');
      if (nextData) {
        setNextClass(nextData);
      }

      const todayData = await safeFetchJson<any>('/api/timetable/today');
      if (todayData) {
        setTodayClasses(todayData.entries || (Array.isArray(todayData) ? todayData : []));
      }
    } catch (e) {
      console.warn('Timetable fetch info:', e);
    }
  };

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('mku_token');
      if (!token) {
        setIsAuthOpen(true);
        setAuthReady(true);
        return;
      }

      const session = await safeFetchJson<{ user: User }>('/api/auth/me');
      if (!session?.user) {
        localStorage.removeItem('mku_token');
        setIsAuthOpen(true);
        setAuthReady(true);
        return;
      }

      setCurrentUser(session.user);
      setActiveTab(session.user.role === 'STUDENT' ? 'dashboard' : 'admin');
      await fetchCampusData();
      setAuthReady(true);
    };

    void restoreSession();
  }, []);

  // 2. Route Calculation Handler
  const handleCalculateRoute = async (startId: number, destId: number, accessible: boolean = false) => {
    if(!startId||!destId){setActiveRoute(null);return;}
    try {
      const headers = getAuthHeaders(true);
      const res = await fetch('/api/navigation/route', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          startNodeId: startId,
          destinationNodeId: destId,
          accessibleOnly: accessible,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setActiveRoute(data);
      } else {setActiveRoute(null);alert(data.error||data.message||"No connected route found.");}
    } catch (err) {
      console.error('Route calculation error:', err);
    }
  };

  // 3. "TAKE ME TO MY NEXT CLASS" Master Flow
  const handleNavigateToNextClass = () => {
    if(nextClass?.entry) handleNavigateToClass(nextClass.entry);
    else alert('No upcoming class is available.');
  };

  // 4. Navigate to a specific timetable class
  const handleNavigateToClass = (entry: TimetableEntry) => {
    const building = buildings.find(b=>b.id===entry.buildingId);
    if (!building) {alert('This venue has not been mapped yet.');return;}
    setActiveRoute(null);setSelectedBuilding(building);setActiveTab('map');
  };

  // 5. Navigate to a Room from Global Search or Map
  const showBuilding = (id:number) => {
    const b=buildings.find(b=>b.id===id);
    if(!b){alert('This venue is not linked to a building yet.');return;}
    setActiveRoute(null);setSelectedBuilding(b);setActiveTab('map');
  };
  const handleNavigateToRoom = (room:Room) => showBuilding(room.buildingId);
  const handleNavigateToFavorite = (fav:FavoritePlace) => {
    const b=buildings.find(b=>b.name===fav.buildingName)||buildings.find(b=>b.id===nodes.find(n=>n.id===fav.nodeId)?.buildingId);
    if(b)showBuilding(b.id);else alert('This favourite is not linked to a building.');
  };

  const handleViewOnMapFavorite = (fav: FavoritePlace) => {
    const b = buildings.find(item => item.name.toLowerCase().includes(fav.buildingName.toLowerCase()));
    if (b) {
      setSelectedBuilding(b);
    }
    setActiveTab('map');
  };

  // 7. Navigate to a Facility
  const handleNavigateToFacility = (facility: Facility) => showBuilding(facility.buildingId||0);

  // 8. QR Scanner Selection
  const handleSelectQRLocation = (qr: QRLocation) => {
    setCurrentLocationName(qr.name);
    setCurrentNodeId(qr.nodeId);
    setUserPosition({ lat: qr.latitude, lng: qr.longitude });
    setActiveRoute(null);setActiveTab("map");
  };

  // 9. Add & Save Extracted Timetable
  const handleSaveExtractedEntries = async (newEntries: Omit<TimetableEntry, 'id' | 'studentId'>[]) => {
    try {
      const token = localStorage.getItem('mku_token');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/timetable/bulk', {
        method: 'POST',
        headers,
        body: JSON.stringify({ entries: newEntries }),
      });
      if (!res.ok) throw new Error("Unable to save timetable.");
      await refreshTimetable();
    } catch (e) {
      throw e;
    }
  };

  // 10. Reset Dataset to MKU Seeds
  const handleResetDatabase = async () => {
    const confirmMsg = lang === 'fr'
      ? 'Réinitialiser la base de données avec le plan officiel de Mount Kenya University ?'
      : lang === 'sw'
      ? 'Je, unathibitisha kuweka upya hifadhidata kwa data asilia ya MKU?'
      : 'Reset database to official Mount Kenya University campus seed data?';

    if (window.confirm(confirmMsg)) {
      try {
        const res = await fetch('/api/admin/reset', { method: 'POST', headers: getAuthHeaders() });
        if (res.ok) {
          fetchCampusData();
          alert(
            lang === 'fr'
              ? 'Données du campus réinitialisées avec succès.'
              : lang === 'sw'
              ? 'Hifadhidata imewekwa upya kikamilifu.'
              : 'Database reset successfully to official MKU campus blueprint.'
          );
        }
      } catch (e) {
        console.error('Reset error:', e);
      }
    }
  };

  const handleResetTimetable = async () => {
    const confirmMsg = lang === 'fr'
      ? 'Effacer votre emploi du temps ? Cette action est irréversible.'
      : lang === 'sw'
      ? 'Ungependa kufuta ratiba yako? Kitendo hiki hakiwezi kutenduliwa.'
      : 'Clear your timetable? This cannot be undone.';
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch('/api/timetable/reset-default', {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`Timetable reset failed (${res.status}).`);
      await refreshTimetable();
    } catch (err) {
      console.error('Timetable reset error:', err);
    }
  };

  // Auth Success & Logout Handlers
  const handleAuthSuccess = (user: User, token: string) => {
    localStorage.setItem('mku_token', token);
    setCurrentUser(user);
    setIsAuthOpen(false);
    setActiveTab(user.role === 'STUDENT' ? 'dashboard' : 'admin');
    void fetchCampusData();
  };

  const handleLogout = () => {
    localStorage.removeItem('mku_token');
    setCurrentUser(null);
    setActiveTab('dashboard');
    setIsAuthOpen(true);
    setTimetableEntries([]);
    setTodayClasses([]);
    setNextClass(null);
  };

  if (!authReady) {
    return <div className="min-h-screen bg-[#faf9ff] dark:bg-[#121212]" aria-busy="true" />;
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#faf9ff] dark:bg-[#121212]">
        <AuthModal
          isOpen
          onClose={() => setIsAuthOpen(true)}
          onAuthSuccess={handleAuthSuccess}
          lang={lang}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#faf9ff] dark:bg-[#121212] text-gray-900 dark:text-gray-100 antialiased overflow-hidden">
      
      {/* 1. Desktop Sidebar (Sticky left navigation on md/lg screens) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenQR={() => setIsQROpen(true)}
        onToggleAIChat={() => setIsAIChatOpen(!isAIChatOpen)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        currentLocationName={currentLocationName}
        isNavigating={!!activeRoute}
        onOpenNavigationHUD={() => setIsWalkingHUDOpen(true)}
        todayClassesCount={todayClasses.length}
        destinationName={destinationName}
        lang={lang}
        onToggleLang={handleToggleLang}
      />

      {/* 2. Mobile Top Bar, Slide-over Drawer & Bottom Bar (< md screens) */}
      <MobileNavigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenQR={() => setIsQROpen(true)}
        onToggleAIChat={() => setIsAIChatOpen(!isAIChatOpen)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        currentLocationName={currentLocationName}
        isNavigating={!!activeRoute}
        onOpenNavigationHUD={() => setIsWalkingHUDOpen(true)}
        todayClassesCount={todayClasses.length}
        destinationName={destinationName}
        lang={lang}
        onToggleLang={handleToggleLang}
      />

      {/* 3. Main Viewport Container */}
      <div className="flex-1 flex flex-col min-w-0 h-[calc(100dvh-3.5rem)] md:h-screen overflow-y-auto bg-[#faf9ff] dark:bg-[#121212]">
        <main className="flex-1 pb-20 md:pb-6">
          {activeTab === 'dashboard' && (
            <StudentDashboard
              user={currentUser}
              onProfileUpdated={u=>{setCurrentUser(u);refreshTimetable();}}
              nextClass={nextClass}
              todayClasses={todayClasses}
              buildings={buildings}
              rooms={rooms}
              favorites={favorites}
              onAddFavorite={handleAddFavorite}
              onRemoveFavorite={handleRemoveFavorite}
              onNavigateToFavorite={handleNavigateToFavorite}
              onViewOnMap={handleViewOnMapFavorite}
              onNavigateToNextClass={handleNavigateToNextClass}
              onNavigateToClass={handleNavigateToClass}
              onOpenTimetable={() => setActiveTab('timetable')}
              onOpenMap={() => setActiveTab('map')}
              onOpenCampusTour={() => setActiveTab('map')}
              onOpenQR={() => setIsQROpen(true)}
              onOpenSearch={() => setIsSearchOpen(true)}
              onOpenAIChat={() => setIsAIChatOpen(true)}
              onSelectBuilding={(bName) => {
                const b = buildings.find(item => item.name.toLowerCase().includes(bName.toLowerCase()));
                if (b) {
                  setSelectedBuilding(b);
                  setActiveTab('map');
                }
              }}
              lang={lang}
            />
          )}

          {activeTab === 'map' && (
            <CampusMap
              buildings={buildings}
              rooms={rooms}
              nodes={nodes}
              facilities={facilities}
              qrLocations={qrLocations}
              activeRoute={activeRoute}
              onCalculateRoute={handleCalculateRoute}
              onClearRoute={() => {
                setActiveRoute(null);
                setTargetDestinationNodeId(null);
              }}
              selectedBuilding={selectedBuilding}
              onSelectBuilding={setSelectedBuilding}
              userPosition={userPosition}
              currentLocationName={currentLocationName}
              onStartWalkingHUD={() => setIsWalkingHUDOpen(true)}
              onAskAIAboutLocation={(name) => {
                setAIQuery("Where is "+name+"?");setIsAIChatOpen(true);
              }}
              targetDestinationNodeId={targetDestinationNodeId}
              lang={lang}
            />
          )}

          {activeTab === 'timetable' && (
            <TimetableSchedule
              entries={timetableEntries}
              published={publishedTimetable}
              profile={currentUser}
              onNavigateToClass={handleNavigateToClass}
              onViewOnMap={(entry) => {
                handleNavigateToClass(entry);
              }}
              onOpenUploadModal={() => setIsUploadModalOpen(true)}
              onOpenAddModal={() => setIsUploadModalOpen(true)}
              onDeleteEntry={async (id) => {
                try {
                  const token = localStorage.getItem('mku_token');
                  const headers: Record<string, string> = {};
                  if (token) headers['Authorization'] = `Bearer ${token}`;
                  const res = await fetch(`/api/timetable/entries/${id}`, { method: 'DELETE', headers });
                  if (!res.ok) throw new Error(`Timetable entry deletion failed (${res.status}).`);
                  refreshTimetable();
                } catch (e) {
                  console.error('Error deleting timetable entry:', e);
                }
              }}
              onResetDefaults={handleResetTimetable}
              lang={lang}
            />
          )}

          {activeTab === 'admin' && currentUser.role !== 'STUDENT' && <SharedSchedules buildings={buildings} rooms={rooms} user={currentUser}/>}
          {activeTab === 'admin' && (
            <AdminPanel
              buildings={buildings}
              rooms={rooms}
              nodes={nodes}
              edges={edges}
              qrLocations={qrLocations}
              onAddBuilding={async (b) => {
                const token = localStorage.getItem('mku_token');
                const headers: Record<string, string> = { 'Content-Type': 'application/json' };
                if (token) headers['Authorization'] = `Bearer ${token}`;
                const response = await fetch(b.id ? `/api/admin/buildings/${b.id}` : '/api/admin/buildings', {
                  method: b.id ? 'PUT' : 'POST',
                  headers,
                  body: JSON.stringify(b),
                });
                if(!response.ok) throw Error('Building save failed');
                fetchCampusData();
              }}
              onImportWorkbench={currentUser.role === 'SUPER_ADMIN' ? async()=>{const r=await fetch('/api/admin/import-workbench',{method:'POST',headers:{Authorization:`Bearer ${localStorage.getItem('mku_token')}`}});if(!r.ok)throw Error('Import failed');await fetchCampusData();}:undefined}
              onDeleteBuilding={async (id) => {
                const token = localStorage.getItem('mku_token');
                const headers: Record<string, string> = {};
                if (token) headers['Authorization'] = `Bearer ${token}`;
                await fetch(`/api/admin/buildings/${id}`, { method: 'DELETE', headers });
                fetchCampusData();
              }}
              onAddRoom={async (r) => {
                const token = localStorage.getItem('mku_token');
                const headers: Record<string, string> = { 'Content-Type': 'application/json' };
                if (token) headers['Authorization'] = `Bearer ${token}`;
                const response = await fetch(r.id?'/api/admin/rooms/'+r.id:'/api/admin/rooms', {
                  method: r.id?'PUT':'POST',
                  headers,
                  body: JSON.stringify(r),
                });
                if(!response.ok) throw Error('Venue save failed');
                fetchCampusData();
              }}
              onDeleteRoom={async (id) => {
                const token = localStorage.getItem('mku_token');
                const headers: Record<string, string> = {};
                if (token) headers['Authorization'] = `Bearer ${token}`;
                await fetch(`/api/admin/rooms/${id}`, { method: 'DELETE', headers });
                fetchCampusData();
              }}
              onResetDatabase={handleResetDatabase}
              lang={lang}
            />
          )}
        </main>
      </div>

      {/* AUTHENTICATION MODAL (LOGIN & SIGN UP) */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        lang={lang}
      />

      {/* GLOBAL SEARCH MODAL */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        buildings={buildings}
        rooms={rooms}
        facilities={facilities}
        timetableEntries={timetableEntries}
        onSelectBuilding={(b) => {
          setSelectedBuilding(b);
          setActiveTab('map');
        }}
        onNavigateToRoom={handleNavigateToRoom}
        onNavigateToFacility={handleNavigateToFacility}
        lang={lang}
      />

      {/* LOCATION QR SCANNER MODAL */}
      <QRScannerModal
        isOpen={isQROpen}
        onClose={() => setIsQROpen(false)}
        qrLocations={qrLocations}
        onSelectQRLocation={handleSelectQRLocation}
        onNavigateToNextClassFromQR={(qr) => {
          handleSelectQRLocation(qr);
          handleNavigateToNextClass();
        }}
        lang={lang}
      />

      {/* TIMETABLE UPLOAD & CORRECTION MODAL */}
      <TimetableUploadModal
        isOpen={isUploadModalOpen && !!currentUser}
        onClose={() => setIsUploadModalOpen(false)}
        buildings={buildings}
        rooms={rooms}
        onSaveExtractedEntries={handleSaveExtractedEntries}
        lang={lang}
      />

      {/* LIVE WALKING NAVIGATION HUD */}
      <NavigationHUD
        isOpen={isWalkingHUDOpen}
        onClose={() => setIsWalkingHUDOpen(false)}
        route={activeRoute}
        destinationName={destinationName}
        lang={lang}
      />

      {/* FLOATING AI ASSISTANT DRAWER */}
      <AIChatDrawer
        isOpen={isAIChatOpen}
        initialQuery={aiQuery}
        onClose={() => {setIsAIChatOpen(false);setAIQuery("");}}
        currentLocationName={currentLocationName}
        nextClassEntry={nextClass?.entry}
        onAction={(action) => {
          if (action.type === 'view_timetable') { setActiveTab('timetable'); return; }
          const b = buildings.find(item => item.id === action.payload?.buildingId);
          if (b) { setActiveRoute(null); setSelectedBuilding(b); }
          setActiveTab('map');
          // Existing pathway graph is not geographically verified; do not plot it from chat.
        }}
        onNavigateToRoom={(rQuery) => {
          const r = rooms.find(item => item.name.toLowerCase().includes(rQuery.toLowerCase()) || item.code.toLowerCase().includes(rQuery.toLowerCase()));
          if (r) {
            handleNavigateToRoom(r);
          } else {
            alert("No matching venue in directory.");
          }
        }}
        onViewBuildingOnMap={(bName) => {
          const b = buildings.find(item => item.name.toLowerCase().includes(bName.toLowerCase()));
          if (b) {
            setSelectedBuilding(b);
            setActiveTab('map');
          }
        }}
        lang={lang}
      />

    </div>
  );
}

export default App;

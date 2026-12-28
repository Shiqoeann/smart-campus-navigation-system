import React, { useState } from 'react';
import {
  Shield,
  Building2,
  DoorOpen,
  QrCode,
  Network,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  Layers,
  MapPin,
} from 'lucide-react';
import { Building, Room, CampusNode, CampusEdge, QRLocation } from '../types';
import { translations, Language } from '../i18n';

interface AdminPanelProps {
  buildings: Building[];
  rooms: Room[];
  nodes: CampusNode[];
  edges: CampusEdge[];
  qrLocations: QRLocation[];
  onAddBuilding: (b: Omit<Building, 'id'> & {id?:number}) => Promise<void>;
  onImportWorkbench?: () => Promise<void>;
  onDeleteBuilding: (id: number) => void;
  onAddRoom: (r: Omit<Room, 'id'> & {id?:number}) => Promise<void>;
  onDeleteRoom: (id: number) => void;
  onResetDatabase: () => void;
  lang: Language;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  buildings,
  rooms,
  nodes,
  edges,
  qrLocations,
  onAddBuilding,
  onImportWorkbench,
  onDeleteBuilding,
  onAddRoom,
  onDeleteRoom,
  onResetDatabase,
  lang,
}) => {
  const t = translations[lang];
  const [activeSubTab, setActiveSubTab] = useState<'buildings' | 'rooms' | 'nodes' | 'qr'>('buildings');
  
  // Building Form State
  const [editId,setEditId]=useState<number|undefined>();
  const [notice,setNotice]=useState('');
  const [roomEdit,setRoomEdit]=useState<number|undefined>();
  const [hours,setHours]=useState('');
  const [roomType,setRoomType]=useState<Room['type']>('lecture_hall');
  const [newBName, setNewBName] = useState('');
  const [newBCode, setNewBCode] = useState('');
  const [newBCategory, setNewBCategory] = useState<'academic' | 'library' | 'administrative' | 'health' | 'services' | 'sports'>('academic');
  const [newBFloors, setNewBFloors] = useState(3);
  const [newBLat, setNewBLat] = useState<number|string>('');
  const [newBLng, setNewBLng] = useState<number|string>('');
  const [newBDesc, setNewBDesc] = useState('');

  // Room Form State
  const [newRName, setNewRName] = useState('');
  const [newRCode, setNewRCode] = useState('');
  const [newRBuildingId, setNewRBuildingId] = useState(buildings[0]?.id || 1);
  const [newRFloor, setNewRFloor] = useState(-1);
  const [newRCapacity, setNewRCapacity] = useState(0);

  const handleCreateBuilding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBName || !newBCode || newBLat==='' || newBLng==='') return;
    try { await onAddBuilding({
      id:editId, campusId:1,
      name: newBName,
      code: newBCode,
      category: newBCategory,
      floors: Number(newBFloors),
      latitude: Number(newBLat),
      longitude: Number(newBLng),
      openingHours:hours,
      description: newBDesc || `${newBName} at MKU Main Campus.`,
    });
    setEditId(undefined); setNotice('Building saved');
    } catch(e) {setNotice(String(e)); return;}
    setNewBName('');
    setNewBCode('');
    setNewBDesc('');setHours('');setNewBLat('');setNewBLng('');
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRName) return;
    const b = buildings.find(item => item.id === Number(newRBuildingId));
    if (!b) {setNotice("Select a building");return;}
    try { await onAddRoom({
      id:roomEdit, type:roomType,
      name: newRName,
      code: newRCode||newRName,
      buildingId: Number(newRBuildingId),
      buildingName: b?.name || 'Block A',
      buildingCode: b?.code || 'BLK-A',
      floor: Number(newRFloor),
      capacity: Number(newRCapacity),
      nodeId: undefined,
    });
    setNotice('Venue saved');setRoomEdit(undefined); } catch(e) {setNotice(String(e));return;}
    setNewRName('');
    setNewRCode('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {notice && <p role="status">{notice}</p>}
      {onImportWorkbench && <button className="border rounded p-2" onClick={async()=>{if(!confirm('Import supplied Workbench venues and update matched building coordinates? Back up PostgreSQL first.'))return;try{await onImportWorkbench();setNotice('Workbench import complete');}catch(e){setNotice(String(e));}}}>Import Workbench buildings and venues</button>}
      
      {/* 1. TOP HEADER BANNER */}
      <div className="bg-[#ffffff] dark:bg-[#171717] text-[#0d0d0d] dark:text-[#f9f9f9] p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-[#e5e5e5] dark:border-[#383838] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] flex items-center justify-center shadow-md">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black">{t.adminPortal}</h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white border border-[#e5e5e5] dark:border-[#424242]">
                MKU GIS Root
              </span>
            </div>
            <p className="text-xs text-[#8e8e8e]">
              {t.campusSubtitle}
            </p>
          </div>
        </div>


      </div>

      {/* 2. SUB-TABS */}
      <div className="flex items-center gap-2 bg-[#ffffff] dark:bg-[#171717] p-1.5 rounded-2xl border border-[#e5e5e5] dark:border-[#383838] w-fit">
        <button
          onClick={() => setActiveSubTab('buildings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubTab === 'buildings'
              ? 'bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] shadow-xs'
              : 'text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>{t.buildings} ({buildings.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('rooms')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubTab === 'rooms'
              ? 'bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] shadow-xs'
              : 'text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white'
          }`}
        >
          <DoorOpen className="w-4 h-4" />
          <span>{t.rooms} ({rooms.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('nodes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubTab === 'nodes'
              ? 'bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] shadow-xs'
              : 'text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white'
          }`}
        >
          <Network className="w-4 h-4" />
          <span>Graph ({nodes.length} / {edges.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('qr')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubTab === 'qr'
              ? 'bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] shadow-xs'
              : 'text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>{t.qrBeacons} ({qrLocations.length})</span>
        </button>
      </div>

      {/* 3. TAB 1: BUILDINGS */}
      {activeSubTab === 'buildings' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Add Building Form */}
          <div className="bg-[#ffffff] dark:bg-[#171717] p-5 rounded-3xl border border-[#e5e5e5] dark:border-[#383838] shadow-xs space-y-4 text-[#0d0d0d] dark:text-white">
            <h3 className="font-extrabold text-sm flex items-center gap-2">
              <Plus className="w-4 h-4" />
              <span>{t.addBuilding}</span>
            </h3>

            <form onSubmit={handleCreateBuilding} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#8e8e8e] block mb-1">Building Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Health Sciences Wing"
                  value={newBName}
                  onChange={e => setNewBName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] font-semibold text-[#0d0d0d] dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-[#8e8e8e] block mb-1">Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. BLK-H"
                    value={newBCode}
                    onChange={e => setNewBCode(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] font-semibold text-[#0d0d0d] dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#8e8e8e] block mb-1">{t.floors}</label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={newBFloors}
                    onChange={e => setNewBFloors(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] font-semibold text-[#0d0d0d] dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-[#8e8e8e] block mb-1">Category</label>
                <select
                  value={newBCategory}
                  onChange={e => setNewBCategory(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] font-semibold text-[#0d0d0d] dark:text-white focus:outline-none"
                >
                  <option value="academic">Academic / Lectures</option>
                  <option value="library">Library / Study</option>
                  <option value="administrative">Administrative</option>
                  <option value="health">Health / Clinic</option>
                  <option value="services">Services / Cafeteria</option>
                  <option value="sports">Sports / Recreation</option>
                </select>
              </div>

              <div>
                <label className="block">Latitude <input required type="number" step="any" min="-90" max="90" value={newBLat} onChange={e=>setNewBLat(e.target.value)}/></label>
                <label className="block">Longitude <input required type="number" step="any" min="-180" max="180" value={newBLng} onChange={e=>setNewBLng(e.target.value)}/></label>
                <label className="block">Opening hours <input className="border rounded p-1 w-full" value={hours} onChange={e=>setHours(e.target.value)} placeholder="08:00 - 17:00"/></label><label className="font-bold text-[#8e8e8e] block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newBDesc}
                  onChange={e => setNewBDesc(e.target.value)}
                  placeholder="Details regarding departments, labs..."
                  className="w-full p-2.5 rounded-xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] font-semibold text-[#0d0d0d] dark:text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] font-bold rounded-xl shadow-xs transition-colors"
              >
                {editId ? "Save building changes" : t.addBuilding}
              </button>
            </form>
          </div>

          {/* Buildings List */}
          <div className="lg:col-span-2 space-y-3">
            {buildings.map(b => (
              <div
                key={b.id}
                className="p-4 rounded-3xl bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase px-2 py-0.5 rounded bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white border border-[#e5e5e5] dark:border-[#424242]">
                      {b.code}
                    </span>
                    <span className="text-xs text-[#8e8e8e] font-bold">
                      {b.category} • {b.floors} floors
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-[#0d0d0d] dark:text-white">{b.name}</h4>
                  <p className="text-xs text-[#8e8e8e]">{b.description}</p>
                </div>

                <button
                  onClick={() => {setEditId(b.id);setNewBName(b.name);setNewBCode(b.code);setNewBLat(b.latitude);setNewBLng(b.longitude);setNewBFloors(b.floors);setNewBDesc(b.description);setHours(b.openingHours||'');setNewBCategory(b.category as typeof newBCategory);window.scrollTo(0,0);}}
                >Edit coordinates / building</button><button onClick={() => onDeleteBuilding(b.id)}
                  className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* 4. TAB 2: ROOMS */}
      {activeSubTab === 'rooms' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[#ffffff] dark:bg-[#171717] p-5 rounded-3xl border border-[#e5e5e5] dark:border-[#383838] shadow-xs space-y-4 text-[#0d0d0d] dark:text-white">
            <h3 className="font-extrabold text-sm flex items-center gap-2">
              <Plus className="w-4 h-4" />
              <span>{t.addRoom}</span>
            </h3>

            <form onSubmit={handleCreateRoom} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#8e8e8e] block mb-1">Room Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lecture Hall 301"
                  value={newRName}
                  onChange={e => setNewRName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] font-semibold text-[#0d0d0d] dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-[#8e8e8e] block mb-1">Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. LH-301"
                    value={newRCode}
                    onChange={e => setNewRCode(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] font-semibold text-[#0d0d0d] dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#8e8e8e] block mb-1">Capacity</label>
                  <input
                    type="number"
                    value={newRCapacity}
                    onChange={e => setNewRCapacity(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] font-semibold text-[#0d0d0d] dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label>Floor (-1 = unknown, 0 = ground) <input type="number" value={newRFloor} onChange={e=>setNewRFloor(Number(e.target.value))}/></label>
                <label>Venue type <select value={roomType} onChange={e=>setRoomType(e.target.value as Room['type'])}>{['lecture_hall','lab','office','seminar','auditorium','facility'].map(t=><option key={t}>{t}</option>)}</select></label>
                <label className="font-bold text-[#8e8e8e] block mb-1">Building</label>
                <select
                  value={newRBuildingId}
                  onChange={e => setNewRBuildingId(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] font-semibold text-[#0d0d0d] dark:text-white focus:outline-none"
                >
                  {buildings.map(b => (
                    <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] font-bold rounded-xl shadow-xs transition-colors"
              >
                {roomEdit?"Save venue changes":"Add venue"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-3">
            {rooms.map(r => (
              <div
                key={r.id}
                className="p-4 rounded-3xl bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase px-2 py-0.5 rounded bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white border border-[#e5e5e5] dark:border-[#424242]">
                      {r.code}
                    </span>
                    <span className="text-xs text-[#8e8e8e] font-bold">
                      {r.buildingName} • {r.floor<0?"Floor not verified":"Floor "+r.floor} • Capacity: {r.capacity||"Unknown"}
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-[#0d0d0d] dark:text-white mt-1">{r.name}</h4>
                </div>

                <button className="text-purple-600 text-xs underline" onClick={()=>{setRoomEdit(r.id);setNewRName(r.name);setNewRCode(r.code);setNewRBuildingId(r.buildingId);setNewRFloor(r.floor);setRoomType(r.type);setNewRCapacity(r.capacity);window.scrollTo(0,0);}}>Edit</button>
                <button
                  onClick={() => {if(confirm("Remove this venue? Existing timetable text will be preserved."))onDeleteRoom(r.id);}}
                  className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. TAB 3: NODES */}
      {activeSubTab === 'nodes' && (
        <div className="bg-[#ffffff] dark:bg-[#171717] p-6 rounded-3xl border border-[#e5e5e5] dark:border-[#383838] text-[#0d0d0d] dark:text-white space-y-4">
          <h3 className="font-black text-base">{t.routingGraphTopology}</h3>
          <p className="text-xs text-[#8e8e8e]">
            MKU Main Campus pathfinding graph contains {nodes.length} nodes and {edges.length} traversable pathways.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {nodes.map(n => (
              <div key={n.id} className="p-3 rounded-2xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] text-xs">
                <div className="font-bold">{n.name}</div>
                <div className="text-[10px] text-[#8e8e8e]">Type: {n.type} • Floor {n.floor}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. TAB 4: QR BEACONS */}
      {activeSubTab === 'qr' && (
        <div className="bg-[#ffffff] dark:bg-[#171717] p-6 rounded-3xl border border-[#e5e5e5] dark:border-[#383838] text-[#0d0d0d] dark:text-white space-y-4">
          <h3 className="font-black text-base">{t.qrBeacons}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {qrLocations.map(qr => (
              <div key={qr.id} className="p-3.5 rounded-2xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] text-xs space-y-1">
                <div className="font-black flex items-center justify-between">
                  <span>{qr.code}</span>
                  <span className="text-[10px] text-[#8e8e8e] font-mono">{qr.qrId}</span>
                </div>
                <p className="text-xs font-semibold">{qr.name}</p>
                <p className="text-[10px] text-[#8e8e8e]">{qr.buildingName} • Floor {qr.floor}</p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

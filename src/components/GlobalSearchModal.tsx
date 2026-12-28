import React, { useState, useEffect } from 'react';
import {
  Search,
  MapPin,
  Compass,
  Building2,
  Coffee,
  X,
  DoorOpen,
} from 'lucide-react';
import { Building, Room, Facility, TimetableEntry } from '../types';
import { translations, Language } from '../i18n';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  buildings: Building[];
  rooms: Room[];
  facilities: Facility[];
  timetableEntries: TimetableEntry[];
  onSelectBuilding: (b: Building) => void;
  onNavigateToRoom: (r: Room) => void;
  onNavigateToFacility: (f: Facility) => void;
  lang: Language;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  buildings,
  rooms,
  facilities,
  timetableEntries,
  onSelectBuilding,
  onNavigateToRoom,
  onNavigateToFacility,
  lang,
}) => {
  const t = translations[lang];
  const [query, setQuery] = useState('');

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleanQuery = query.toLowerCase().trim();

  const matchedBuildings = buildings.filter(
    b => b.name.toLowerCase().includes(cleanQuery) || b.code.toLowerCase().includes(cleanQuery) || b.description.toLowerCase().includes(cleanQuery)
  );

  const matchedRooms = rooms.filter(
    r => r.name.toLowerCase().includes(cleanQuery) || r.code.toLowerCase().includes(cleanQuery) || r.buildingName.toLowerCase().includes(cleanQuery)
  );

  const matchedFacilities = facilities.filter(
    f => f.name.toLowerCase().includes(cleanQuery) || f.category.toLowerCase().includes(cleanQuery) || f.buildingName.toLowerCase().includes(cleanQuery)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24 bg-black/60 backdrop-blur-xs">
      <div className="bg-[#ffffff] dark:bg-[#171717] rounded-3xl max-w-2xl w-full shadow-2xl border border-[#e5e5e5] dark:border-[#383838] overflow-hidden flex flex-col max-h-[80vh] text-[#0d0d0d] dark:text-[#f9f9f9]">
        
        {/* Search Input Bar */}
        <div className="p-4 border-b border-[#e5e5e5] dark:border-[#383838] flex items-center gap-3 bg-[#f9f9f9] dark:bg-[#212121]">
          <Search className="w-5 h-5 text-[#8e8e8e] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="flex-1 bg-transparent text-sm font-bold text-[#0d0d0d] dark:text-white outline-none placeholder:text-[#8e8e8e]"
          />
          <button onClick={onClose} className="p-1.5 text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white rounded-lg hover:bg-[#e5e5e5] dark:hover:bg-[#2f2f2f] transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="p-4 overflow-y-auto space-y-6">
          
          {/* ROOMS & LECTURE LABS */}
          {matchedRooms.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] font-black text-[#8e8e8e] uppercase tracking-widest block">
                {t.rooms} ({matchedRooms.length})
              </span>
              <div className="space-y-1.5">
                {matchedRooms.map(room => (
                  <div
                    key={room.id}
                    className="p-3 rounded-2xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] hover:border-[#0d0d0d] dark:hover:border-white transition-all flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#ffffff] dark:bg-[#2f2f2f] border border-[#e5e5e5] dark:border-[#424242] flex items-center justify-center text-[#0d0d0d] dark:text-white shrink-0">
                        <DoorOpen className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-xs text-[#0d0d0d] dark:text-white truncate">
                            {room.name}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#ffffff] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white border border-[#e5e5e5] dark:border-[#424242]">
                            {room.code}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#8e8e8e] truncate">
                          {room.buildingName} • Floor {room.floor} • Cap {room.capacity}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        onNavigateToRoom(room);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs shrink-0"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>{t.navigateToClass.split(' ')[0]}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BUILDINGS & HALLS */}
          {matchedBuildings.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] font-black text-[#8e8e8e] uppercase tracking-widest block">
                {t.buildings} ({matchedBuildings.length})
              </span>
              <div className="space-y-1.5">
                {matchedBuildings.map(b => (
                  <div
                    key={b.id}
                    onClick={() => {
                      onSelectBuilding(b);
                      onClose();
                    }}
                    className="p-3 rounded-2xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] hover:border-[#0d0d0d] dark:hover:border-white transition-all flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#ffffff] dark:bg-[#2f2f2f] border border-[#e5e5e5] dark:border-[#424242] flex items-center justify-center text-[#0d0d0d] dark:text-white shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-xs text-[#0d0d0d] dark:text-white truncate">
                            {b.name}{b.sideName ? ` (${b.sideName})` : ''}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#ffffff] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white border border-[#e5e5e5] dark:border-[#424242]">
                            {b.code}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#8e8e8e] truncate">
                          {b.category} • {b.floors} floors • {b.description}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-bold text-[#8e8e8e] group-hover:text-[#0d0d0d] dark:group-hover:text-white flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{t.viewOnMap}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FACILITIES & SERVICES */}
          {matchedFacilities.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] font-black text-[#8e8e8e] uppercase tracking-widest block">
                {t.facilitiesAndServices} ({matchedFacilities.length})
              </span>
              <div className="space-y-1.5">
                {matchedFacilities.map(f => (
                  <div
                    key={f.id}
                    className="p-3 rounded-2xl bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] hover:border-[#0d0d0d] dark:hover:border-white transition-all flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#ffffff] dark:bg-[#2f2f2f] border border-[#e5e5e5] dark:border-[#424242] flex items-center justify-center text-[#0d0d0d] dark:text-white shrink-0">
                        <Coffee className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-extrabold text-xs text-[#0d0d0d] dark:text-white truncate block">
                          {f.name}
                        </span>
                        <p className="text-[11px] text-[#8e8e8e] truncate">
                          {f.buildingName} • {f.category}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        onNavigateToFacility(f);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs shrink-0"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>{t.navigateToClass.split(' ')[0]}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {matchedRooms.length === 0 && matchedBuildings.length === 0 && matchedFacilities.length === 0 && (
            <div className="py-12 text-center space-y-2">
              <Search className="w-10 h-10 text-[#8e8e8e] mx-auto" />
              <h4 className="font-bold text-sm text-[#0d0d0d] dark:text-white">No results found</h4>
              <p className="text-xs text-[#8e8e8e]">
                Try searching for "Block C", "Lecture Hall 204", "Library", or "Cafeteria".
              </p>
            </div>
          )}

        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-[#e5e5e5] dark:border-[#383838] bg-[#f9f9f9] dark:bg-[#212121] flex items-center justify-between text-[11px] text-[#8e8e8e]">
          <span>Press ESC to dismiss</span>
          <span>SmartCampus MKU Direct Search</span>
        </div>

      </div>
    </div>
  );
};

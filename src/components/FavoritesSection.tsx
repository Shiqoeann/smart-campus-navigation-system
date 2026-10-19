import React, { useState } from 'react';
import {
  Star,
  Plus,
  Trash2,
  Compass,
  MapPin,
  Building2,
  Sparkles,
  BookOpen,
  GraduationCap,
  HeartPulse,
  Laptop,
  Check,
  X,
  Layers,
} from 'lucide-react';
import { FavoritePlace, Building, Room } from '../types';
import { translations, Language } from '../i18n';

interface FavoritesSectionProps {
  favorites: FavoritePlace[];
  buildings: Building[];
  rooms: Room[];
  onAddFavorite: (fav: Omit<FavoritePlace, 'id' | 'addedAt'>) => void;
  onRemoveFavorite: (id: string) => void;
  onNavigateToFavorite: (fav: FavoritePlace) => void;
  onViewOnMap: (fav: FavoritePlace) => void;
  lang: Language;
}

export const FavoritesSection: React.FC<FavoritesSectionProps> = ({
  favorites,
  buildings,
  rooms,
  onAddFavorite,
  onRemoveFavorite,
  onNavigateToFavorite,
  onViewOnMap,
  lang,
}) => {
  const t = translations[lang];
  const [isAdding, setIsAdding] = useState(false);
  const [selectedBuildingId, setSelectedBuildingId] = useState<number>(buildings[0]?.id || 1);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [customName, setCustomName] = useState('');
  const [customDescription, setCustomDescription] = useState('');

  const selectedBuilding = buildings.find(b => b.id === selectedBuildingId) || buildings[0];
  const buildingRooms = rooms.filter(r => r.buildingId === selectedBuildingId);

  const handleSave = () => {
    if (!selectedBuilding) return;

    const selectedRoom = buildingRooms.find(r => r.id === selectedRoomId);
    const favName = customName.trim() || (selectedRoom ? `${selectedBuilding.name} - ${selectedRoom.name}` : selectedBuilding.name);
    
    onAddFavorite({
      name: favName,
      code: selectedRoom?.code || selectedBuilding.code,
      category: (selectedBuilding.category as any) || 'academic',
      buildingName: selectedBuilding.name,
      roomCode: selectedRoom?.code,
      floor: selectedRoom?.floor || 1,
      latitude: selectedBuilding.latitude,
      longitude: selectedBuilding.longitude,
      nodeId: selectedRoom?.nodeId || selectedBuilding.id,
      description: customDescription.trim() || selectedBuilding.description,
    });

    setIsAdding(false);
    setCustomName('');
    setCustomDescription('');
    setSelectedRoomId('');
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'library':
        return <BookOpen className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      case 'health':
        return <HeartPulse className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      case 'lab':
      case 'services':
        return <Laptop className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      default:
        return <GraduationCap className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
    }
  };

  return (
    <div className="bg-white dark:bg-[#171717] rounded-3xl p-5 sm:p-6 border border-purple-100 dark:border-[#383838] shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-purple-50 dark:border-[#2f2f2f] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center border border-purple-200 dark:border-purple-800/50">
            <Star className="w-5 h-5 fill-purple-600 text-purple-600 dark:fill-purple-400 dark:text-purple-400" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
              {t.myFavorites}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {favorites.length} {lang === 'fr' ? 'lieux enregistrés' : lang === 'sw' ? 'maeneo uliyohifadhi' : 'saved places'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white dark:bg-purple-600 dark:hover:bg-purple-500 font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5"
        >
          {isAdding ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{isAdding ? t.cancel : t.addFavorite}</span>
        </button>
      </div>

      {/* Add Favorite Inline Form */}
      {isAdding && (
        <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-[#212121] border border-purple-200 dark:border-[#424242] space-y-3 animate-in fade-in duration-200">
          <h4 className="font-bold text-xs text-purple-900 dark:text-purple-200 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>{t.addCustomFavorite}</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block mb-1">
                {t.building}
              </label>
              <select
                value={selectedBuildingId}
                onChange={(e) => {
                  setSelectedBuildingId(Number(e.target.value));
                  setSelectedRoomId('');
                }}
                className="w-full text-xs font-semibold rounded-xl border border-purple-200 dark:border-gray-700 bg-white dark:bg-[#2a2a2a] text-gray-900 dark:text-white px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
              >
                {buildings.map(b => (
                  <option key={b.id} value={b.id}>{b.code} - {b.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block mb-1">
                {t.room} ({lang === 'fr' ? 'Optionnel' : 'Optional'})
              </label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full text-xs font-semibold rounded-xl border border-purple-200 dark:border-gray-700 bg-white dark:bg-[#2a2a2a] text-gray-900 dark:text-white px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value="">-- {lang === 'fr' ? 'Bâtiment entier' : 'Entire Building'} --</option>
                {buildingRooms.map(r => (
                  <option key={r.id} value={r.id}>{r.code} - {r.name} (Floor {r.floor})</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block mb-1">
              {lang === 'fr' ? 'Nom personnalisé ou note' : lang === 'sw' ? 'Jina la maalum' : 'Custom Name or Label'}
            </label>
            <input
              type="text"
              placeholder={lang === 'fr' ? 'Ex: Mon labo de programmation favori' : 'e.g. My favorite quiet study spot'}
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="w-full text-xs font-semibold rounded-xl border border-purple-200 dark:border-gray-700 bg-white dark:bg-[#2a2a2a] text-gray-900 dark:text-white px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              onClick={() => setIsAdding(false)}
              className="px-3 py-1.5 rounded-xl border border-gray-300 dark:border-gray-600 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {t.cancel}
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{t.save}</span>
            </button>
          </div>
        </div>
      )}

      {/* Favorites List */}
      {favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {favorites.map((fav) => (
            <div
              key={fav.id}
              className="p-3.5 rounded-2xl border border-purple-100 dark:border-[#383838] hover:border-purple-300 dark:hover:border-purple-600 bg-purple-50/30 dark:bg-[#212121] transition-all flex flex-col justify-between gap-3 group relative"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#2f2f2f] text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-100 dark:border-[#424242]">
                    {getCategoryIcon(fav.category)}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300">
                        {fav.code || 'MKU'}
                      </span>
                      {fav.floor && (
                        <span className="text-[10px] text-gray-500 dark:text-gray-400">
                          {t.floor} {fav.floor}
                        </span>
                      )}
                    </div>
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white leading-snug group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                      {fav.name}
                    </h4>
                    {fav.buildingName && fav.name !== fav.buildingName && (
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-purple-500" />
                        <span>{fav.buildingName}</span>
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onRemoveFavorite(fav.id)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  title={t.removeFavorite}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1 border-t border-purple-50 dark:border-[#2f2f2f]">
                <button
                  onClick={() => onNavigateToFavorite(fav)}
                  className="flex-1 py-1.5 px-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{t.navigateToClass ? t.navigateToClass.split(' ')[0] : 'Naviguer'}</span>
                </button>
                <button
                  onClick={() => onViewOnMap(fav)}
                  className="py-1.5 px-2.5 rounded-xl bg-white dark:bg-[#2f2f2f] hover:bg-purple-50 dark:hover:bg-[#383838] text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-[#424242] font-bold text-xs transition-colors flex items-center justify-center gap-1"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{t.viewOnMap}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-6 text-center space-y-2 border border-dashed border-purple-200 dark:border-gray-700 rounded-2xl p-4 bg-purple-50/20 dark:bg-[#1e1e1e]">
          <Star className="w-8 h-8 text-purple-400 dark:text-purple-500 mx-auto stroke-1" />
          <p className="text-xs text-gray-600 dark:text-gray-400 max-w-sm mx-auto">
            {t.noFavoritesYet}
          </p>
          <button
            onClick={() => setIsAdding(true)}
            className="px-3.5 py-1.5 bg-purple-600 text-white font-bold text-xs rounded-xl hover:bg-purple-700 transition-colors inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addFavorite}</span>
          </button>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Navigation,
  Footprints,
  Compass,
  MapPin,
  Clock,
  Accessibility,
  X,
  Search,
  Sparkles,
  RefreshCw,
  Map as MapIcon,
  Satellite,
  Building2,
  GraduationCap,
  BookOpen,
  Stethoscope,
  Coffee,
  QrCode,
  Layers,
  ChevronUp,
  ChevronDown,
  ArrowRight,
  Eye,
  Radio,
  Volume2,
  Box,
  Locate,
  LocateFixed,
} from 'lucide-react';
import { Building, Room, CampusNode, NavigationRoute, QRLocation, Facility, CampusTourLandmark } from '../types';
import { translations, Language } from '../i18n';
import { useTheme } from '../theme';
import { CampusTourOverlay, MKU_TOUR_LANDMARKS } from './CampusTourOverlay';

interface CampusMapProps {
  buildings: Building[];
  rooms: Room[];
  nodes: CampusNode[];
  facilities?: Facility[];
  qrLocations?: QRLocation[];
  activeRoute: NavigationRoute | null;
  onCalculateRoute: (startNodeId: number, destNodeId: number, accessibleOnly: boolean) => void;
  onClearRoute: () => void;
  selectedBuilding: Building | null;
  onSelectBuilding: (building: Building | null) => void;
  userPosition: { lat: number; lng: number } | null;
  currentLocationName: string;
  onStartWalkingHUD?: () => void;
  onAskAIAboutLocation: (locationName: string) => void;
  targetDestinationNodeId?: number | null;
  lang: Language;
}

type MapLayerType = 'streets' | 'osm' | 'satellite' | 'terrain';

const MKU_MAIN_GATE = { lat: -1.04655, lng: 37.08059 };
const MKU_CAMPUS_CENTER = { lat: -1.046604, lng: 37.085263 };
const ICT_INNOVATION_CENTER = { lat: -1.04455, lng: 37.08282 };
const MKU_BLOCK_C = { lat: -1.0435, lng: 37.08192 };

// Category color mappings for crisp, normal, accessible map visuals
const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  academic: { bg: '#ffffff', text: '#581c87', border: '#7c3aed', dot: '#7c3aed' },
  library: { bg: '#ffffff', text: '#581c87', border: '#9333ea', dot: '#9333ea' },
  health: { bg: '#ffffff', text: '#881337', border: '#e11d48', dot: '#e11d48' },
  services: { bg: '#ffffff', text: '#7c2d12', border: '#ea580c', dot: '#ea580c' },
  admin: { bg: '#ffffff', text: '#134e4a', border: '#0f766e', dot: '#0f766e' },
  sports: { bg: '#ffffff', text: '#14532d', border: '#16a34a', dot: '#16a34a' },
  chapel: { bg: '#ffffff', text: '#0c4a6e', border: '#0284c7', dot: '#0284c7' },
  gate: { bg: '#ffffff', text: '#334155', border: '#64748b', dot: '#64748b' },
};

export const CampusMap: React.FC<CampusMapProps> = ({
  buildings,
  rooms,
  nodes,
  facilities = [],
  qrLocations = [],
  activeRoute,
  onCalculateRoute,
  onClearRoute,
  selectedBuilding,
  onSelectBuilding,
  userPosition: externalUserPosition,
  currentLocationName,
  onStartWalkingHUD,
  onAskAIAboutLocation,
  targetDestinationNodeId,
  lang,
}) => {
  const t = translations[lang];
  const { theme } = useTheme();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const tourPulseMarkerRef = useRef<L.Marker | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const routeHaloRef = useRef<L.Polyline | null>(null);
  const routeMarkersGroupRef = useRef<L.LayerGroup | null>(null);
  const currentTileLayerRef = useRef<L.TileLayer | null>(null);
  const campusBoundaryRef = useRef<L.Polygon | null>(null);

  const [mapMode, setMapMode] = useState<MapLayerType>('streets');
  const [activeFilter, setActiveFilter] = useState<'all' | 'academic' | 'library' | 'health' | 'services' | 'qr'>('all');
  const [accessibleOnly, setAccessibleOnly] = useState<boolean>(false);
  const [startNodeId, setStartNodeId] = useState<number>(0);
  const [destNodeId, setDestNodeId] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);

  // 3D Campus Tour State
  const [isTourActive, setIsTourActive] = useState<boolean>(false);
  const [activeTourLandmark, setActiveTourLandmark] = useState<CampusTourLandmark | null>(MKU_TOUR_LANDMARKS[0]);
  const [is3DTilt, setIs3DTilt] = useState<boolean>(false);

  // Live GPS Tracking State
  const [isLiveGpsTracking, setIsLiveGpsTracking] = useState<boolean>(false);
  const [liveUserCoords, setLiveUserCoords] = useState<{ lat: number; lng: number } | null>(externalUserPosition ?? null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [gpsWatchId, setGpsWatchId] = useState<number | null>(null);

  // Synchronize targetDestinationNodeId if passed from outside
  useEffect(() => {
    if (targetDestinationNodeId) {
      setDestNodeId(targetDestinationNodeId);
      onCalculateRoute(startNodeId, targetDestinationNodeId, accessibleOnly);
      setMobileDrawerOpen(true);
    }
  }, [targetDestinationNodeId]);

  // Live Geolocation Watcher
  const handleToggleLiveGps = () => {
    if (isLiveGpsTracking && gpsWatchId !== null) {
      navigator.geolocation.clearWatch(gpsWatchId);
      setGpsWatchId(null);
      setIsLiveGpsTracking(false);
      // Fallback to the user’s known campus location when GPS is unavailable.
      setLiveUserCoords(null);
      return;
    }

    if (!navigator.geolocation) {
      alert(lang === 'fr' ? 'La géolocalisation n’est pas supportée par votre navigateur.' : 'Geolocation is not supported by your browser.');
      return;
    }

    setIsLiveGpsTracking(true);
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLiveUserCoords(coords);
        setGpsAccuracy(Math.round(pos.coords.accuracy));
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([coords.lat, coords.lng], 18, { animate: true });
        }
      },
      (err) => {
        console.warn('Geolocation warning (simulating MKU Campus position):', err.message);
        // If real GPS is unavailable or blocked, keep the user inside the campus building area.
        setLiveUserCoords(null);
        setGpsAccuracy(null);setIsLiveGpsTracking(false);alert("GPS unavailable. Select a landmark or try again.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
    setGpsWatchId(watchId);
  };

  useEffect(() => {
    return () => {
      if (gpsWatchId !== null) {
        navigator.geolocation?.clearWatch(gpsWatchId);
      }
    };
  }, [gpsWatchId]);

  // Standard, clear, readable map tile sources
  const getTileUrl = (mode: MapLayerType) => {
    switch (mode) {
      case 'satellite':
        return {
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          attribution: '&copy; Esri, Maxar, Earthstar Geographics | MKU Campus Aerial Imagery',
          maxZoom: 19,
        };
      case 'terrain':
        return {
          url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
          attribution: '&copy; OpenStreetMap, SRTM | OpenTopoMap',
          maxZoom: 17,
        };
      case 'osm':
        return {
          url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        };
      case 'streets':
      default:
        return {
          url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          maxZoom: 19,
        };
    }
  };

  // Find nearest landmark to coordinate
  const findNearestLandmark = (lat: number, lng: number): CampusTourLandmark => {
    let bestDist = Infinity;
    let bestLandmark = MKU_TOUR_LANDMARKS[0];
    for (const lm of MKU_TOUR_LANDMARKS) {
      const d = Math.hypot(lm.latitude - lat, lm.longitude - lng);
      if (d < bestDist) {
        bestDist = d;
        bestLandmark = lm;
      }
    }
    return bestLandmark;
  };

  // 1. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const mkuCenter: [number, number] = [MKU_CAMPUS_CENTER.lat, MKU_CAMPUS_CENTER.lng];

    const map = L.map(mapContainerRef.current, {
      center: mkuCenter,
      zoom: 17,
      minZoom: 14,
      maxZoom: 19,
      zoomControl: false,
    });

    const tileInfo = getTileUrl(mapMode);
    const initialLayer = L.tileLayer(tileInfo.url, {
      maxZoom: tileInfo.maxZoom,
      attribution: tileInfo.attribution,
    }).addTo(map);
    currentTileLayerRef.current = initialLayer;

    // Zoom control top right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Scale control bottom right
    L.control.scale({ position: 'bottomright', imperial: false }).addTo(map);

    // Campus boundary outline tuned to the active school cluster around the user's exact center point.
    const campusPerimeter: [number, number][] = [
      [-1.04790, 37.08420],
      [-1.04710, 37.08720],
      [-1.04490, 37.08760],
      [-1.04370, 37.08570],
      [-1.04360, 37.08390],
      [-1.04550, 37.08300],
      [-1.04720, 37.08360],
    ];

    const boundary = L.polygon(campusPerimeter, {
      color: '#7c3aed',
      weight: 2.5,
      opacity: 0.7,
      fillColor: '#8b5cf6',
      fillOpacity: 0.05,
      dashArray: '6, 8',
    }).addTo(map);
    campusBoundaryRef.current = boundary;

    markersGroupRef.current = L.layerGroup().addTo(map);
    routeMarkersGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    // INTERACTIVE MAP CLICK LISTENER: EXPLORE ANYWHERE LIKE IN A GAME
    map.on('click', (e: L.LeafletMouseEvent) => {
      const nearest = findNearestLandmark(e.latlng.lat, e.latlng.lng);
      setActiveTourLandmark(nearest);
      setIsTourActive(true);

      // Smoothly fly camera to clicked coordinate
      map.flyTo([e.latlng.lat, e.latlng.lng], 18, { duration: 0.8 });

      // Add temporary ripple beacon at exact click spot
      if (tourPulseMarkerRef.current) {
        map.removeLayer(tourPulseMarkerRef.current);
      }
      const rippleIcon = L.divIcon({
        className: 'gps-pulse-beacon',
        html: `
          <div style="
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: rgba(124, 58, 237, 0.45);
            border: 2px solid #7c3aed;
            animation: pulse-ring 1.8s infinite;
          "></div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      const pulse = L.marker([e.latlng.lat, e.latlng.lng], { icon: rippleIcon }).addTo(map);
      tourPulseMarkerRef.current = pulse;
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Switch Tile Layers when mapMode changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (currentTileLayerRef.current) {
      map.removeLayer(currentTileLayerRef.current);
    }

    const tileInfo = getTileUrl(mapMode);
    const newLayer = L.tileLayer(tileInfo.url, {
      maxZoom: tileInfo.maxZoom,
      attribution: tileInfo.attribution,
    }).addTo(map);

    currentTileLayerRef.current = newLayer;
  }, [mapMode]);

  // 3. Render Normal, Clear, High-Contrast Building Markers & QR Pins
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = markersGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // A. Render Buildings with distinct, readable purple/custom pins
    buildings.forEach(b => {
      if (selectedBuilding?.id !== b.id && activeFilter !== 'all' && activeFilter !== 'qr') {
        if (activeFilter === 'academic' && b.category !== 'academic') return;
        if (activeFilter === 'library' && b.category !== 'library') return;
        if (activeFilter === 'health' && b.category !== 'health') return;
        if (activeFilter === 'services' && b.category !== 'services' && b.category !== 'admin') return;
      }

      const isSelected = selectedBuilding?.id === b.id;
      const palette = CATEGORY_COLORS[b.category] || CATEGORY_COLORS.academic;
      const borderColor = isSelected ? '#7c3aed' : palette.border;
      const pinScale = isSelected ? 'scale(1.18)' : 'scale(1)';

      const customIcon = L.divIcon({
        className: 'custom-campus-pin',
        html: `
          <div style="
            display: flex;
            flex-direction: column;
            align-items: center;
            transform: translate(-50%, -100%) ${pinScale};
            transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
            cursor: pointer;
            z-index: ${isSelected ? 500 : 100};
          ">
            <div style="
              background: #ffffff;
              color: #1e1035;
              border: 2.5px solid ${borderColor};
              padding: 4px 10px;
              border-radius: 12px;
              font-size: 11px;
              font-weight: 800;
              white-space: nowrap;
              box-shadow: 0 4px 14px rgba(124, 58, 237, 0.25);
              display: flex;
              align-items: center;
              gap: 5px;
            ">
              <span style="
                display: inline-block;
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: ${palette.dot};
                box-shadow: 0 0 5px ${palette.dot};
              "></span>
              <span>${b.sideName ? `${b.name} • ${b.sideName}` : (b.name.length > 24 ? b.code : b.name)}</span>
            </div>
            <div style="
              width: 0;
              height: 0;
              border-left: 6px solid transparent;
              border-right: 6px solid transparent;
              border-top: 8px solid ${borderColor};
              margin-top: -1px;
            "></div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([b.latitude, b.longitude], { icon: customIcon });

      // Rich popup with full details & quick navigation trigger
      const popupHtml = `
        <div style="font-family: inherit; font-size: 12px; min-width: 210px; padding: 4px;">
          <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; color: #7c3aed;">
            ${b.category} • ${b.code}
          </div>
          <div style="font-size: 13px; font-weight: 800; color: #1e1035; margin-top: 2px;">
            ${b.name}${b.sideName ? ` (${b.sideName})` : ''}
          </div>
          <div style="font-size: 11px; color: #6b7280; margin-top: 3px;">
            ${b.sideName ? `Side: ${b.sideName} • ` : ''}${b.floors} floors • ${b.description || ''}
          </div>
          <div style="margin-top: 8px; padding-top: 6px; border-top: 1px solid #f3e8ff; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 11px; font-weight: 600; color: #7c3aed;">
              ${b.openingHours || 'Open 07:00 - 21:00'}
            </span>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { offset: [0, -28] });

      marker.on('click', () => {
        onSelectBuilding(b);
        setMobileDrawerOpen(true);
        // Find matching tour landmark if available
        const matchingLm = MKU_TOUR_LANDMARKS.find(l => l.code === b.code || l.title.includes(b.name));
        if (matchingLm) {
          setActiveTourLandmark(matchingLm);
          setIsTourActive(true);
        }
      });

      marker.addTo(group);
    });

    // B. Render QR Positioning Beacons
    if (activeFilter === 'qr' || activeFilter === 'all') {
      qrLocations.forEach(qr => {
        const qrIcon = L.divIcon({
          className: 'qr-beacon-pin',
          html: `
            <div style="
              display: flex;
              align-items: center;
              justify-content: center;
              width: 26px;
              height: 26px;
              background: #ffffff;
              border: 2px solid #7c3aed;
              border-radius: 8px;
              box-shadow: 0 3px 10px rgba(124, 58, 237, 0.3);
              transform: translate(-50%, -50%);
              cursor: pointer;
            ">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <rect width="5" height="5" x="3" y="3" rx="1"/>
                <rect width="5" height="5" x="16" y="3" rx="1"/>
                <rect width="5" height="5" x="3" y="16" rx="1"/>
                <path d="M21 16h-3a2 2 0 0 0-2 2v3"/>
                <path d="M21 21v.01"/>
              </svg>
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        const qrMarker = L.marker([qr.latitude, qr.longitude], { icon: qrIcon });
        qrMarker.bindPopup(`
          <div style="font-family: inherit; font-size: 12px; font-weight: 700; color: #1e1035; padding: 4px;">
            <div style="color: #7c3aed; font-size: 10px; text-transform: uppercase;">QR Calibration Plaque</div>
            <div style="font-size: 13px; font-weight: 800;">${qr.name}</div>
            <div style="font-size: 11px; color: #6b7280; margin-top: 2px;">Code: <b>${qr.code}</b> (${qr.buildingName})</div>
          </div>
        `, { offset: [0, -14] });
        qrMarker.addTo(group);
      });
    }

    // C. Render Live User Position Pulse (Royal Purple & Blue Radar)
    const effectivePosition = liveUserCoords || externalUserPosition;
    if (effectivePosition) {
      const userIcon = L.divIcon({
        className: 'gps-pulse-beacon',
        html: `
          <div style="position: relative; width: 22px; height: 22px;">
            <div style="
              position: absolute;
              inset: 0;
              background: #7c3aed;
              border-radius: 50%;
              opacity: 0.4;
              animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
            "></div>
            <div style="
              position: absolute;
              inset: 3px;
              background: #7c3aed;
              border: 2.5px solid #ffffff;
              border-radius: 50%;
              box-shadow: 0 2px 10px rgba(124, 58, 237, 0.6);
            "></div>
          </div>
        `,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      L.marker([effectivePosition.lat, effectivePosition.lng], { icon: userIcon, zIndexOffset: 1000 }).addTo(group);
    }
  }, [buildings, activeFilter, selectedBuilding, qrLocations, liveUserCoords, externalUserPosition]);

  useEffect(() => {
    if (selectedBuilding && mapInstanceRef.current) {
      setActiveFilter("all");setMobileDrawerOpen(true);mapInstanceRef.current.flyTo([selectedBuilding.latitude, selectedBuilding.longitude], 18);
    }
  }, [selectedBuilding]);

  // 4. Draw Active Navigation Route with Ultra-Clear Purple/Blue Walking Line
  useEffect(() => {
    const map = mapInstanceRef.current;
    const routeMarkersGroup = routeMarkersGroupRef.current;
    if (!map) return;

    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }
    if (routeHaloRef.current) {
      map.removeLayer(routeHaloRef.current);
      routeHaloRef.current = null;
    }
    if (routeMarkersGroup) {
      routeMarkersGroup.clearLayers();
    }

    if (activeRoute && activeRoute.pathCoordinates && activeRoute.pathCoordinates.length > 0) {
      const coords = activeRoute.pathCoordinates;

      // Outer white halo border for maximum contrast
      const halo = L.polyline(coords, {
        color: '#ffffff',
        weight: 9,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
      routeHaloRef.current = halo;

      // Inner GPS navigation line (Vibrant Royal Purple)
      const polyline = L.polyline(coords, {
        color: '#7c3aed',
        weight: 5.5,
        opacity: 1,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
      routeLayerRef.current = polyline;

      // Start Marker (Green) & Destination Marker (Purple)
      if (routeMarkersGroup && coords.length >= 2) {
        const startPoint = coords[0];
        const endPoint = coords[coords.length - 1];

        // Start Pin
        const startIcon = L.divIcon({
          className: 'route-start-pin',
          html: `
            <div style="
              background: #16a34a;
              color: #ffffff;
              padding: 3px 8px;
              border-radius: 10px;
              font-size: 10px;
              font-weight: 900;
              border: 2px solid #ffffff;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
              transform: translate(-50%, -100%);
              white-space: nowrap;
            ">
              ${lang === 'fr' ? 'DÉPART' : lang === 'sw' ? 'ANZA' : 'START'}
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });
        L.marker(startPoint, { icon: startIcon }).addTo(routeMarkersGroup);

        // Destination Pin
        const destIcon = L.divIcon({
          className: 'route-dest-pin',
          html: `
            <div style="
              background: #7c3aed;
              color: #ffffff;
              padding: 3px 8px;
              border-radius: 10px;
              font-size: 10px;
              font-weight: 900;
              border: 2px solid #ffffff;
              box-shadow: 0 2px 8px rgba(124, 58, 237, 0.4);
              transform: translate(-50%, -100%);
              white-space: nowrap;
            ">
              ${lang === 'fr' ? 'ARRIVÉE' : lang === 'sw' ? 'KITUO' : 'DESTINATION'}
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });
        L.marker(endPoint, { icon: destIcon }).addTo(routeMarkersGroup);
      }

      map.fitBounds(polyline.getBounds(), { padding: [50, 50], maxZoom: 18, animate: true });
    }
  }, [activeRoute, lang]);

  const handleRouteTrigger = () => {
    onCalculateRoute(startNodeId, destNodeId, accessibleOnly);
    setMobileDrawerOpen(true);
  };

  const handleSwapStartDest = () => {
    const temp = startNodeId;
    setStartNodeId(destNodeId);
    setDestNodeId(temp);
    onCalculateRoute(destNodeId, startNodeId, accessibleOnly);
  };

  // Landmark Selection in Tour Mode
  const handleSelectTourLandmark = (landmark: CampusTourLandmark) => {
    setActiveTourLandmark(landmark);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([landmark.latitude, landmark.longitude], 18, { duration: 1.2 });
    }
  };

  const handleNavigateToTourLandmark = (landmark: CampusTourLandmark) => {
    setDestNodeId(landmark.nodeId);
    onCalculateRoute(startNodeId, landmark.nodeId, accessibleOnly);
    setIsTourActive(false);
    setMobileDrawerOpen(true);
  };

  return (
    <div className="relative w-full h-[calc(100dvh-3.5rem)] md:h-screen flex flex-col md:flex-row overflow-hidden bg-white dark:bg-[#171717] text-gray-900 dark:text-gray-100">
      
      {/* 1. MAP STAGE CANVAS */}
      <div className={`relative flex-1 h-full min-h-0 bg-gray-200 transition-transform duration-500 ${is3DTilt ? 'game-3d-card' : ''}`}>
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* TOP CONTROLS: Category Filter Bar & Map Style Switcher */}
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
          
          {/* Category Filter Pills */}
          <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 px-2 rounded-2xl bg-white/95 dark:bg-[#171717]/95 backdrop-blur-md shadow-lg border border-purple-100 dark:border-[#383838] max-w-[calc(100vw-140px)] sm:max-w-none">
            
            <button
              onClick={() => setActiveFilter('all')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                activeFilter === 'all'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#2f2f2f]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-purple-400" />
              <span>{t.allBuildings} ({buildings.length})</span>
            </button>

            <button
              onClick={() => setActiveFilter('academic')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                activeFilter === 'academic'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#2f2f2f]'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-purple-400" />
              <span>{t.academics}</span>
            </button>

            <button
              onClick={() => setActiveFilter('library')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                activeFilter === 'library'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#2f2f2f]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-400" />
              <span>{t.library}</span>
            </button>

            <button
              onClick={() => setActiveFilter('health')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                activeFilter === 'health'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#2f2f2f]'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5 text-rose-500" />
              <span>{t.medical}</span>
            </button>

            <button
              onClick={() => setActiveFilter('services')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                activeFilter === 'services'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#2f2f2f]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span>Services</span>
            </button>

            <button
              onClick={() => setActiveFilter('qr')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                activeFilter === 'qr'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-[#2f2f2f]'
              }`}
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-500" />
              <span>{t.qrBeacons}</span>
            </button>
          </div>

          {/* Right Side: Map Style & 3D Tilt Switcher */}
          <div className="pointer-events-auto flex items-center bg-white/95 dark:bg-[#171717]/95 backdrop-blur-md p-1 rounded-2xl shadow-lg border border-purple-100 dark:border-[#383838] gap-1">
            <button
              onClick={() => setIs3DTilt(!is3DTilt)}
              className={`p-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1 ${
                is3DTilt
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-purple-600'
              }`}
              title="3D Tilt Perspective Game View"
            >
              <Box className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">3D</span>
            </button>

            <button
              onClick={() => setMapMode('streets')}
              className={`p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                mapMode === 'streets'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-purple-600'
              }`}
              title="Standard Readable Street Map (Voyager)"
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.streets}</span>
            </button>

            <button
              onClick={() => setMapMode('satellite')}
              className={`p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                mapMode === 'satellite'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-purple-600'
              }`}
              title="High-Resolution Satellite"
            >
              <Satellite className="w-3.5 h-3.5 text-emerald-500" />
              <span className="hidden sm:inline">{t.satellite}</span>
            </button>
          </div>
        </div>

        {/* INTERACTIVE GUIDING POINTER ("Une interactive doigt qui dit de cliquer quelque part sur la carte") */}
        {!activeRoute && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
            <button
              onClick={() => setIsTourActive(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600/95 hover:bg-purple-700 text-white text-xs font-extrabold shadow-xl backdrop-blur-md border-2 border-amber-300 active:scale-95 transition-transform"
            >
              <span className="text-base animated-pointer">👆</span>
              <span>{t.clickAnywhereToExplore}</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            </button>
          </div>
        )}

        {/* BOTTOM FLOATING CONTROLS: Recenter, Live GPS & Campus Tour Launcher */}
        <div className="absolute bottom-20 md:bottom-6 left-3 z-10 flex flex-col gap-2 pointer-events-auto">
          <div className="flex items-center gap-2 flex-wrap">
            
            {/* Recenter Campus */}
            <button
              onClick={() => {
                if (mapInstanceRef.current) {
                  mapInstanceRef.current.setView([MKU_CAMPUS_CENTER.lat, MKU_CAMPUS_CENTER.lng], 17, { animate: true });
                }
              }}
              className="p-2.5 bg-white/95 dark:bg-[#171717]/95 backdrop-blur-md rounded-2xl shadow-lg border border-purple-100 dark:border-[#383838] text-gray-800 dark:text-gray-100 hover:bg-purple-50 dark:hover:bg-[#2f2f2f] transition-colors flex items-center gap-2 text-xs font-bold"
              title="Recenter Campus Map"
            >
              <Compass className="w-4 h-4 text-purple-600" />
              <span className="hidden sm:inline">{t.recenterMap}</span>
            </button>

            {/* Live GPS Tracker Button */}
            <button
              onClick={handleToggleLiveGps}
              className={`p-2.5 rounded-2xl shadow-lg backdrop-blur-md border text-xs font-bold transition-all flex items-center gap-2 ${
                isLiveGpsTracking
                  ? 'bg-purple-600 text-white border-purple-600 shadow-purple-500/30'
                  : 'bg-white/95 dark:bg-[#171717]/95 border-purple-100 dark:border-[#383838] text-gray-800 dark:text-gray-100 hover:bg-purple-50'
              }`}
              title="Toggle Live GPS Detection"
            >
              {isLiveGpsTracking ? <LocateFixed className="w-4 h-4 text-amber-300 animate-spin" /> : <Locate className="w-4 h-4 text-purple-600" />}
              <span>{isLiveGpsTracking ? `${t.liveGps} (${gpsAccuracy ? `${gpsAccuracy}m` : 'Active'})` : t.liveGps}</span>
            </button>

            {/* Tour Mode Toggle */}
            <button
              onClick={() => setIsTourActive(!isTourActive)}
              className={`p-2.5 rounded-2xl shadow-lg backdrop-blur-md border text-xs font-black transition-all flex items-center gap-2 ${
                isTourActive
                  ? 'bg-amber-500 text-white border-amber-400'
                  : 'bg-white/95 dark:bg-[#171717]/95 border-purple-100 dark:border-[#383838] text-gray-800 dark:text-gray-100'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">{t.campusTour}</span>
            </button>

          </div>
        </div>

        {/* MOBILE FLOATING DRAWER TRIGGER BUTTON (< md screens) */}
        <div className="md:hidden absolute bottom-20 right-3 z-10 pointer-events-auto">
          <button
            onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-purple-600 text-white font-black text-xs shadow-2xl border border-white/20 active:scale-95 transition-transform"
          >
            <Navigation className="w-4 h-4" />
            <span>{activeRoute ? `${activeRoute.estimatedMinutes} min` : t.routePlanner}</span>
            {mobileDrawerOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 2. SIDEBAR / MOBILE BOTTOM SHEET FOR ROUTE PLANNER & CAMPUS DIRECTORY */}
      <div className={`
        fixed md:relative inset-x-0 bottom-14 md:bottom-0 z-30 md:z-20
        w-full md:w-96 lg:w-[420px] 
        bg-white dark:bg-[#171717] 
        border-t md:border-t-0 md:border-l border-purple-100 dark:border-[#383838] 
        shadow-2xl flex flex-col 
        transition-all duration-300 ease-in-out
        ${mobileDrawerOpen ? 'max-h-[75vh] h-[75vh]' : 'max-h-0 md:max-h-full md:h-full overflow-hidden md:overflow-visible'}
      `}>
        
        {/* Mobile Pull Handle */}
        <div 
          onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
          className="md:hidden flex flex-col items-center py-2 bg-purple-50/50 dark:bg-[#212121] cursor-pointer border-b border-purple-100 dark:border-[#383838]"
        >
          <div className="w-10 h-1 rounded-full bg-purple-300 dark:bg-[#525252]" />
          <div className="flex items-center justify-between w-full px-4 pt-1">
            <span className="text-[11px] font-bold text-purple-900 dark:text-purple-300">
              {t.routePlanner} & Directory
            </span>
            <button className="text-xs font-black text-purple-600 dark:text-white">
              {mobileDrawerOpen ? 'Minimize' : 'Expand'}
            </button>
          </div>
        </div>

        {/* Inner Scrollable Container */}
        <div className="flex-1 overflow-y-auto">
          
          {/* Header Route Planner Form */}
          <div className="p-4 border-b border-purple-100 dark:border-[#383838] bg-purple-50/30 dark:bg-[#212121]/80">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold shadow-xs">
                  <Navigation className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-extrabold text-sm text-gray-900 dark:text-white">Route preview (unverified paths)</h2>
                  <p className="text-[10px] font-medium text-purple-700 dark:text-purple-300">Stored map data; verify paths and entrances on site.</p>
                </div>
              </div>
              
              {activeRoute && (
                <button
                  onClick={onClearRoute}
                  className="text-xs text-gray-500 hover:text-red-600 dark:text-gray-400 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-[#2f2f2f]"
                  title={t.clearRoute}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Start & Destination Selectors */}
            <div className="space-y-2">
              
              {/* Start Node Input */}
              <div className="flex items-center gap-2 bg-white dark:bg-[#2f2f2f] p-2.5 rounded-xl border border-purple-100 dark:border-[#383838] shadow-2xs">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 ml-1" />
                <div className="flex-1 min-w-0">
                  <label className="text-[9px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
                    {t.from}
                  </label>
                  <select
                    value={startNodeId}
                    onChange={e => {
                      const val = Number(e.target.value);
                      setStartNodeId(val);
                      onCalculateRoute(val, destNodeId, accessibleOnly);
                    }}
                    className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white outline-none cursor-pointer truncate"
                  >
                    <option value={0}>Choose starting landmark</option>
                    <optgroup label="Campus Gates & Landmarks">
                      <option value={1}>Main Gate (Gate A) - General Kago Rd</option>
                      <option value={5}>Central Campus Fountain (Roundabout)</option>
                      <option value={31}>Pedestrian Gate B (Town Side)</option>
                      <option value={40}>Botanical Garden Gazebo & Wi-Fi</option>
                      <option value={2}>South Boulevard Walkway</option>
                    </optgroup>
                    <optgroup label="Building Entrances">
                      <option value={4}>Alumni Plaza Administration Tower</option>
                      <option value={3}>Dr. William S. Ruto Academic Library</option>
                      <option value={6}>Block A (Computing & Informatics)</option>
                      <option value={7}>Block B (Business & Economics)</option>
                      <option value={9}>Block C (Engineering & Pure Sciences)</option>
                      <option value={34}>School of Pharmacy (Block D)</option>
                      <option value={36}>School of Medicine & Health Sciences</option>
                      <option value={38}>School of Education (Block E)</option>
                      <option value={24}>ICT Innovation & AI Center</option>
                      <option value={26}>Student Centre & Cafeteria</option>
                      <option value={25}>MKU Health Centre & Clinic</option>
                      <option value={39}>University Chapel Sanctuary</option>
                      <option value={28}>Graduation Pavilion</option>
                      <option value={29}>Sports Grounds & Stadium</option>
                      <option value={30}>Student Hostels Complex</option>
                    </optgroup>
                  </select>
                </div>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center -my-1">
                <button
                  onClick={handleSwapStartDest}
                  className="w-6 h-6 rounded-full bg-purple-100 dark:bg-[#2f2f2f] border border-purple-200 dark:border-[#424242] flex items-center justify-center text-purple-700 dark:text-purple-300 hover:bg-purple-200 transition-colors z-10"
                  title="Swap Start and Destination"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>

              {/* Destination Node Input */}
              <div className="flex items-center gap-2 bg-white dark:bg-[#2f2f2f] p-2.5 rounded-xl border border-purple-100 dark:border-[#383838] shadow-2xs">
                <div className="w-2.5 h-2.5 rounded-full bg-purple-600 shrink-0 ml-1" />
                <div className="flex-1 min-w-0">
                  <label className="text-[9px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
                    {t.to}
                  </label>
                  <select
                    value={destNodeId}
                    onChange={e => {
                      const val = Number(e.target.value);
                      setDestNodeId(val);
                      onCalculateRoute(startNodeId, val, accessibleOnly);
                    }}
                    className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white outline-none cursor-pointer truncate"
                  >
                    <option value={0}>Choose destination</option>
                    <optgroup label="Lecture Rooms & Laboratories">
                      <option value={21}>Block C — Room 204 (Advanced Software Lab)</option>
                      <option value={15}>Block A — Cisco & Networking Lab 1</option>
                      <option value={16}>Block A — Room 201 (Lecture Hall)</option>
                      <option value={17}>Block A — Room 305 (Seminar Room)</option>
                      <option value={18}>Block B — Room 102 (Microeconomics Hall)</option>
                      <option value={19}>Block B — Room 205 (Analytics Lab)</option>
                      <option value={22}>Block C — Room 101 (Physics Lab)</option>
                      <option value={23}>Block C — Room 302 (Embedded Systems)</option>
                      <option value={35}>Block D — Pharmacology Lab D2</option>
                      <option value={37}>Medical School — Anatomy Dissection Theatre</option>
                      <option value={13}>Library — 2nd Floor E-Resource Hub</option>
                      <option value={14}>Library — 3rd Floor Thesis Defense</option>
                      <option value={24}>ICT Center — AI & Robotics Lab</option>
                    </optgroup>
                    <optgroup label="Campus Buildings & Facilities">
                      <option value={3}>Dr. William S. Ruto Academic Library</option>
                      <option value={4}>Alumni Plaza (Administration Tower)</option>
                      <option value={6}>Block A (Computing & Informatics)</option>
                      <option value={7}>Block B (Business & Economics)</option>
                      <option value={9}>Block C (Engineering & Science Complex)</option>
                      <option value={34}>School of Pharmacy (Block D)</option>
                      <option value={36}>School of Medicine & Health Sciences</option>
                      <option value={38}>School of Education (Block E)</option>
                      <option value={26}>Student Centre & Cafeteria</option>
                      <option value={25}>Health Centre & Clinic</option>
                      <option value={39}>University Chapel</option>
                      <option value={40}>Botanical Garden & Pergolas</option>
                      <option value={28}>Graduation Pavilion</option>
                      <option value={29}>Sports Grounds & Stadium</option>
                      <option value={30}>Student Hostels Complex</option>
                    </optgroup>
                  </select>
                </div>
              </div>

            </div>

            {/* Options: Wheelchair Accessible & Find Route Button */}
            <div className="mt-3 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accessibleOnly}
                  onChange={e => {
                    setAccessibleOnly(e.target.checked);
                    onCalculateRoute(startNodeId, destNodeId, e.target.checked);
                  }}
                  className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <Accessibility className="w-3.5 h-3.5 text-purple-600" />
                <span>{t.accessibleRoute}</span>
              </label>

              <button
                onClick={handleRouteTrigger}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black transition-all shadow-xs flex items-center gap-1.5"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{t.startNavigation}</span>
              </button>
            </div>
          </div>

          {/* Route Details Card */}
          {activeRoute && activeRoute.success && (
            <div className="p-4 bg-purple-50 dark:bg-[#252525] border-b border-purple-100 dark:border-[#383838]">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-purple-700 dark:text-purple-300">
                    {activeRoute.estimatedMinutes} <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">{t.minutes}</span>
                  </span>
                  <span className="text-xs text-gray-400 font-medium">•</span>
                  <span className="text-xs font-extrabold text-gray-900 dark:text-white">
                    {activeRoute.distanceMeters} {t.meters}
                  </span>
                  <span className="text-xs text-gray-400 font-medium">•</span>
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                    ~{Math.round(activeRoute.distanceMeters * 1.3)} steps
                  </span>
                </div>
              </div>

              {/* Launch Live Turn-by-Turn Walk HUD Button */}
              <button
                onClick={onStartWalkingHUD}
                className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Footprints className="w-4 h-4 text-amber-300" />
                <span>{t.startHudMode}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          )}

          {/* Step-by-Step Instructions List */}
          {activeRoute && activeRoute.instructions.length > 0 && (
            <div className="p-4 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {t.stepByStepDirections} ({activeRoute.instructions.length})
              </h3>

              <div className="space-y-2">
                {activeRoute.instructions.map((inst, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-2.5 rounded-xl bg-white dark:bg-[#2f2f2f] border border-purple-100 dark:border-[#383838] transition-colors"
                  >
                    <div className="w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5 shadow-xs">
                      {inst.step}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-gray-900 dark:text-white leading-snug">
                        {inst.text}
                      </p>
                      {inst.distanceMeters > 0 && (
                        <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                          {inst.distanceMeters} {t.meters}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Selected Building Details */}
          {selectedBuilding && !activeRoute && (
            <div className="p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wider bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-800">
                  {selectedBuilding.category}
                </span>
                <span className="text-xs font-bold text-gray-600 dark:text-gray-400">
                  {selectedBuilding.floors} {selectedBuilding.floors === 1 ? 'Floor' : 'Floors'}
                </span>
              </div>

              <div>
                <div className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                  {selectedBuilding.code}
                </div>
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white leading-tight">
                  {selectedBuilding.name}{selectedBuilding.sideName ? ` (${selectedBuilding.sideName})` : ''}
                </h3>
                {selectedBuilding.sideName && (
                  <p className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-300 mt-1">
                    Side: {selectedBuilding.sideName}
                  </p>
                )}
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                  {selectedBuilding.description}
                </p>
              </div>

              {selectedBuilding.openingHours && (
                <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 bg-purple-50/50 dark:bg-[#2f2f2f] p-2.5 rounded-xl border border-purple-100 dark:border-[#383838]">
                  <Clock className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="font-semibold">{selectedBuilding.openingHours}</span>
                </div>
              )}

              {/* Quick Actions */}
              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => {
                    const bNode = nodes.find(n => n.buildingId === selectedBuilding.id);
                    if(!bNode){alert("No verified route entrance for this building. Use its map pin.");return;}
                    setDestNodeId(bNode.id);
                    onCalculateRoute(startNodeId, bNode.id, accessibleOnly);
                  }}
                  className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow-md transition-colors"
                >
                  <Footprints className="w-4 h-4 text-amber-300" />
                  {t.startNavigation}
                </button>

                <button
                  onClick={() => onAskAIAboutLocation(selectedBuilding.name)}
                  className="w-full py-2 bg-purple-50 dark:bg-[#2f2f2f] hover:bg-purple-100 dark:hover:bg-[#383838] text-purple-700 dark:text-purple-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-purple-200 dark:border-[#383838]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  {t.askAboutLocation}
                </button>
              </div>
            </div>
          )}

          {/* Directory List of All MKU Buildings */}
          {!selectedBuilding && !activeRoute && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {t.buildingDirectory} ({buildings.length})
                </h3>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-white dark:bg-[#2f2f2f] border border-purple-100 dark:border-[#383838] rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>

              <div className="space-y-2 mt-2">
                {buildings
                  .filter(b => {
                    if (!searchQuery) return true;
                    const q = searchQuery.toLowerCase();
                    return b.name.toLowerCase().includes(q) || b.code.toLowerCase().includes(q);
                  })
                  .map(b => {
                    const palette = CATEGORY_COLORS[b.category] || CATEGORY_COLORS.academic;
                    return (
                      <div
                        key={b.id}
                        onClick={() => {
                          onSelectBuilding(b);
                          if (mapInstanceRef.current) {
                            mapInstanceRef.current.setView([b.latitude, b.longitude], 18, { animate: true });
                          }
                        }}
                        className="p-2.5 rounded-xl bg-white dark:bg-[#2f2f2f] border border-purple-100 dark:border-[#383838] hover:border-purple-400 dark:hover:border-purple-500 cursor-pointer transition-all flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            style={{ borderColor: palette.border }}
                            className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-[#383838] text-purple-900 dark:text-purple-200 font-black text-[11px] flex items-center justify-center shrink-0 border-2"
                          >
                            {b.code.substring(0, 4)}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-gray-900 dark:text-white leading-snug group-hover:text-purple-600 transition-colors">
                              {b.name}{b.sideName ? ` (${b.sideName})` : ''}
                            </h4>
                            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold">
                              {(b.category || 'academic').toUpperCase()} • {b.sideName ? `Side ${b.sideName} • ` : ''}{b.floors} {b.floors === 1 ? (t.floor || 'Floor') : (t.floors || 'Floors')}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={e => {
                            e.stopPropagation();
                            const bNode = nodes.find(n => n.buildingId === b.id);
                            if(!bNode){alert("No verified route entrance for this building. Use its map pin.");return;}
                    setDestNodeId(bNode.id);
                            onCalculateRoute(startNodeId, bNode.id, accessibleOnly);
                          }}
                          className="p-2 rounded-xl bg-purple-50 dark:bg-[#383838] text-purple-700 dark:text-purple-300 hover:bg-purple-600 hover:text-white text-xs font-bold transition-colors"
                          title={t.startNavigation}
                        >
                          <Footprints className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

        </div>

      </div>

      {/* 3. INTERACTIVE 3D CAMPUS TOUR OVERLAY HUD */}
      <CampusTourOverlay
        isOpen={isTourActive}
        onClose={() => setIsTourActive(false)}
        activeLandmark={activeTourLandmark}
        onSelectLandmark={handleSelectTourLandmark}
        onNavigateToLandmark={handleNavigateToTourLandmark}
        lang={lang}
      />

    </div>
  );
};

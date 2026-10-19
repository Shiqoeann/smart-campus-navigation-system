import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Compass,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  X,
  MapPin,
  Building2,
  GraduationCap,
  BookOpen,
  Award,
  Layers,
  HelpCircle,
  Footprints,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { Building, CampusTourLandmark } from '../types';
import { translations, Language } from '../i18n';

// Real Mount Kenya University Main Campus Highlights & Stories
export const MKU_TOUR_LANDMARKS: CampusTourLandmark[] = [
  {
    id: 1,
    title: 'Main Gate (Gate A) - General Kago Road',
    code: 'GATE-A',
    category: 'gate',
    latitude: -1.04655,
    longitude: 37.08059,
    nodeId: 1,
    story: 'The primary gateway into Mount Kenya University Main Campus along General Kago Road. Features 24/7 security turnstiles, visitor accreditation kiosks, and initial campus orientation maps.',
    funFact: 'Over 12,000 students and staff pass through Gate A daily, making it the most active entrance in Thika.',
    highlightRooms: ['Security Command Desk', 'Visitor Registration Kiosk', 'Campus Welcome Center'],
    audioGuideText: 'Welcome to Mount Kenya University Main Campus Gate A. This is the main entrance on General Kago Road connecting you to all faculties and administrative offices.',
    floors: 1,
    icon: 'gate',
  },
  {
    id: 2,
    title: "Alumni Plaza & Chancellor's Tower",
    code: 'ADMIN',
    category: 'admin',
    latitude: -1.04565,
    longitude: 37.08132,
    nodeId: 2,
    story: 'The premier 6-storey administrative headquarters housing the Office of the Chancellor, Vice Chancellor, Academic Registrar, Admissions, and Student Finance Directorate.',
    funFact: "The top floor of Chancellor's Tower provides a panoramic 360-degree view of Mount Kenya peak on clear mornings.",
    highlightRooms: ['Vice Chancellor Suite', 'Finance & Cashier Hall', 'Admissions Directorate', 'Council Boardroom'],
    audioGuideText: "This is Chancellor's Tower and Alumni Plaza, the central administrative hub of Mount Kenya University.",
    floors: 6,
    icon: 'admin',
  },
  {
    id: 3,
    title: 'Dr. William S. Ruto Academic Library',
    code: 'LIB',
    category: 'library',
    latitude: -1.04505,
    longitude: 37.08092,
    nodeId: 5,
    story: 'An ultra-modern 4-storey learning sanctuary containing over 150,000 physical volumes, 24/7 digital repository terminals, silent research carrels, and post-graduate thesis wings.',
    funFact: 'Features an automated RFID book return system and a dedicated 120-seat high-speed multimedia e-learning laboratory.',
    highlightRooms: ['E-Resource Laboratory', 'Post-Graduate Research Wing', 'Silent Reading Carrels (Floor 3)', 'RFID Circulation Desk'],
    audioGuideText: 'You are now at the Academic Library, a 4-storey repository of knowledge offering quiet study spaces and digital archives.',
    floors: 4,
    icon: 'library',
  },
  {
    id: 4,
    title: 'Block A (School of Computing & Informatics)',
    code: 'BLOCK-A',
    category: 'academic',
    latitude: -1.04425,
    longitude: 37.08152,
    nodeId: 7,
    story: 'The tech epicenter of MKU! Houses state-of-the-art computer labs, the Cisco Networking Academy, software engineering incubators, and lecture halls 101 to 305.',
    funFact: 'Students in Block A have developed multiple award-winning mobile apps and AI navigation solutions for East Africa.',
    highlightRooms: ['Cisco Networking Lab (Room 102)', 'Software Engineering Incubator', 'Lecture Amphitheater 301', 'Cybersecurity Wing'],
    audioGuideText: 'Block A is the School of Computing and Informatics, home to cutting-edge coding labs and software innovation suites.',
    floors: 4,
    icon: 'computing',
  },
  {
    id: 5,
    title: 'Block C (Engineering & Pure Sciences Complex)',
    code: 'BLOCK-C',
    category: 'academic',
    latitude: -1.04335,
    longitude: 37.08192,
    nodeId: 10,
    story: 'A massive 4-storey science and engineering complex housing Room 204 Advanced Software Lab, robotics workshops, organic chemistry suites, and biomedical tech facilities.',
    funFact: 'Room 204 in Block C is known as the highest-capacity programming lab on campus with dedicated dual-monitor workstations.',
    highlightRooms: ['Room 204 (Advanced Computing Lab)', 'Robotics Testing Suite', 'Biomedical Engineering Workshop', 'Physics & Chemistry Labs'],
    audioGuideText: 'Block C houses Engineering, Pure Sciences, and the renowned Room 204 computing laboratory.',
    floors: 4,
    icon: 'engineering',
  },
  {
    id: 6,
    title: 'ICT Innovation & AI Centre (M-Lab)',
    code: 'ICT-CTR',
    category: 'services',
    latitude: -1.04455,
    longitude: 37.08282,
    nodeId: 12,
    story: 'The campus technology hub equipped with high-performance GPU AI clusters, gigabit fiber network operations center (NOC), and 24/7 IT student helpdesk.',
    funFact: 'Equipped with virtual reality headsets, IoT sensor kits, and cloud servers for student startup incubations.',
    highlightRooms: ['GPU AI Research Lab', 'Campus Fiber NOC', 'Student Startup Incubator', '24/7 Hardware Support Desk'],
    audioGuideText: 'The ICT Innovation Centre powers the campus digital infrastructure, AI research, and tech startup mentoring.',
    floors: 2,
    icon: 'tech',
  },
  {
    id: 7,
    title: 'School of Medicine & Health Sciences',
    code: 'MED-CTR',
    category: 'health',
    latitude: -1.04370,
    longitude: 37.08290,
    nodeId: 14,
    story: 'Recognized medical training facility with human anatomy laboratories, clinical pharmacy dispensaries, nursing skills demo wards, and medical research wings.',
    funFact: 'Accredited by the Kenya Medical Practitioners and Dentists Council for top-tier medical education.',
    highlightRooms: ['Clinical Simulation Ward', 'Anatomy Dissection Laboratory', 'Pharmacy Formulation Lab', 'Public Health Lecture Hall'],
    audioGuideText: 'The School of Medicine trains doctors, nurses, and pharmacists with high-tech simulation wards and anatomy laboratories.',
    floors: 3,
    icon: 'health',
  },
  {
    id: 8,
    title: 'Graduation Pavilion & Sports Complex',
    code: 'SPORTS',
    category: 'sports',
    latitude: -1.04330,
    longitude: 37.08170,
    nodeId: 16,
    story: 'The grand outdoor complex hosting annual graduation ceremonies, inter-university football championships, basketball leagues, and campus cultural festivals.',
    funFact: 'Has hosted over 25 national graduation ceremonies, celebrating tens of thousands of graduates across the continent.',
    highlightRooms: ['Main Pavilion Grandstand', 'Basketball Court & Arena', 'Indoor Badminton Court', 'Athletics Track'],
    audioGuideText: 'The Graduation Pavilion and Sports Complex is the heart of MKU campus spirit, sporting tournaments, and graduation ceremonies.',
    floors: 1,
    icon: 'sports',
  },
];

interface CampusTourOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  activeLandmark: CampusTourLandmark | null;
  onSelectLandmark: (landmark: CampusTourLandmark) => void;
  onNavigateToLandmark: (landmark: CampusTourLandmark) => void;
  lang: Language;
}

export const CampusTourOverlay: React.FC<CampusTourOverlayProps> = ({
  isOpen,
  onClose,
  activeLandmark,
  onSelectLandmark,
  onNavigateToLandmark,
  lang,
}) => {
  const t = translations[lang];
  const [isPlayingAutoTour, setIsPlayingAutoTour] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [discoveredIds, setDiscoveredIds] = useState<number[]>([1]);

  const currentLandmark = activeLandmark || MKU_TOUR_LANDMARKS[0];
  const currentIndex = MKU_TOUR_LANDMARKS.findIndex(l => l.id === currentLandmark.id);

  // Track discovered landmarks
  useEffect(() => {
    if (currentLandmark && !discoveredIds.includes(currentLandmark.id)) {
      setDiscoveredIds(prev => [...prev, currentLandmark.id]);
    }
  }, [currentLandmark]);

  // Voice Narration using Web Speech API
  const handleToggleVoice = () => {
    if (isAudioPlaying) {
      window.speechSynthesis?.cancel();
      setIsAudioPlaying(false);
      return;
    }

    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    const utteranceText = `${currentLandmark.title}. ${currentLandmark.story} Fun Fact: ${currentLandmark.funFact}`;
    const utterance = new SpeechSynthesisUtterance(utteranceText);
    
    // Choose appropriate voice language
    if (lang === 'fr') {
      utterance.lang = 'fr-FR';
    } else if (lang === 'sw') {
      utterance.lang = 'sw-KE';
    } else {
      utterance.lang = 'en-US';
    }

    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onend = () => setIsAudioPlaying(false);
    utterance.onerror = () => setIsAudioPlaying(false);

    window.speechSynthesis.speak(utterance);
    setIsAudioPlaying(true);
  };

  // Stop voice when unmounting or changing landmark
  useEffect(() => {
    if (window.speechSynthesis && isAudioPlaying) {
      window.speechSynthesis.cancel();
      setIsAudioPlaying(false);
    }
  }, [currentLandmark.id]);

  // Auto Tour Timer
  useEffect(() => {
    let timer: any;
    if (isPlayingAutoTour && isOpen) {
      timer = setInterval(() => {
        const nextIdx = (currentIndex + 1) % MKU_TOUR_LANDMARKS.length;
        onSelectLandmark(MKU_TOUR_LANDMARKS[nextIdx]);
      }, 7000);
    }
    return () => clearInterval(timer);
  }, [isPlayingAutoTour, currentIndex, isOpen]);

  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % MKU_TOUR_LANDMARKS.length;
    onSelectLandmark(MKU_TOUR_LANDMARKS[nextIdx]);
  };

  const handlePrev = () => {
    const prevIdx = (currentIndex - 1 + MKU_TOUR_LANDMARKS.length) % MKU_TOUR_LANDMARKS.length;
    onSelectLandmark(MKU_TOUR_LANDMARKS[prevIdx]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[1100] p-4 sm:p-6 pointer-events-none flex justify-center">
      
      {/* 3D GAME DISCOVERY HUD CARD */}
      <div className="w-full max-w-xl bg-white/95 dark:bg-[#171717]/95 backdrop-blur-xl border-2 border-purple-300 dark:border-purple-600 rounded-3xl shadow-2xl p-5 sm:p-6 pointer-events-auto discovery-popup-anim text-gray-900 dark:text-white space-y-4 relative overflow-hidden">
        
        {/* Top Gold Game Accent Banner */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-purple-600 via-amber-400 to-purple-600"></div>

        {/* Header with Game Badge and Close */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-extrabold text-[11px] uppercase tracking-wider border border-purple-200 dark:border-purple-700">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{t.locationDiscovered}</span>
            </span>

            <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
              {discoveredIds.length}/{MKU_TOUR_LANDMARKS.length} {lang === 'fr' ? 'Découverts' : lang === 'sw' ? 'Yaliyovumbuliwa' : 'Discovered'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleToggleVoice}
              className={`p-2 rounded-xl border transition-all flex items-center gap-1 text-xs font-bold ${
                isAudioPlaying
                  ? 'bg-purple-600 text-white border-purple-600 animate-pulse'
                  : 'bg-purple-50 dark:bg-[#252525] text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800'
              }`}
              title={isAudioPlaying ? t.stopAudio : t.listenAudio}
            >
              {isAudioPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{isAudioPlaying ? t.stopAudio : t.listenAudio}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Landmark Title & Category */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
              {currentLandmark.code}
            </span>
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
              {currentLandmark.floors} {t.floors} • {currentLandmark.category.toUpperCase()}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-gray-900 dark:text-white">
            {currentLandmark.title}
          </h2>
        </div>

        {/* Story description */}
        <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {currentLandmark.story}
        </p>

        {/* Fun Fact Game Card */}
        <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-start gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 flex items-center justify-center shrink-0 mt-0.5">
            <Award className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 dark:text-amber-300">
              {lang === 'fr' ? 'Le saviez-vous ?' : lang === 'sw' ? 'Ukweli wa Kushangaza' : 'Campus Secret / Fun Fact'}
            </span>
            <p className="text-xs text-amber-950 dark:text-amber-200/90 font-medium">
              {currentLandmark.funFact}
            </p>
          </div>
        </div>

        {/* Key Facilities / Rooms Tag Pills */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400 block">
            {lang === 'fr' ? 'Salles & Pôles Clés' : lang === 'sw' ? 'Vyumba na Maabara Muhimu' : 'Key Rooms & Facilities'}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {currentLandmark.highlightRooms.map((rm, idx) => (
              <span
                key={idx}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-[#252525] text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-[#383838]"
              >
                {rm}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Interactive Controls */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-purple-100 dark:border-[#2f2f2f]">
          
          {/* Stepper Controls */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-start">
            <button
              onClick={handlePrev}
              className="p-2 rounded-xl bg-purple-50 dark:bg-[#252525] hover:bg-purple-100 text-purple-700 dark:text-purple-300 font-bold text-xs transition-colors flex items-center gap-1 border border-purple-200 dark:border-purple-800"
              title={t.previousLandmark}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs">{t.previousLandmark ? t.previousLandmark.split(' ')[0] : 'Préc.'}</span>
            </button>

            <button
              onClick={() => setIsPlayingAutoTour(!isPlayingAutoTour)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                isPlayingAutoTour
                  ? 'bg-amber-500 text-white animate-pulse'
                  : 'bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-200'
              }`}
            >
              {isPlayingAutoTour ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlayingAutoTour ? 'Pause Tour' : t.autoTour}</span>
            </button>

            <button
              onClick={handleNext}
              className="p-2 rounded-xl bg-purple-50 dark:bg-[#252525] hover:bg-purple-100 text-purple-700 dark:text-purple-300 font-bold text-xs transition-colors flex items-center gap-1 border border-purple-200 dark:border-purple-800"
              title={t.nextLandmark}
            >
              <span className="text-xs">{t.nextLandmark ? t.nextLandmark.split(' ')[0] : 'Suiv.'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Navigate Action */}
          <button
            onClick={() => onNavigateToLandmark(currentLandmark)}
            className="w-full sm:w-auto py-2.5 px-5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Compass className="w-4 h-4" />
            <span>{lang === 'fr' ? 'M’y emmener (Itinéraire)' : lang === 'sw' ? 'Nipeleke Hapa' : 'Take Me Here'}</span>
          </button>

        </div>

      </div>

    </div>
  );
};

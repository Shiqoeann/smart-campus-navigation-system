import React, { useState } from 'react';
import {
  QrCode,
  MapPin,
  Compass,
  CheckCircle2,
  X,
  Camera,
  ArrowRight,
} from 'lucide-react';
import { QRLocation } from '../types';
import { translations, Language } from '../i18n';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  qrLocations: QRLocation[];
  onSelectQRLocation: (qr: QRLocation) => void;
  onNavigateToNextClassFromQR: (qr: QRLocation) => void;
  lang: Language;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  qrLocations,
  onSelectQRLocation,
  onNavigateToNextClassFromQR,
  lang,
}) => {
  const t = translations[lang];
  const [detectedQR, setDetectedQR] = useState<QRLocation | null>(null);

  if (!isOpen) return null;

  const handlePickPreset = (qr: QRLocation) => {
    setDetectedQR(qr);
    onSelectQRLocation(qr);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[#ffffff] dark:bg-[#171717] rounded-3xl max-w-lg w-full shadow-2xl border border-[#e5e5e5] dark:border-[#383838] overflow-hidden flex flex-col max-h-[90vh] text-[#0d0d0d] dark:text-[#f9f9f9]">
        
        {/* Header */}
        <div className="p-5 border-b border-[#e5e5e5] dark:border-[#383838] flex items-center justify-between bg-[#f9f9f9] dark:bg-[#212121]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] flex items-center justify-center font-bold shadow-xs">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#0d0d0d] dark:text-white">{t.scanQr}</h2>
              <p className="text-xs text-[#8e8e8e]">{t.scanQrInstruction}</p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white rounded-full hover:bg-[#e5e5e5] dark:hover:bg-[#2f2f2f] transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          
          {/* DETECTED LOCATION RESULT */}
          {detectedQR ? (
            <div className="bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] p-5 rounded-3xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] flex items-center justify-center shrink-0 shadow-xs">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-blue-500">
                    Location Synchronized
                  </span>
                  <h3 className="font-extrabold text-base text-[#0d0d0d] dark:text-white">
                    {detectedQR.name}
                  </h3>
                  <p className="text-xs text-[#8e8e8e]">
                    Plaque: <b>{detectedQR.code}</b> ({detectedQR.buildingName})
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => {
                    onNavigateToNextClassFromQR(detectedQR);
                    onClose();
                  }}
                  className="w-full py-3 bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] rounded-xl font-black text-xs shadow-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Compass className="w-4 h-4" />
                  <span>{t.navigateToNextClass}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    onSelectQRLocation(detectedQR);
                    onClose();
                  }}
                  className="w-full py-2.5 bg-[#ffffff] dark:bg-[#2f2f2f] hover:bg-[#f4f4f4] dark:hover:bg-[#383838] text-[#0d0d0d] dark:text-white rounded-xl font-bold text-xs border border-[#e5e5e5] dark:border-[#424242] transition-colors"
                >
                  {t.viewOnMap}
                </button>
              </div>
            </div>
          ) : (
            /* SIMULATED CAMERA VIEWFINDER */
            <div className="relative aspect-video rounded-3xl bg-[#0d0d0d] dark:bg-[#111111] overflow-hidden flex flex-col items-center justify-center border border-[#e5e5e5] dark:border-[#383838] shadow-inner group">
              <div className="w-40 h-40 border-2 border-dashed border-white/60 dark:border-white/40 rounded-2xl flex items-center justify-center relative">
                <div className="w-full h-0.5 bg-blue-500 shadow-md shadow-blue-500/50 absolute top-1/2 -translate-y-1/2 animate-pulse" />
                <Camera className="w-8 h-8 text-white/40" />
              </div>
              <p className="text-xs text-white/70 font-semibold mt-3 text-center px-4">
                Point camera at the campus QR Plaque near doors & pillars
              </p>
            </div>
          )}

          {/* SIMULATED PRESET QR BEACONS */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-black uppercase text-[#8e8e8e] tracking-wider">
              {t.simulateQr}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {qrLocations.map(qr => (
                <button
                  key={qr.id}
                  onClick={() => handlePickPreset(qr)}
                  className={`p-3 rounded-2xl border text-left transition-all flex items-start gap-2.5 ${
                    detectedQR?.id === qr.id
                      ? 'bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] border-transparent shadow-xs'
                      : 'bg-[#f9f9f9] dark:bg-[#212121] text-[#0d0d0d] dark:text-white border-[#e5e5e5] dark:border-[#383838] hover:border-[#0d0d0d] dark:hover:border-white'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="font-extrabold text-xs block truncate">
                      {qr.name}
                    </span>
                    <span className={`text-[10px] block ${detectedQR?.id === qr.id ? 'opacity-80' : 'text-[#8e8e8e]'}`}>
                      {qr.code} • {qr.buildingName}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

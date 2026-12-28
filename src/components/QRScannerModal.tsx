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

  const [code,setCode]=useState(''),[error,setError]=useState('');
  if (!isOpen) return null;
  const resolve=(value:string)=>{
    const qr=qrLocations.find(q=>q.code.toLowerCase()===value.trim().toLowerCase());
    if(!qr){setError('This code is not registered in the campus directory.');return;}
    setError('');setDetectedQR(qr);onSelectQRLocation(qr);
  };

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
                    Selected directory landmark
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
            <div className="border rounded-2xl p-4 space-y-3">
              <p className="text-sm">Scan a photo of a registered campus QR label, or enter the code printed on it.</p>
              <label className="block text-sm font-semibold">QR photo<input className="block mt-2 w-full" type="file" accept="image/*" capture="environment" onChange={async e=>{
                const file=e.target.files?.[0];if(!file)return;
                try{const Detector=(globalThis as any).BarcodeDetector;
                  if(!Detector){setError('QR photo detection is unavailable on this browser. Enter the printed code instead.');return;}
                  const image=await createImageBitmap(file);try{const codes=await new Detector({formats:['qr_code']}).detect(image);if(codes.length!==1){setError('Take a clear photo containing one QR code.');return;}resolve(codes[0].rawValue);}finally{image.close();}
                }catch{setError('Unable to read this QR photo. Enter the code manually.');}
              }}/></label>
              <form className="flex gap-2" onSubmit={e=>{e.preventDefault();resolve(code);}}><input className="border rounded-lg p-2 flex-1 min-w-0" placeholder="Registered QR code" value={code} onChange={e=>setCode(e.target.value)}/><button className="bg-purple-700 text-white rounded-lg px-3">Find</button></form>
              {error&&<p className="text-sm text-red-600" role="alert">{error}</p>}
            </div>
          )}

          {/* SIMULATED PRESET QR BEACONS */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-black uppercase text-[#8e8e8e] tracking-wider">
              Choose a demo landmark (not live GPS)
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

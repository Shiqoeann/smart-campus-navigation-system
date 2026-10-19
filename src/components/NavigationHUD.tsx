import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Compass,
  Volume2,
  VolumeX,
  X,
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  Footprints,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { NavigationRoute } from '../types';
import { translations, Language } from '../i18n';

interface NavigationHUDProps {
  isOpen: boolean;
  onClose: () => void;
  route: NavigationRoute | null;
  destinationName: string;
  lang: Language;
}

export const NavigationHUD: React.FC<NavigationHUDProps> = ({
  isOpen,
  onClose,
  route,
  destinationName,
  lang,
}) => {
  const t = translations[lang];
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [hasArrived, setHasArrived] = useState<boolean>(false);

  const instructions = route?.instructions || [];
  const currentStep = instructions[currentStepIndex];

  // Speak step instruction when changing step
  useEffect(() => {
    if (isOpen && currentStep && voiceEnabled && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(currentStep.text);
        utterance.rate = 1.0;
        utterance.lang = lang === 'sw' ? 'sw' : 'en-US';
        window.speechSynthesis.speak(utterance);
      } catch (e) {}
    }
  }, [currentStepIndex, isOpen, voiceEnabled, lang]);

  if (!isOpen || !route) return null;

  const handleNextStep = () => {
    if (currentStepIndex < instructions.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      setHasArrived(true);
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {}
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
      setHasArrived(false);
    }
  };

  const getStepIcon = (type?: string) => {
    switch (type) {
      case 'turn_left':
        return <CornerUpLeft className="w-10 h-10 text-blue-500" />;
      case 'turn_right':
        return <CornerUpRight className="w-10 h-10 text-blue-500" />;
      case 'stairs':
        return <Building2 className="w-10 h-10 text-blue-500" />;
      case 'destination':
        return <CheckCircle2 className="w-10 h-10 text-emerald-500" />;
      default:
        return <ArrowUp className="w-10 h-10 text-blue-500" />;
    }
  };

  const progressPercent = Math.round(((currentStepIndex + 1) / Math.max(instructions.length, 1)) * 100);

  return (
    <div className="fixed inset-x-0 bottom-0 md:bottom-6 z-50 p-4 max-w-lg mx-auto">
      <div className="bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] text-[#0d0d0d] dark:text-white rounded-3xl shadow-2xl overflow-hidden p-6 space-y-5">
        
        {/* Top Controls Header */}
        <div className="flex items-center justify-between border-b border-[#e5e5e5] dark:border-[#383838] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white flex items-center justify-center font-bold">
              <Compass className="w-4 h-4 animate-spin" style={{ animationDuration: '8s' }} />
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-widest text-[#8e8e8e] block">
                {t.startHudMode}
              </span>
              <h3 className="font-extrabold text-xs text-[#0d0d0d] dark:text-white truncate max-w-[200px]">
                {destinationName || 'Destination'}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Voice Guide Toggle */}
            <button
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`p-2 rounded-xl transition-colors ${
                voiceEnabled ? 'bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d]' : 'bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[#8e8e8e]'
              }`}
              title={voiceEnabled ? 'Voice Guidance Active' : 'Voice Muted'}
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Close HUD */}
            <button
              onClick={onClose}
              className="p-2 bg-[#f4f4f4] dark:bg-[#2f2f2f] hover:bg-[#ececec] dark:hover:bg-[#383838] text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white rounded-xl transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ARRIVAL STATE */}
        {hasArrived ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-black text-[#0d0d0d] dark:text-white">{t.youHaveArrived}</h3>
            <p className="text-xs text-[#8e8e8e]">
              {destinationName}
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] font-extrabold text-xs rounded-xl shadow-xs transition-colors"
            >
              {t.close}
            </button>
          </div>
        ) : (
          <>
            {/* BIG MANEUVER CARD */}
            <div className="flex items-center gap-4 bg-[#f9f9f9] dark:bg-[#212121] p-4 rounded-2xl border border-[#e5e5e5] dark:border-[#383838]">
              <div className="p-2.5 bg-[#ffffff] dark:bg-[#171717] rounded-2xl shrink-0 border border-[#e5e5e5] dark:border-[#383838]">
                {getStepIcon(currentStep?.iconType)}
              </div>

              <div className="space-y-0.5">
                {currentStep?.distanceMeters > 0 && (
                  <span className="text-lg font-black text-[#0d0d0d] dark:text-white block">
                    {currentStep.distanceMeters} {t.meters}
                  </span>
                )}
                <h4 className="text-xs font-bold text-[#0d0d0d] dark:text-[#f9f9f9] leading-snug">
                  {currentStep?.text || 'Continue along the path'}
                </h4>
              </div>
            </div>

            {/* Route Stats & Progress */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#8e8e8e] font-semibold">
                <span>{t.step} {currentStepIndex + 1} / {instructions.length}</span>
                <span>{route.estimatedMinutes} {t.minutes} ({route.distanceMeters} {t.meters})</span>
              </div>

              <div className="w-full h-2 bg-[#f4f4f4] dark:bg-[#2f2f2f] rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Stepper Buttons (Simulate Movement) */}
            <div className="flex items-center gap-3">
              <button
                onClick={handlePrevStep}
                disabled={currentStepIndex === 0}
                className="py-2.5 px-4 rounded-xl bg-[#f4f4f4] dark:bg-[#2f2f2f] hover:bg-[#ececec] dark:hover:bg-[#383838] disabled:opacity-30 text-xs font-bold transition-colors"
              >
                {t.previousStep}
              </button>

              <button
                onClick={handleNextStep}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] font-black text-xs shadow-xs flex items-center justify-center gap-2 transition-all"
              >
                <Footprints className="w-4 h-4" />
                <span>
                  {currentStepIndex === instructions.length - 1
                    ? (t.youHaveArrived || 'You Have Arrived!').toUpperCase()
                    : (t.nextStep || 'Next Step').toUpperCase()}
                </span>
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

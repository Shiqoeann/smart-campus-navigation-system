import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  X,
  Bot,
  User,
  Compass,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { AIChatMessage, TimetableEntry } from '../types';
import { translations, Language } from '../i18n';

interface AIChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocationName: string;
  nextClassEntry?: TimetableEntry | null;
  onNavigateToRoom: (roomQuery: string) => void;
  onViewBuildingOnMap: (buildingName: string) => void;
  lang: Language;
}

export const AIChatDrawer: React.FC<AIChatDrawerProps> = ({
  isOpen,
  onClose,
  currentLocationName,
  nextClassEntry,
  onNavigateToRoom,
  onViewBuildingOnMap,
  lang,
}) => {
  const t = translations[lang];
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: '1',
      sender: 'assistant',
      text: lang === 'sw' 
        ? `Habari! Mimi ni msaidizi wa AI wa Chuo Kikuu cha Mount Kenya (MKU). Naweza kukusaidia kupata madarasa, ratiba, majengo na maelekezo ya moja kwa moja.`
        : `Hello! I am your AI Smart Campus Assistant for Mount Kenya University. I can help you find your classes, schedule, buildings, and direct indoor/outdoor routes. How can I guide you today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: AIChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: textToSend,
          current_location: currentLocationName || 'Main Gate',
          next_class: nextClassEntry ? `${nextClassEntry.courseCode} in ${nextClassEntry.buildingName} ${nextClassEntry.roomName}` : undefined,
          language: lang,
        }),
      });

      const data = await response.json();
      const assistantMsg: AIChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: data.reply || (lang === 'sw' ? "Niko tayari kukusaidia katika Chuo Kikuu cha Mount Kenya." : "I'm ready to assist you around Mount Kenya University."),
        model: data.model || 'kognitiv-core-v2.7',
        suggestedActions: data.suggestedActions,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: lang === 'sw'
            ? `Kipindi chako kinachofuata ni **${nextClassEntry?.courseName || 'Structured Programming'}** katika **${nextClassEntry?.buildingName || 'Block C'} - ${nextClassEntry?.roomName || 'Room 204'}**. Je, ungependa nikuongoze huko?`
            : `Your next lecture is **${nextClassEntry?.courseName || 'Structured Programming'}** in **${nextClassEntry?.buildingName || 'Block C'} - ${nextClassEntry?.roomName || 'Room 204'}**. Would you like me to guide you there?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const sampleChips = lang === 'sw' ? [
    'Darasa langu lifuatalo liko wapi?',
    'Njia ya kuelekea Block C Room 204',
    'Maktaba ya Ruto iko wapi?',
    'Kafeteria na huduma za wanafunzi',
  ] : [
    'Where is my next class?',
    'Route to Block C Room 204',
    'Where is the Ruto Library?',
    'Cafeteria menu & opening hours',
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-[#ffffff] dark:bg-[#171717] shadow-2xl border-l border-[#e5e5e5] dark:border-[#383838] flex flex-col animate-in slide-in-from-right duration-300 text-[#0d0d0d] dark:text-[#f9f9f9]">
      
      {/* Drawer Header */}
      <div className="p-4 border-b border-[#e5e5e5] dark:border-[#383838] bg-[#f9f9f9] dark:bg-[#212121] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-black text-sm text-[#0d0d0d] dark:text-white">{t.askAi}</h2>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#e5e5e5] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white border border-[#d4d4d4] dark:border-[#525252]">
                MKU AI
              </span>
            </div>
            <p className="text-[11px] text-[#8e8e8e] flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#8e8e8e]" />
              <span>{currentLocationName || 'Main Gate'}</span>
            </p>
          </div>
        </div>

        <button onClick={onClose} className="p-2 text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white rounded-lg hover:bg-[#e5e5e5] dark:hover:bg-[#2f2f2f] transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#ffffff] dark:bg-[#171717]">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'assistant' && (
              <div className="w-7 h-7 rounded-xl bg-[#f4f4f4] dark:bg-[#212121] text-[#0d0d0d] dark:text-white border border-[#e5e5e5] dark:border-[#383838] flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                <Bot className="w-4 h-4 text-blue-500" />
              </div>
            )}

            <div className="max-w-[85%] space-y-2">
              <div
                className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] rounded-tr-xs shadow-xs'
                    : 'bg-[#f9f9f9] dark:bg-[#212121] text-[#0d0d0d] dark:text-[#ececec] rounded-tl-xs border border-[#e5e5e5] dark:border-[#383838]'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>
                
                <span className={`text-[9px] block mt-1.5 text-right font-medium ${
                  msg.sender === 'user' ? 'text-white/70 dark:text-black/70' : 'text-[#8e8e8e]'
                }`}>
                  {msg.timestamp}
                </span>
              </div>

              {/* Action Buttons inside Assistant Message */}
              {msg.sender === 'assistant' && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {msg.text.includes('Room 204') && (
                    <button
                      onClick={() => {
                        onNavigateToRoom('Room 204');
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white font-bold text-[11px] border border-[#e5e5e5] dark:border-[#424242] flex items-center gap-1.5 transition-colors"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>{t.startNavigation} Room 204</span>
                    </button>
                  )}

                  {msg.text.includes('Library') && (
                    <button
                      onClick={() => {
                        onViewBuildingOnMap('Dr. William S. Ruto Academic Library');
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white font-bold text-[11px] border border-[#e5e5e5] dark:border-[#424242] flex items-center gap-1.5 transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{t.viewOnMap} Library</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {msg.sender === 'user' && (
              <div className="w-7 h-7 rounded-xl bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 justify-start items-center text-xs text-[#8e8e8e] bg-[#f9f9f9] dark:bg-[#212121] p-3 rounded-2xl border border-[#e5e5e5] dark:border-[#383838] w-fit">
            <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
            <span>Calculating response...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Chips */}
      <div className="px-4 py-2 bg-[#f9f9f9] dark:bg-[#212121] border-t border-[#e5e5e5] dark:border-[#383838] overflow-x-auto flex gap-1.5">
        {sampleChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(chip)}
            className="px-2.5 py-1 rounded-lg bg-[#ffffff] dark:bg-[#171717] hover:bg-[#0d0d0d] hover:text-white dark:hover:bg-white dark:hover:text-[#0d0d0d] text-[11px] font-semibold text-[#676767] dark:text-[#b4b4b4] whitespace-nowrap border border-[#e5e5e5] dark:border-[#383838] transition-colors shrink-0"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="p-3 bg-[#f9f9f9] dark:bg-[#212121] border-t border-[#e5e5e5] dark:border-[#383838]">
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={e => setInputQuery(e.target.value)}
            placeholder={lang === 'sw' ? "Uliza kuhusu madarasa, vyumba, njia..." : "Ask about classes, rooms, routes..."}
            className="flex-1 bg-[#ffffff] dark:bg-[#171717] px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#0d0d0d] dark:text-white outline-none border border-[#e5e5e5] dark:border-[#383838] placeholder-[#8e8e8e]"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || isLoading}
            className="p-2.5 rounded-xl bg-[#0d0d0d] hover:bg-[#262626] dark:bg-white dark:hover:bg-[#ececec] text-white dark:text-[#0d0d0d] disabled:opacity-40 font-bold transition-colors shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
};

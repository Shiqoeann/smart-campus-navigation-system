import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { TimetableEntry, Building, Room } from '../types';
import { translations, Language } from '../i18n';

interface TimetableUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  buildings: Building[];
  rooms: Room[];
  onSaveExtractedEntries: (entries: Omit<TimetableEntry, 'id' | 'studentId'>[]) => void;
  lang: Language;
}

export const TimetableUploadModal: React.FC<TimetableUploadModalProps> = ({
  isOpen,
  onClose,
  buildings,
  rooms,
  onSaveExtractedEntries,
  lang,
}) => {
  const t = translations[lang];
  const [step, setStep] = useState<'upload' | 'extracting' | 'review'>('upload');
  const [dragOver, setDragOver] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>('');
  const [extractedEntries, setExtractedEntries] = useState<Omit<TimetableEntry, 'id' | 'studentId'>[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');

  if (!isOpen) return null;

  const handleFileProcess = (file: File) => {
    setFileName(file.name);
    setErrorMessage('');
    setStep('extracting');

    const reader = new FileReader();
    reader.onload = async () => {
      const content = reader.result as string;

      try {
        const response = await fetch('/api/timetable/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileContent: content,
            fileName: file.name,
            mimeType: file.type,
          }),
        });

        const data = await response.json();
        if (response.ok && data.extractedEntries) {
          setExtractedEntries(data.extractedEntries);
          setStep('review');
        } else {
          setErrorMessage(data.error || 'Failed to extract timetable.');
          setStep('upload');
        }
      } catch (err) {
        setErrorMessage('Extraction service error. Please try another file.');
        setStep('upload');
      }
    };

    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleSampleLoad = (type: 'csv' | 'pdf_ocr') => {
    let sampleText = '';
    if (type === 'csv') {
      sampleText = `CourseCode,CourseName,Day,StartTime,EndTime,Building,Room,Lecturer
BIT 2201,Structured Programming (Advanced C++),Wednesday,11:00,13:00,Block C,Room 204,Dr. Kennedy Mwangi
BBIT 3102,Database Systems & Cloud,Monday,10:30,12:30,Block A,Lab 1,Prof. Grace Wanjiku
BCS 2104,Data Structures & Algorithms,Tuesday,14:00,16:30,Block A,Lab 1,Prof. Grace Wanjiku
MAT 2101,Calculus & Linear Algebra,Wednesday,08:00,10:00,Block A,Room 201,Dr. Jane Ndungu
BBM 1205,Principles of Management,Thursday,09:00,11:30,Block B,Room 102,Dr. Patrick Omondi
BIT 4103,Artificial Intelligence & Neural Nets,Thursday,10:00,12:30,ICT Center,AI Innovation Lab,Dr. Kennedy Mwangi`;
    } else {
      sampleText = `Mount Kenya University Semester Timetable
Monday 08:00 - 10:00 Calculus Block A Room 201
Wednesday 11:00 - 13:00 Structured Programming Block C Room 204
Friday 14:00 - 16:00 Code Review Lab Block C Room 204`;
    }

    const blob = new Blob([sampleText], { type: 'text/plain' });
    const file = new File([blob], `MKU_Semester_Sample.${type === 'csv' ? 'csv' : 'txt'}`);
    handleFileProcess(file);
  };

  const handleUpdateField = (index: number, field: string, value: any) => {
    const updated = [...extractedEntries];
    (updated[index] as any)[field] = value;
    setExtractedEntries(updated);
  };

  const handleDeleteRow = (index: number) => {
    setExtractedEntries(extractedEntries.filter((_, i) => i !== index));
  };

  const handleConfirmSave = () => {
    onSaveExtractedEntries(extractedEntries);
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch (e) {}
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[#ffffff] dark:bg-[#171717] rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#e5e5e5] dark:border-[#383838] overflow-hidden text-[#0d0d0d] dark:text-[#f9f9f9]">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-[#e5e5e5] dark:border-[#383838] flex items-center justify-between bg-[#f9f9f9] dark:bg-[#212121]">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d] flex items-center justify-center font-bold shadow-xs">
                <Sparkles className="w-4 h-4 text-blue-500" />
              </div>
              <h2 className="text-lg font-extrabold text-[#0d0d0d] dark:text-white">
                {step === 'review' ? 'Verify & Confirm Timetable' : t.uploadTimetable}
              </h2>
            </div>
            <p className="text-xs text-[#8e8e8e] mt-0.5">
              {step === 'review'
                ? 'Review extracted course data before committing to your schedule.'
                : 'Upload PDF, PNG, JPG, CSV, or TXT timetable file.'}
            </p>
          </div>

          <button onClick={onClose} className="p-2 text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white rounded-full hover:bg-[#e5e5e5] dark:hover:bg-[#2f2f2f] transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {errorMessage && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-500 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* STEP 1: UPLOAD DROPZONE */}
          {step === 'upload' && (
            <div className="space-y-4">
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all ${
                  dragOver
                    ? 'border-[#0d0d0d] dark:border-white bg-[#f4f4f4] dark:bg-[#212121] scale-[0.99]'
                    : 'border-[#e5e5e5] dark:border-[#383838] hover:border-[#0d0d0d] dark:hover:border-white bg-[#f9f9f9] dark:bg-[#212121]'
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-[#ffffff] dark:bg-[#2f2f2f] border border-[#e5e5e5] dark:border-[#424242] text-[#0d0d0d] dark:text-white flex items-center justify-center mx-auto mb-4">
                  <Upload className="w-8 h-8" />
                </div>
                <h3 className="font-extrabold text-[#0d0d0d] dark:text-white text-sm">
                  Drag and drop your timetable file here
                </h3>
                <p className="text-xs text-[#8e8e8e] mt-1">
                  Supported formats: PDF, PNG, JPG, CSV, XLSX, TXT
                </p>

                <div className="mt-4">
                  <label className="px-4 py-2 bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-2 shadow-xs transition-colors">
                    <FileText className="w-4 h-4" />
                    <span>Browse Files</span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.csv,.xlsx,.txt"
                      className="hidden"
                      onChange={e => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileProcess(e.target.files[0]);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Sample Quick Testers */}
              <div className="p-4 bg-[#f9f9f9] dark:bg-[#212121] rounded-2xl border border-[#e5e5e5] dark:border-[#383838]">
                <span className="text-[11px] font-bold text-[#8e8e8e] uppercase tracking-wider block mb-2">
                  Or Test with Sample Data:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleSampleLoad('csv')}
                    className="px-3 py-1.5 bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] text-[#0d0d0d] dark:text-white rounded-lg text-xs font-semibold hover:bg-[#f4f4f4] dark:hover:bg-[#2f2f2f] transition-colors"
                  >
                    MKU IT Year 2 Sample (CSV)
                  </button>
                  <button
                    onClick={() => handleSampleLoad('pdf_ocr')}
                    className="px-3 py-1.5 bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] text-[#0d0d0d] dark:text-white rounded-lg text-xs font-semibold hover:bg-[#f4f4f4] dark:hover:bg-[#2f2f2f] transition-colors"
                  >
                    Lecture Schedule (TXT)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: EXTRACTING PROGRESS */}
          {step === 'extracting' && (
            <div className="py-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#f4f4f4] dark:bg-[#212121] text-[#0d0d0d] dark:text-white border border-[#e5e5e5] dark:border-[#383838] flex items-center justify-center mx-auto animate-bounce">
                <Sparkles className="w-7 h-7 text-blue-500 animate-spin" />
              </div>
              <h3 className="font-extrabold text-[#0d0d0d] dark:text-white text-base">
                Extracting & Normalizing Timetable...
              </h3>
              <p className="text-xs text-[#8e8e8e] max-w-sm mx-auto">
                Parsing course codes, matching room venues to Mount Kenya University campus directory...
              </p>
            </div>
          )}

          {/* STEP 3: REVIEW & CORRECTION TABLE */}
          {step === 'review' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#8e8e8e] bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] p-3 rounded-2xl">
                <span className="font-bold text-[#0d0d0d] dark:text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  <span>Found {extractedEntries.length} Courses</span>
                </span>
                <span>File: {fileName}</span>
              </div>

              <div className="space-y-3">
                {extractedEntries.map((entry, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-[#f9f9f9] dark:bg-[#212121] border border-[#e5e5e5] dark:border-[#383838] rounded-2xl space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={entry.courseCode}
                        onChange={e => handleUpdateField(idx, 'courseCode', e.target.value)}
                        placeholder="Code"
                        className="font-black text-xs uppercase px-2 py-1 bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] rounded-lg text-[#0d0d0d] dark:text-white w-28"
                      />

                      <button
                        onClick={() => handleDeleteRow(idx)}
                        className="p-1 text-red-500 hover:text-red-600 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={entry.courseName}
                      onChange={e => handleUpdateField(idx, 'courseName', e.target.value)}
                      placeholder="Course Name"
                      className="w-full text-xs font-bold p-2 bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] rounded-lg text-[#0d0d0d] dark:text-white"
                    />

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <select
                        value={entry.dayOfWeek}
                        onChange={e => handleUpdateField(idx, 'dayOfWeek', e.target.value)}
                        className="p-1.5 bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] rounded-lg font-semibold text-[#0d0d0d] dark:text-white"
                      >
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>

                      <input
                        type="text"
                        value={entry.startTime}
                        onChange={e => handleUpdateField(idx, 'startTime', e.target.value)}
                        placeholder="Start (08:00)"
                        className="p-1.5 bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] rounded-lg text-center font-bold text-[#0d0d0d] dark:text-white"
                      />

                      <input
                        type="text"
                        value={entry.endTime}
                        onChange={e => handleUpdateField(idx, 'endTime', e.target.value)}
                        placeholder="End (10:00)"
                        className="p-1.5 bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] rounded-lg text-center font-bold text-[#0d0d0d] dark:text-white"
                      />

                      <select
                        value={entry.buildingName}
                        onChange={e => {
                          const b = buildings.find(item => item.name === e.target.value);
                          handleUpdateField(idx, 'buildingName', e.target.value);
                          if (b) handleUpdateField(idx, 'buildingCode', b.code);
                        }}
                        className="p-1.5 bg-[#ffffff] dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#383838] rounded-lg font-semibold text-[#0d0d0d] dark:text-white"
                      >
                        {buildings.map(b => (
                          <option key={b.id} value={b.name}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#e5e5e5] dark:border-[#383838] bg-[#f9f9f9] dark:bg-[#212121] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-[#8e8e8e] hover:text-[#0d0d0d] dark:hover:text-white"
          >
            {t.cancel}
          </button>

          {step === 'review' && (
            <button
              onClick={handleConfirmSave}
              className="px-5 py-2.5 bg-[#0d0d0d] hover:bg-[#262626] text-white dark:bg-white dark:hover:bg-[#ececec] dark:text-[#0d0d0d] font-black text-xs rounded-xl shadow-xs transition-colors"
            >
              {t.confirm} & Import Schedule
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

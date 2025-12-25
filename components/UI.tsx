import React, { useRef } from 'react';
import { Upload, Sparkles, Play, Square } from 'lucide-react';
import { UploadedImage } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface UIProps {
  onImagesUploaded: (newImages: UploadedImage[]) => void;
  imageCount: number;
  isRunning: boolean;
  onToggleRun: () => void;
  cameraError: string | null;
}

export const UI: React.FC<UIProps> = ({ onImagesUploaded, imageCount, isRunning, onToggleRun, cameraError }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      
      const promises = files.map(file => {
        return new Promise<UploadedImage>((resolve) => {
          const reader = new FileReader();
          reader.onload = (ev) => {
            resolve({
              id: uuidv4(),
              url: ev.target?.result as string
            });
          };
          reader.readAsDataURL(file);
        });
      });

      Promise.all(promises).then(images => {
        onImagesUploaded(images);
      });
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 sm:p-8 z-10 safe-area-padding">
      {/* Header Area */}
      <div className="flex flex-row justify-between items-start w-full">
        {/* Title Card */}
        <div className="bg-black/50 backdrop-blur-2xl p-5 sm:p-6 rounded-3xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)] max-w-[220px] sm:max-w-xs pointer-events-auto transition-all hover:bg-black/60">
            <h1 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-400 to-yellow-600 flex items-center gap-2 drop-shadow-[0_2px_10px_rgba(251,191,36,0.4)]">
                <Sparkles className="text-yellow-400 w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" />
                Merry Xmas
            </h1>
            <div className="mt-2 sm:mt-3 space-y-1">
                <p className="text-zinc-300 text-[11px] sm:text-sm font-medium tracking-wide">
                    Create memories in boxes.
                </p>
                {cameraError && (
                  <p className="text-red-400 text-[10px] sm:text-xs bg-red-950/40 p-1.5 rounded-lg border border-red-500/30">
                    {cameraError}
                  </p>
                )}
            </div>
            <div className="mt-3 pt-3 border-t border-white/5">
                <p className="text-pink-400 font-serif italic text-[11px] sm:text-xs text-center opacity-90 tracking-wider">
                    Merry Christmas to my girl MT
                </p>
            </div>
        </div>
        
        {/* Toggle Control Area - Precise vertical alignment with camera box */}
        <div 
          className="flex flex-col items-center pointer-events-auto"
          style={{ 
            marginRight: 'calc(env(safe-area-inset-right, 0px) + (window.innerWidth > 640 ? 60 - 32 : 20 - 16) * 1px)',
            marginTop: 'calc(window.innerWidth > 640 ? 30 - 32 : 20 - 16) * 1px'
          }}
        >
             {/* Transparent placeholder to match camera box dimensions exactly */}
             <div className="w-[120px] sm:w-[180px] h-[90px] sm:h-[135px] mb-6 opacity-0 pointer-events-none">
             </div>
             
             {/* Centered Button with Camera's center line */}
             <button 
                onClick={onToggleRun}
                className={`group relative flex items-center justify-center gap-2 px-5 sm:px-8 py-3 sm:py-4 rounded-full border transition-all shadow-2xl hover:scale-105 active:scale-95 w-[120px] sm:w-[180px] overflow-hidden ${
                    isRunning 
                    ? 'bg-zinc-900/40 border-red-500/50 text-red-100' 
                    : 'bg-zinc-900/40 border-emerald-500/50 text-emerald-100'
                }`}
             >
                <div className={`absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity ${isRunning ? 'bg-red-500' : 'bg-emerald-500'}`} />
                {isRunning ? <Square size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
                <span className="font-bold text-[11px] sm:text-xs uppercase tracking-[0.2em] whitespace-nowrap">
                    {isRunning ? 'Stop AI' : 'Start AI'}
                </span>
             </button>
        </div>
      </div>

      {/* Main Bottom Controls */}
      <div className="pointer-events-auto flex flex-col items-center gap-4 mb-6 sm:mb-10">
         {imageCount > 0 && (
             <div className="bg-black/80 backdrop-blur-md px-5 py-2 rounded-full border border-yellow-500/40 text-yellow-100 text-[11px] sm:text-xs font-bold shadow-[0_0_20px_rgba(251,191,36,0.2)] animate-pulse">
                 {imageCount} Memories Shared
             </div>
         )}
         
         <button 
            onClick={() => fileInputRef.current?.click()}
            className="group relative px-10 sm:px-14 py-4 sm:py-6 rounded-full bg-gradient-to-br from-indigo-500 via-purple-600 to-fuchsia-600 text-white font-black text-lg sm:text-2xl shadow-[0_15px_40px_rgba(124,58,237,0.4)] hover:shadow-[0_20px_50px_rgba(124,58,237,0.6)] hover:-translate-y-1 hover:brightness-110 transition-all active:scale-95 flex items-center gap-4 overflow-hidden border border-white/30"
         >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
            <Upload size={24} className="sm:w-8 sm:h-8" />
            <span>Add Memories</span>
         </button>
         
         <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            multiple 
            accept="image/*"
            onChange={handleFileChange}
         />
      </div>
    </div>
  );
};
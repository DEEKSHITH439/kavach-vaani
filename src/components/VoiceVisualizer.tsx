import React from 'react';
import { Mic, Volume2 } from 'lucide-react';

interface VoiceVisualizerProps {
  isListening: boolean;
  isSpeaking: boolean;
  onClick: () => void;
  statusLabel: string;
  labels?: {
    tapToSpeak?: string;
    listening?: string;
    speaking?: string;
  };
}

export const VoiceVisualizer: React.FC<VoiceVisualizerProps> = ({
  isListening,
  isSpeaking,
  onClick,
  statusLabel,
  labels
}) => {
  const tapText = labels?.tapToSpeak || 'TAP TO SPEAK';
  const listenText = labels?.listening || 'LISTENING';
  const speakText = labels?.speaking || 'SPEAKING';

  return (
    <div className="flex flex-col items-center justify-center my-2 sm:my-3">
      <div className="relative flex items-center justify-center">
        {/* Soft, clean neutral/red ambient backdrop glow constrained so it never covers surrounding text */}
        <div
          className={`absolute w-36 h-36 sm:w-40 sm:h-40 rounded-full transition-all duration-500 pointer-events-none ${
            isSpeaking
              ? 'bg-red-200/50 scale-105 animate-pulse'
              : isListening
              ? 'bg-red-100/60 scale-105 animate-pulse'
              : 'bg-transparent'
          }`}
        />

        {/* Dynamic ripple rings when listening */}
        {isListening && (
          <>
            <div className="absolute w-44 h-44 rounded-full border-2 border-red-400/30 animate-ping pointer-events-none" />
            <div className="absolute w-38 h-38 rounded-full border border-red-500/25 animate-pulse pointer-events-none" />
          </>
        )}

        {/* Pulsing rings when assistant is speaking */}
        {isSpeaking && (
          <>
            <div className="absolute w-44 h-44 rounded-full border-2 border-red-500/30 animate-ping pointer-events-none" />
            <div className="absolute w-38 h-38 rounded-full border border-red-400/35 animate-pulse pointer-events-none" />
          </>
        )}

        {/* Central Round Red Button - Clean Red color with White text/icon */}
        <button
          onClick={onClick}
          aria-label={isListening ? "Stop listening" : isSpeaking ? "Stop speaking" : "Tap to speak"}
          className={`relative z-10 w-32 h-32 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center transition-all duration-300 active:scale-95 cursor-pointer shadow-xl ${
            isSpeaking
              ? 'bg-[#DC2626] text-white ring-4 ring-red-300 scale-105 shadow-red-700/50'
              : isListening
              ? 'bg-[#DC2626] text-white ring-4 ring-red-300 scale-105 animate-pulse shadow-red-700/40'
              : 'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-red-800/35 hover:scale-102 ring-4 ring-white shadow-lg'
          }`}
        >
          {isSpeaking ? (
            <Volume2 className="w-12 h-12 sm:w-14 sm:h-14 animate-bounce text-white stroke-[2.5]" />
          ) : (
            <Mic className={`w-11 h-11 sm:w-12 sm:h-12 ${isListening ? 'animate-pulse' : ''} text-white stroke-[2.4]`} />
          )}
          <span className="text-[11px] font-black uppercase tracking-wider mt-1.5 text-white drop-shadow-sm px-2 text-center truncate max-w-full">
            {isSpeaking ? speakText : isListening ? listenText : tapText}
          </span>
        </button>
      </div>

      {/* Visual rhythmic soundwave bars (active when listening or speaking) */}
      {(isListening || isSpeaking) && (
        <div className="h-9 flex items-center justify-center gap-1.5 mt-4 px-5 py-1.5 rounded-full bg-red-50/90 border border-red-200/90 shadow-xs">
          {[25, 60, 95, 45, 100, 75, 90, 40, 85, 30, 70, 50, 90, 35].map((h, i) => (
            <div
              key={i}
              className="w-1 rounded-full bg-[#DC2626] animate-pulse"
              style={{
                height: `${Math.max(22, h * 0.9)}%`,
                animationDelay: `${(i % 5) * 120}ms`,
                animationDuration: isSpeaking ? '0.6s' : '0.8s'
              }}
            />
          ))}
        </div>
      )}

      {/* Spoken Status pill label when active */}
      {statusLabel && (isListening || isSpeaking) && (
        <div className="mt-3 px-4 py-1 rounded-full bg-red-50 border border-red-200 text-xs font-semibold text-red-800 text-center max-w-sm">
          {statusLabel}
        </div>
      )}
    </div>
  );
};

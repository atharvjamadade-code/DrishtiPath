import { ChevronRight, Footprints, Headset, Mic, TrainFront, Volume2 } from 'lucide-react';
import { QUICK_VOICE_COMMANDS } from '../data/drishtiData';
import { ScreenId } from '../types/app';

interface VoiceHomeHubProps {
  isListening: boolean;
  lastTranscript: string;
  lastReply: string;
  onToggleVoice: () => void;
  onNavigate: (screen: ScreenId) => void;
  onRunCommand: (command: string) => void;
}

export function VoiceHomeHub({
  isListening,
  lastTranscript,
  lastReply,
  onToggleVoice,
  onNavigate,
  onRunCommand,
}: VoiceHomeHubProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
      {/* Primary Stitch Screen Column */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {/* Top Status Strip (Exact Stitch Match) */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-container border-2 border-outline rounded-md px-3 py-2">
          <div className="flex items-center gap-2" role="status" aria-live="polite">
            <span className="w-3.5 h-3.5 rounded-full bg-success inline-block shrink-0" aria-hidden="true" />
            <span className="font-label text-[13px] font-bold text-on-surface uppercase tracking-wide">
              OFFLINE READY • CHENNAI LOCAL MAP LOADED
            </span>
          </div>
          <span
            role="status"
            className="inline-flex items-center bg-surface border-2 border-outline rounded-sm px-2 py-1"
          >
            <span className="font-label text-[13px] font-bold text-primary uppercase">LOW-RAM MODE</span>
          </span>
        </div>

        {/* Prominent Top Voice Prompt Area */}
        <section aria-label="Voice destination prompt">
          <button
            type="button"
            onClick={onToggleVoice}
            className={`${
              isListening ? 'bg-on-surface text-surface border-primary' : 'voice-pulse bg-primary text-on-primary border-primary'
            } w-full min-h-[120px] lg:min-h-[144px] border-4 rounded-md p-4 flex flex-col items-center justify-center gap-2 transition-colors duration-100 active:opacity-90`}
          >
            <Mic className="w-12 h-12 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            <span className="font-headline text-[22px] lg:text-[26px] font-extrabold uppercase text-center leading-tight">
              {isListening ? 'LISTENING... SPEAK NOW' : 'TAP & SPEAK DESTINATION'}
            </span>
          </button>
        </section>

        {/* Three Oversized Stacked Action Cards */}
        <section aria-label="Navigation tiers" className="flex flex-col gap-3 flex-1">
          {/* Tier 1: Street Guard (Yellow Border) */}
          <button
            type="button"
            onClick={() => onNavigate('street-guard')}
            className="w-full min-h-[96px] bg-surface-container border-4 border-primary rounded-md p-4 flex items-center justify-between gap-3 text-left transition-colors duration-100 hover:bg-[#1a1a00]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Footprints className="w-10 h-10 text-primary shrink-0" strokeWidth={2.5} aria-hidden="true" />
              <div className="flex flex-col gap-1 min-w-0">
                <h2 className="font-headline text-[22px] font-bold text-primary uppercase leading-snug">
                  STREET GUARD
                </h2>
                <p className="font-body text-[16px] font-semibold text-on-surface leading-snug">
                  Offline Hazard Alerts • Daily Walk
                </p>
              </div>
            </div>
            <ChevronRight className="w-9 h-9 text-primary shrink-0" strokeWidth={3} aria-hidden="true" />
          </button>

          {/* Tier 2: Places & Transit (White Border) */}
          <button
            type="button"
            onClick={() => onNavigate('places')}
            className="w-full min-h-[96px] bg-surface-container border-4 border-outline rounded-md p-4 flex items-center justify-between gap-3 text-left transition-colors duration-100 hover:bg-[#1e1e1e]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <TrainFront className="w-10 h-10 text-on-surface shrink-0" strokeWidth={2.5} aria-hidden="true" />
              <div className="flex flex-col gap-1 min-w-0">
                <h2 className="font-headline text-[22px] font-bold text-on-surface uppercase leading-snug">
                  PLACES &amp; TRANSIT
                </h2>
                <p className="font-body text-[16px] font-semibold text-on-surface-variant leading-snug">
                  Stations, Washroom Layouts &amp; Routes
                </p>
              </div>
            </div>
            <ChevronRight className="w-9 h-9 text-on-surface shrink-0" strokeWidth={3} aria-hidden="true" />
          </button>

          {/* Tier 3: One-Click Assist (White Border) */}
          <button
            type="button"
            onClick={() => onNavigate('assist')}
            className="w-full min-h-[96px] bg-surface-container border-4 border-outline rounded-md p-4 flex items-center justify-between gap-3 text-left transition-colors duration-100 hover:bg-[#1e1e1e]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Headset className="w-10 h-10 text-on-surface shrink-0" strokeWidth={2.5} aria-hidden="true" />
              <div className="flex flex-col gap-1 min-w-0">
                <h2 className="font-headline text-[22px] font-bold text-on-surface uppercase leading-snug">
                  ONE-CLICK ASSIST
                </h2>
                <p className="font-body text-[16px] font-semibold text-on-surface-variant tabular-nums leading-snug">
                  Long-Distance Travel • ₹90–₹200
                </p>
              </div>
            </div>
            <ChevronRight className="w-9 h-9 text-on-surface shrink-0" strokeWidth={3} aria-hidden="true" />
          </button>
        </section>
      </div>

      {/* Companion Quick-Voice Panel (Responsive Desktop Context) */}
      <aside className="lg:col-span-5 flex flex-col gap-4">
        <div className="bg-surface-container border-4 border-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b-2 border-outline-variant pb-2">
            <h2 className="font-headline text-[20px] font-bold text-primary uppercase">
              Voice Command Shortcuts
            </h2>
            <Volume2 className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          </div>
          <p className="font-body text-[16px] font-semibold text-on-surface-variant leading-relaxed">
            Speak naturally or tap any phrase below to navigate immediately with audio feedback.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {QUICK_VOICE_COMMANDS.slice(0, 6).map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => onRunCommand(cmd)}
                className="w-full min-h-[48px] bg-surface text-on-surface border-2 border-outline-variant rounded-sm px-3 py-2 text-left font-body text-[16px] font-semibold hover:border-primary hover:text-primary transition-colors flex items-center justify-between gap-2"
              >
                <span className="truncate">“{cmd}”</span>
                <ChevronRight className="w-5 h-5 shrink-0 text-primary" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="bg-surface-container border-2 border-outline-variant rounded-md p-4 flex flex-col gap-2">
          <span className="font-label text-[13px] font-bold uppercase text-on-surface-variant">
            Last Audio Readout
          </span>
          <p className="font-body text-[16px] font-semibold text-primary leading-snug">
            {lastTranscript ? `You: “${lastTranscript}”` : 'Ready for your voice destination.'}
          </p>
          <p className="font-body text-[15px] font-semibold text-on-surface leading-relaxed">
            {lastReply}
          </p>
        </div>
      </aside>
    </div>
  );
}

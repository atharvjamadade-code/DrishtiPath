import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { CityInfrastructureGuide } from './components/CityInfrastructureGuide';
import { OneClickAssist } from './components/OneClickAssist';
import { StreetHazardMode } from './components/StreetHazardMode';
import { VoiceCommandSheet } from './components/VoiceCommandSheet';
import { VoiceHomeHub } from './components/VoiceHomeHub';
import { STREET_SCENARIOS, TRAVEL_ROUTES } from './data/drishtiData';
import { useClickToDictate } from './hooks/useClickToDictate';
import { ConfirmedAssistBooking, GuideTabId, ScreenId } from './types/app';
import {
  isSpeechRecognitionAvailable,
  parseVoiceCommand,
  speakText,
  startVoiceCapture,
  stopSpeaking,
  triggerHaptic,
} from './utils/speechAndHaptics';

const STORAGE_KEY = 'drishtipath_bookings_v1';

const NAV_ITEMS: Array<{ id: ScreenId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'street-guard', label: 'Street Guard' },
  { id: 'places', label: 'Places' },
  { id: 'assist', label: 'Assist' },
];

export default function App() {
  const dictation = useClickToDictate();
  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [isNavPaused, setIsNavPaused] = useState(false);
  const [stationId, setStationId] = useState('chennai-central');
  const [guideTab, setGuideTab] = useState<GuideTabId>('washroom');
  const [readAloudSignal, setReadAloudSignal] = useState(0);
  const [selectedRouteId, setSelectedRouteId] = useState(TRAVEL_ROUTES[0].id);
  const [customTranscript, setCustomTranscript] = useState(TRAVEL_ROUTES[0].spokenPrompt);
  const [confirmSignal, setConfirmSignal] = useState(0);

  const [isListening, setIsListening] = useState(false);
  const [voiceSheetOpen, setVoiceSheetOpen] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [lastTranscript, setLastTranscript] = useState('');
  const [lastReply, setLastReply] = useState(
    'Say "Street Guard", "Washroom layout", or "Chennai to Madurai".'
  );

  const stopCaptureRef = useRef<(() => void) | null>(null);

  const [bookings, setBookings] = useState<ConfirmedAssistBooking[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore storage errors
    }
  }, [bookings]);

  useEffect(() => {
    return () => {
      stopCaptureRef.current?.();
      stopSpeaking();
    };
  }, []);

  const executeVoiceCommand = useCallback((rawCommand: string) => {
    const result = parseVoiceCommand(rawCommand);
    setLastTranscript(result.transcript);
    setLastReply(result.spokenReply);
    triggerHaptic([80]);

    if (result.targetScreen) {
      setActiveScreen(result.targetScreen);
    }
    if (result.targetStationId) {
      setStationId(result.targetStationId);
    }
    if (result.targetTab) {
      setGuideTab(result.targetTab);
    }
    if (result.targetRouteId) {
      setSelectedRouteId(result.targetRouteId);
      const matched = TRAVEL_ROUTES.find((r) => r.id === result.targetRouteId);
      setCustomTranscript(matched ? matched.spokenPrompt : rawCommand);
    }
    if (result.commandAction === 'pause-nav') {
      setIsNavPaused(true);
    } else if (result.commandAction === 'resume-nav') {
      setIsNavPaused(false);
    } else if (result.commandAction === 'next-scenario') {
      setScenarioIndex((prev) => (prev + 1) % STREET_SCENARIOS.length);
    } else if (result.commandAction === 'read-aloud') {
      setReadAloudSignal((n) => n + 1);
    } else if (result.commandAction === 'confirm-booking') {
      setConfirmSignal((n) => n + 1);
    }

    if (result.commandAction !== 'read-aloud' && result.commandAction !== 'confirm-booking') {
      speakText(result.spokenReply);
    }
  }, []);

  const startMic = useCallback(() => {
    setVoiceError(null);
    if (isListening) {
      stopCaptureRef.current?.();
      setIsListening(false);
      return;
    }

    if (!isSpeechRecognitionAvailable()) {
      setVoiceError('Live microphone not supported here. Tap a command or type below.');
      setVoiceSheetOpen(true);
      return;
    }

    setIsListening(true);
    stopCaptureRef.current = startVoiceCapture({
      onTranscript: (transcript) => {
        setIsListening(false);
        setVoiceSheetOpen(false);
        executeVoiceCommand(transcript);
      },
      onError: (msg) => {
        setVoiceError(msg);
        setVoiceSheetOpen(true);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
  }, [executeVoiceCommand, isListening]);

  const handleToggleBottomVoice = () => {
    if (isListening) {
      stopCaptureRef.current?.();
      setIsListening(false);
      return;
    }
    if (isSpeechRecognitionAvailable()) {
      startMic();
    } else {
      setVoiceSheetOpen(true);
    }
  };

  const handleNavigate = (screen: ScreenId) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmBooking = (booking: ConfirmedAssistBooking) => {
    setBookings((prev) => [booking, ...prev.filter((b) => b.referenceId !== booking.referenceId)]);
  };

  const handleDeleteBooking = (referenceId: string) => {
    setBookings((prev) => prev.filter((b) => b.referenceId !== referenceId));
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      {/* Clean 3-Zone Top Bar Contract */}
      <header className="w-full border-b-2 border-outline-variant bg-surface">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="font-display text-[22px] font-extrabold tracking-tight text-primary whitespace-nowrap shrink-0"
          >
            DrishtiPath
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`font-label text-[14px] font-bold uppercase whitespace-nowrap shrink-0 pb-1 border-b-4 transition-colors ${
                    active
                      ? 'text-primary border-primary'
                      : 'text-on-surface-variant border-transparent hover:text-on-surface hover:border-outline-variant'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => setVoiceSheetOpen(true)}
            className="px-4 py-2 min-h-[44px] bg-primary text-on-primary rounded-sm font-label text-[13px] font-extrabold uppercase whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            Voice Menu
          </button>
        </div>

        {/* Compact mobile screen switcher (only on narrow screens) */}
        <nav
          className="md:hidden grid grid-cols-4 border-t-2 border-outline-variant"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`min-h-[44px] px-1 font-label text-[12px] font-extrabold uppercase whitespace-nowrap truncate border-b-4 transition-colors ${
                  active
                    ? 'text-primary border-primary bg-surface-container'
                    : 'text-on-surface-variant border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-4 lg:py-6 flex flex-col gap-4">
        {activeScreen === 'home' && (
          <VoiceHomeHub
            isListening={isListening}
            lastTranscript={lastTranscript}
            lastReply={lastReply}
            onToggleVoice={handleToggleBottomVoice}
            onNavigate={handleNavigate}
            onRunCommand={executeVoiceCommand}
          />
        )}

        {activeScreen === 'street-guard' && (
          <StreetHazardMode
            scenarioIndex={scenarioIndex}
            isPaused={isNavPaused}
            onTogglePause={() => {
              const next = !isNavPaused;
              setIsNavPaused(next);
              speakText(next ? 'Navigation paused.' : 'Resuming hazard alerts.');
            }}
            onSelectScenario={(idx) => {
              setScenarioIndex(idx);
              const nextScene = STREET_SCENARIOS[idx];
              if (nextScene) {
                speakText(nextScene.spokenAlert);
              }
            }}
            onBack={() => handleNavigate('home')}
          />
        )}

        {activeScreen === 'places' && (
          <CityInfrastructureGuide
            stationId={stationId}
            activeTab={guideTab}
            readAloudSignal={readAloudSignal}
            onSelectStation={setStationId}
            onSelectTab={setGuideTab}
            onBack={() => handleNavigate('home')}
          />
        )}

        {activeScreen === 'assist' && (
          <OneClickAssist
            selectedRouteId={selectedRouteId}
            customTranscript={customTranscript}
            confirmSignal={confirmSignal}
            bookings={bookings}
            onSelectRoute={setSelectedRouteId}
            onUpdateTranscript={setCustomTranscript}
            onConfirmBooking={handleConfirmBooking}
            onDeleteBooking={handleDeleteBooking}
            onToggleVoice={() => setVoiceSheetOpen(true)}
            onBack={() => handleNavigate('home')}
          />
        )}
      </main>

      {/* Persistent Bottom Voice Bar (Exact Stitch Match across all 4 screens) */}
      <footer className="w-full bg-surface border-t-2 border-outline-variant/60">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <button
            type="button"
            onClick={handleToggleBottomVoice}
            className={`w-full min-h-[76px] border-4 border-primary rounded-md px-4 py-3 flex items-center justify-center gap-3 transition-colors duration-100 ${
              isListening
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container text-primary hover:bg-[#1a1a00]'
            }`}
          >
            <Mic className="w-9 h-9 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            <span className="font-label text-[16px] font-extrabold uppercase tracking-wide">
              {isListening ? 'LISTENING... TAP TO STOP' : 'TAP & SPEAK'}
            </span>
          </button>
        </div>
      </footer>

      <VoiceCommandSheet
        isOpen={voiceSheetOpen}
        isListening={isListening}
        voiceError={voiceError}
        lastTranscript={lastTranscript}
        lastReply={lastReply}
        onClose={() => setVoiceSheetOpen(false)}
        onStartListening={startMic}
        onSubmitCommand={executeVoiceCommand}
      />

      {dictation && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-28 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)] bg-primary text-on-primary border-4 border-outline rounded-md px-4 py-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 pointer-events-none"
        >
          <Volume2 className="w-5 h-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          <span className="font-headline text-[15px] font-extrabold leading-tight">
            {dictation.label}
          </span>
          {dictation.isInteractive && (
            <>
              <span aria-hidden="true" className="font-headline text-[15px] font-extrabold opacity-60">
                ·
              </span>
              <span className="font-label text-[12px] font-bold uppercase whitespace-nowrap shrink-0">
                Double-click to open
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

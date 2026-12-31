import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Copy,
  Check,
  Phone,
  Volume2,
  VolumeX,
  ArrowUpDown,
  Bath,
} from 'lucide-react';
import { STATION_BLUEPRINTS } from '../data/drishtiData';
import { ClockFacePoint, GuideTabId } from '../types/app';
import { speakText, stopSpeaking } from '../utils/speechAndHaptics';
import { ClockFaceDiagram } from './ClockFaceDiagram';

interface CityInfrastructureGuideProps {
  stationId: string;
  activeTab: GuideTabId;
  readAloudSignal: number;
  onSelectStation: (stationId: string) => void;
  onSelectTab: (tab: GuideTabId) => void;
  onBack: () => void;
}

export function CityInfrastructureGuide({
  stationId,
  activeTab,
  readAloudSignal,
  onSelectStation,
  onSelectTab,
  onBack,
}: CityInfrastructureGuideProps) {
  const station =
    STATION_BLUEPRINTS.find((s) => s.id === stationId) ?? STATION_BLUEPRINTS[0];
  const currentTab = station.tabs[activeTab];
  const [isReading, setIsReading] = useState(false);
  const [activeClockHour, setActiveClockHour] = useState<number | null>(12);
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Trigger read aloud when initiated via voice command
  useEffect(() => {
    if (readAloudSignal === 0) return;
    const ok = speakText(currentTab.spokenSummary, {
      onStart: () => setIsReading(true),
      onEnd: () => setIsReading(false),
    });
    if (!ok) setIsReading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readAloudSignal]);

  const handleReadAloud = () => {
    if (isReading) {
      stopSpeaking();
      setIsReading(false);
      return;
    }
    const ok = speakText(currentTab.spokenSummary, {
      onStart: () => setIsReading(true),
      onEnd: () => setIsReading(false),
    });
    if (!ok) {
      setIsReading(false);
    }
  };

  const handleSelectClockPoint = (point: ClockFacePoint) => {
    setActiveClockHour(point.hour);
    speakText(`${point.hour} o'clock: ${point.shortLabel}. ${point.detail}`, {
      onStart: () => setIsReading(true),
      onEnd: () => setIsReading(false),
    });
  };

  const handleCopyNumber = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num);
      setCopiedNumber(num);
      window.setTimeout(() => setCopiedNumber(null), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
      {/* Main Stitch Screen Column */}
      <div className="lg:col-span-7 flex flex-col gap-3">
        {/* Header: Station Title + Offline Blueprint Badge */}
        <header className="flex flex-col gap-2 bg-surface-container border-2 border-outline rounded-md p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                aria-label="Back to Home Hub"
                className="inline-flex items-center justify-center w-9 h-9 rounded-sm border-2 border-outline-variant text-on-surface hover:border-primary shrink-0"
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <span
                role="status"
                className="inline-flex items-center gap-1.5 bg-success text-on-success rounded-sm px-2.5 py-1"
              >
                <BadgeCheck className="w-5 h-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                <span className="font-label text-[13px] font-bold uppercase">BLUEPRINT SAVED</span>
              </span>
            </div>
            <span className="font-label text-[13px] font-bold text-on-surface-variant uppercase">
              OFFLINE • LOW-RAM
            </span>
          </div>
          <h1 className="font-headline text-[26px] font-extrabold text-on-surface uppercase leading-tight">
            {station.name}
          </h1>
          <p className="font-body text-[14px] font-semibold text-on-surface-variant">
            {station.lineInfo} · {station.entryGate}
          </p>
        </header>

        {/* Three Large Quick-Access Buttons */}
        <section aria-label="Station quick access" className="grid grid-cols-1 gap-2">
          <button
            type="button"
            aria-pressed={activeTab === 'washroom'}
            onClick={() => onSelectTab('washroom')}
            className={`w-full min-h-[76px] border-4 rounded-md px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-100 ${
              activeTab === 'washroom'
                ? 'bg-surface-container text-primary border-primary'
                : 'bg-surface text-on-surface border-outline hover:bg-surface-container'
            }`}
          >
            <span className="font-label text-[15px] font-extrabold uppercase text-left">
              WASHROOM LAYOUT
            </span>
            <Bath className="w-7 h-7 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-pressed={activeTab === 'lift'}
            onClick={() => onSelectTab('lift')}
            className={`w-full min-h-[76px] border-4 rounded-md px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-100 ${
              activeTab === 'lift'
                ? 'bg-surface-container text-primary border-primary'
                : 'bg-surface text-on-surface border-outline hover:bg-surface-container'
            }`}
          >
            <span className="font-label text-[15px] font-extrabold uppercase text-left">
              LIFT &amp; TACTILE PATH
            </span>
            <ArrowUpDown className="w-7 h-7 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-pressed={activeTab === 'help'}
            onClick={() => onSelectTab('help')}
            className={`w-full min-h-[76px] border-4 rounded-md px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-100 ${
              activeTab === 'help'
                ? 'bg-surface-container text-primary border-primary'
                : 'bg-surface text-on-surface border-outline hover:bg-surface-container'
            }`}
          >
            <span className="font-label text-[15px] font-extrabold uppercase text-left tabular-nums">
              CALL STATION HELP (139 / CMRL)
            </span>
            <Phone className="w-7 h-7 shrink-0" aria-hidden="true" />
          </button>
        </section>

        {/* Main Highlighted Clock-Face Guide Card */}
        <article className="w-full bg-surface-container border-4 border-primary rounded-md p-4 flex flex-col gap-3 flex-1">
          <div className="border-b-2 border-outline-variant pb-2">
            <h2 className="font-headline text-[20px] font-bold text-primary uppercase leading-snug">
              {currentTab.title}
            </h2>
          </div>

          <ul className="flex flex-col gap-2 font-body text-[18px] font-semibold text-on-surface">
            {currentTab.items.map((item) => (
              <li key={item} className="flex items-start gap-2 tabular-nums leading-snug">
                <span className="text-primary font-headline shrink-0" aria-hidden="true">
                  •
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {currentTab.contacts && (
            <div className="flex flex-col gap-2 pt-2 border-t-2 border-outline-variant">
              {currentTab.contacts.map((contact) => (
                <div
                  key={contact.number}
                  className="bg-surface border-2 border-outline rounded-sm p-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-headline text-[16px] font-bold text-primary">
                      {contact.name}
                    </div>
                    <div className="font-body text-[14px] font-semibold text-on-surface-variant">
                      {contact.description}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyNumber(contact.number)}
                      aria-label={`Copy ${contact.name} number`}
                      className="min-h-[44px] min-w-[44px] px-3 rounded-sm border-2 border-outline-variant text-on-surface hover:border-primary flex items-center justify-center gap-1 font-label text-[13px] font-bold"
                    >
                      {copiedNumber === contact.number ? (
                        <Check className="w-4 h-4 text-success" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span className="tabular-nums">{copiedNumber === contact.number ? 'COPIED' : 'COPY'}</span>
                    </button>
                    <a
                      href={`tel:${contact.number}`}
                      className="min-h-[44px] px-4 rounded-sm bg-primary text-on-primary font-label text-[14px] font-extrabold uppercase flex items-center gap-1.5 tabular-nums whitespace-nowrap"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      <span>{contact.number}</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>

        {/* Giant Yellow Bottom Action Button */}
        <button
          type="button"
          onClick={handleReadAloud}
          className="w-full min-h-[80px] bg-primary text-on-primary border-4 border-primary rounded-md px-6 py-4 flex items-center justify-center gap-3 transition-opacity duration-100 active:opacity-90"
        >
          {isReading ? (
            <VolumeX className="w-8 h-8 shrink-0" aria-hidden="true" />
          ) : (
            <Volume2 className="w-8 h-8 shrink-0" aria-hidden="true" />
          )}
          <span className="font-label text-[16px] font-extrabold uppercase tracking-wide">
            {isReading ? 'SPEAKING LAYOUT... TAP STOP' : 'READ LAYOUT ALOUD'}
          </span>
        </button>
      </div>

      {/* Right Column: Interactive Clock-Face Map + Station Switcher */}
      <aside className="lg:col-span-5 flex flex-col gap-4">
        {currentTab.clockPoints && (
          <ClockFaceDiagram
            points={currentTab.clockPoints}
            activeHour={activeClockHour}
            onSelectPoint={handleSelectClockPoint}
          />
        )}

        <div className="bg-surface-container border-4 border-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2 border-b-2 border-outline-variant pb-2">
            <Building2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            <h2 className="font-headline text-[18px] font-bold text-primary uppercase">
              Saved Station Blueprints
            </h2>
          </div>

          <div className="flex flex-col gap-2">
            {STATION_BLUEPRINTS.map((bp) => {
              const selected = bp.id === station.id;
              return (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => onSelectStation(bp.id)}
                  className={`w-full min-h-[56px] rounded-sm border-2 px-3 py-2 text-left transition-colors ${
                    selected
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline-variant hover:border-primary'
                  }`}
                >
                  <div className="font-headline text-[15px] font-bold uppercase leading-snug">
                    {bp.name}
                  </div>
                  <div className="font-body text-[13px] font-semibold opacity-90">
                    {bp.code} · {bp.entryGate}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}

import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  Copy,
  MessageSquareText,
  Mic,
  Phone,
  Trash2,
  X,
} from 'lucide-react';
import { TRAVEL_ROUTES } from '../data/drishtiData';
import { ConfirmedAssistBooking } from '../types/app';
import { speakText } from '../utils/speechAndHaptics';

interface OneClickAssistProps {
  selectedRouteId: string;
  customTranscript: string;
  confirmSignal: number;
  bookings: ConfirmedAssistBooking[];
  onSelectRoute: (routeId: string) => void;
  onUpdateTranscript: (text: string) => void;
  onConfirmBooking: (booking: ConfirmedAssistBooking) => void;
  onDeleteBooking: (referenceId: string) => void;
  onToggleVoice: () => void;
  onBack: () => void;
}

const LANGUAGES: Array<'English' | 'Tamil' | 'Hindi'> = ['English', 'Tamil', 'Hindi'];

export function OneClickAssist({
  selectedRouteId,
  customTranscript,
  confirmSignal,
  bookings,
  onSelectRoute,
  onUpdateTranscript,
  onConfirmBooking,
  onDeleteBooking,
  onToggleVoice,
  onBack,
}: OneClickAssistProps) {
  const route = TRAVEL_ROUTES.find((r) => r.id === selectedRouteId) ?? TRAVEL_ROUTES[0];
  const [language, setLanguage] = useState<'English' | 'Tamil' | 'Hindi'>('English');
  const [justBooked, setJustBooked] = useState<ConfirmedAssistBooking | null>(null);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [showCallSheet, setShowCallSheet] = useState(false);

  const displayedTranscript = customTranscript || route.spokenPrompt;

  const createBooking = () => {
    const code = Math.floor(1000 + Math.random() * 9000);
    const refId = `DP-${code}`;
    const smsBody = `DRISHTIPATH ASSIST ${refId}: ${route.origin} to ${route.destination}. ${route.concessionDetail}. Fee Rs ${route.assistFee}. Sahayak: ${route.sahayakName}. Meet: ${route.pickupPoint}.`;
    const booking: ConfirmedAssistBooking = {
      referenceId: refId,
      routeId: route.id,
      routeTitle: route.routeTitle,
      spokenRequest: displayedTranscript,
      assistFee: route.assistFee,
      concessionDetail: route.concessionDetail,
      sahayakName: route.sahayakName,
      pickupPoint: route.pickupPoint,
      departureWindow: route.departureWindow,
      language,
      smsBody,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setJustBooked(booking);
    onConfirmBooking(booking);
    speakText(
      `Assist confirmed. Reference ${refId}. Station Sahayak ${route.sahayakName} assigned at ${route.pickupPoint}. Assist fee is ${route.assistFee} rupees.`
    );
  };

  useEffect(() => {
    if (confirmSignal === 0) return;
    createBooking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmSignal]);

  const handleCopySms = async (booking: ConfirmedAssistBooking) => {
    try {
      await navigator.clipboard.writeText(booking.smsBody);
      setCopiedRef(booking.referenceId);
      window.setTimeout(() => setCopiedRef(null), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
      {/* Main Stitch Screen Column */}
      <div className="lg:col-span-7 flex flex-col gap-3">
        {/* Header + Top Offline Status Strip */}
        <header className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-container border-2 border-outline rounded-md px-3 py-2">
            <div className="flex items-center gap-2" role="status">
              <button
                type="button"
                onClick={onBack}
                aria-label="Back to Home Hub"
                className="inline-flex items-center justify-center w-9 h-9 rounded-sm border-2 border-outline-variant text-on-surface hover:border-primary shrink-0"
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <span className="w-3.5 h-3.5 rounded-full bg-success inline-block shrink-0" aria-hidden="true" />
              <span className="font-label text-[13px] font-bold text-on-surface uppercase">
                OFFLINE SMS BACKUP READY
              </span>
            </div>
            <span className="font-label text-[13px] font-bold text-primary uppercase">LOW-RAM</span>
          </div>

          <div className="pt-1">
            <h1 className="font-headline text-[26px] font-extrabold text-on-surface uppercase leading-tight">
              ONE-CLICK ASSIST
            </h1>
            <p className="font-body text-[18px] font-semibold text-on-surface-variant">
              Voice-Booked Human Support
            </p>
          </div>
        </header>

        {/* Voice Transcript Box */}
        <section
          aria-label="Spoken travel request"
          className="bg-surface-container border-4 border-primary rounded-md p-3 flex items-center gap-3"
        >
          <button
            type="button"
            onClick={onToggleVoice}
            aria-label="Re-record travel request by voice"
            className="w-12 h-12 rounded-sm bg-primary text-on-primary flex items-center justify-center shrink-0"
          >
            <Mic className="w-7 h-7" strokeWidth={2.5} aria-hidden="true" />
          </button>
          <input
            type="text"
            value={displayedTranscript}
            onChange={(e) => onUpdateTranscript(e.target.value)}
            aria-label="Spoken travel request text"
            className="w-full bg-transparent font-body text-[18px] font-semibold text-on-surface focus:outline-none placeholder:text-on-surface-variant"
          />
        </section>

        {/* Trip Summary Card */}
        <article className="w-full bg-surface-container border-4 border-outline rounded-md p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-[13px] font-bold text-on-surface-variant uppercase">
              Route
            </span>
            <h2 className="font-headline text-[20px] font-bold text-on-surface leading-snug">
              {route.routeTitle}
            </h2>
            <p className="font-body text-[14px] font-semibold text-on-surface-variant tabular-nums">
              {route.modeLabel} · {route.departureWindow} · {route.duration}
            </p>
          </div>

          {/* Govt Concession Applied (Green Highlight) */}
          <div className="bg-success text-on-success rounded-sm p-3 flex items-center gap-3">
            <BadgeCheck className="w-8 h-8 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-[13px] font-bold uppercase">
                {route.concessionTitle}
              </span>
              <span className="font-body text-[18px] font-semibold tabular-nums leading-snug">
                {route.concessionDetail}
              </span>
            </div>
          </div>

          {/* Assist Fee */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t-2 border-outline-variant">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-[13px] font-bold text-on-surface-variant uppercase">
                Assist Fee
              </span>
              <p className="font-body text-[16px] font-semibold text-on-surface-variant leading-snug">
                Includes ticket booking + Station Sahayak escort
              </p>
            </div>
            <span className="font-display text-[32px] font-extrabold text-primary tabular-nums shrink-0">
              ₹{route.assistFee}
            </span>
          </div>
        </article>

        {/* Action Buttons */}
        <section aria-label="Booking actions" className="flex flex-col gap-2">
          <button
            type="button"
            onClick={createBooking}
            className="w-full min-h-[80px] bg-primary text-on-primary border-4 border-primary rounded-md px-6 py-4 flex items-center justify-center gap-3 transition-opacity duration-100 active:opacity-90"
          >
            <CheckCircle2 className="w-8 h-8 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            <span className="font-label text-[16px] font-extrabold uppercase tracking-wide text-center">
              {justBooked && justBooked.routeId === route.id
                ? `ASSIST CONFIRMED • ${justBooked.referenceId}`
                : 'CONFIRM & BOOK ASSIST'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowCallSheet(true)}
            className="w-full min-h-[80px] bg-surface text-on-surface border-4 border-outline rounded-md px-6 py-4 flex items-center justify-center gap-3 transition-colors duration-100 hover:bg-surface-container"
          >
            <Phone className="w-7 h-7 shrink-0" aria-hidden="true" />
            <span className="font-label text-[16px] font-extrabold uppercase tracking-wide">
              SPEAK TO LIVE ASSISTANT
            </span>
          </button>
        </section>
      </div>

      {/* Right Column: Route Choices + Saved Bookings & Offline SMS Receipts */}
      <aside className="lg:col-span-5 flex flex-col gap-4">
        <div className="bg-surface-container border-4 border-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b-2 border-outline-variant pb-2">
            <h2 className="font-headline text-[18px] font-bold text-primary uppercase">
              Popular Accessible Routes
            </h2>
            <span className="font-mono text-[13px] font-bold text-on-surface-variant tabular-nums">
              ₹90–₹150
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {TRAVEL_ROUTES.map((item) => {
              const selected = item.id === route.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectRoute(item.id);
                    onUpdateTranscript(item.spokenPrompt);
                    setJustBooked(null);
                  }}
                  className={`w-full min-h-[58px] rounded-sm border-2 px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors ${
                    selected
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline-variant hover:border-primary'
                  }`}
                >
                  <div>
                    <div className="font-headline text-[15px] font-bold">
                      {item.origin} → {item.destination}
                    </div>
                    <div className="font-body text-[13px] font-semibold opacity-90">
                      {item.duration} · Sahayak Escort Included
                    </div>
                  </div>
                  <span className="font-mono text-[16px] font-bold tabular-nums shrink-0">
                    ₹{item.assistFee}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Confirmed Bookings & SMS Fallback */}
        <div className="bg-surface-container border-2 border-outline-variant rounded-md p-4 flex flex-col gap-3 flex-1">
          <div className="flex items-center gap-2 border-b-2 border-outline-variant pb-2">
            <MessageSquareText className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
            <h2 className="font-headline text-[18px] font-bold text-on-surface uppercase">
              Saved Bookings &amp; SMS Backup
            </h2>
          </div>

          {bookings.length === 0 ? (
            <p className="font-body text-[15px] font-semibold text-on-surface-variant">
              Confirm a route to generate your Station Sahayak assignment and offline SMS receipt.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {bookings.slice(0, 3).map((b) => (
                <div
                  key={b.referenceId}
                  className="bg-surface border-2 border-success rounded-sm p-3 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[14px] font-bold text-success tabular-nums">
                      {b.referenceId} · ₹{b.assistFee}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteBooking(b.referenceId)}
                      aria-label={`Remove booking ${b.referenceId}`}
                      className="text-on-surface-variant hover:text-error p-1"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="font-headline text-[15px] font-bold text-on-surface">
                    {b.routeTitle}
                  </div>
                  <div className="font-body text-[13px] font-semibold text-on-surface-variant">
                    Escort: {b.sahayakName} · {b.pickupPoint}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopySms(b)}
                      className="flex-1 min-h-[40px] rounded-sm border-2 border-outline-variant text-on-surface hover:border-primary px-3 py-1 font-label text-[12px] font-bold uppercase flex items-center justify-center gap-1.5"
                    >
                      {copiedRef === b.referenceId ? (
                        <Check className="w-4 h-4 text-success" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{copiedRef === b.referenceId ? 'SMS COPIED' : 'COPY OFFLINE SMS'}</span>
                    </button>
                    <a
                      href={`sms:?body=${encodeURIComponent(b.smsBody)}`}
                      className="min-h-[40px] rounded-sm bg-success text-on-success px-3 py-1 font-label text-[12px] font-extrabold uppercase flex items-center justify-center"
                    >
                      SEND SMS
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Accessible Live Assistant Modal */}
      {showCallSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="live-assistant-title"
        >
          <div className="w-full max-w-md bg-surface-container border-4 border-primary rounded-md p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="live-assistant-title"
                className="font-headline text-[22px] font-extrabold text-primary uppercase"
              >
                Live Assistant
              </h2>
              <button
                type="button"
                onClick={() => setShowCallSheet(false)}
                aria-label="Close live assistant dialog"
                className="w-11 h-11 rounded-sm border-2 border-outline text-on-surface flex items-center justify-center hover:border-primary"
              >
                <X className="w-6 h-6" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-[13px] font-bold uppercase text-on-surface-variant">
                Choose Preferred Language
              </span>
              <div className="grid grid-cols-3 gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`min-h-[48px] rounded-sm border-2 font-label text-[14px] font-bold uppercase ${
                      language === lang
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface text-on-surface border-outline-variant'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <p className="font-body text-[16px] font-semibold text-on-surface leading-relaxed">
              Connected to the {language} accessibility desk for {route.origin} → {route.destination}.
            </p>

            <a
              href="tel:139"
              onClick={() => setShowCallSheet(false)}
              className="w-full min-h-[64px] bg-primary text-on-primary border-4 border-primary rounded-md flex items-center justify-center gap-3 font-label text-[16px] font-extrabold uppercase tabular-nums"
            >
              <Phone className="w-6 h-6" aria-hidden="true" />
              <span>Dial Assist Desk (139)</span>
            </a>

            <button
              type="button"
              onClick={() => {
                speakText(
                  `Callback scheduled in ${language} for your ${route.origin} to ${route.destination} trip.`
                );
                setShowCallSheet(false);
              }}
              className="w-full min-h-[56px] bg-surface text-on-surface border-4 border-outline rounded-md font-label text-[15px] font-extrabold uppercase"
            >
              Request Instant Callback
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

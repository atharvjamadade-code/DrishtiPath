import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  SkipForward,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { STREET_SCENARIOS } from '../data/drishtiData';
import { speakText, stopSpeaking, triggerHaptic } from '../utils/speechAndHaptics';

interface StreetHazardModeProps {
  scenarioIndex: number;
  isPaused: boolean;
  onTogglePause: () => void;
  onSelectScenario: (index: number) => void;
  onBack: () => void;
}

export function StreetHazardMode({
  scenarioIndex,
  isPaused,
  onTogglePause,
  onSelectScenario,
  onBack,
}: StreetHazardModeProps) {
  const scenario = STREET_SCENARIOS[scenarioIndex] ?? STREET_SCENARIOS[0];
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [liveCameraOn, setLiveCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [frameCount, setFrameCount] = useState(142);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop live webcam stream on unmount or toggle off
  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    return () => {
      stopWebcam();
      stopSpeaking();
    };
  }, []);

  // Low-power 4 FPS frame tick simulation when active
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setFrameCount((count) => count + 1);
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleToggleLiveCamera = async () => {
    setCameraError(null);
    if (liveCameraOn) {
      stopWebcam();
      setLiveCameraOn(false);
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError('Live camera not available in this browser. Using offline street scene.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setLiveCameraOn(true);
      window.requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError('Camera permission denied. Showing offline Chennai street camera scene.');
      setLiveCameraOn(false);
    }
  };

  const handleSpeakAlert = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    if (hapticEnabled && scenario.severity !== 'clear') {
      triggerHaptic(scenario.severity === 'critical' ? [220, 80, 220] : [140]);
    }
    const ok = speakText(scenario.spokenAlert, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
    if (!ok) {
      setIsSpeaking(false);
    }
  };

  const handleToggleHaptic = () => {
    const next = !hapticEnabled;
    setHapticEnabled(next);
    if (next) {
      triggerHaptic([120, 60, 120]);
    }
  };

  const alertColors =
    scenario.severity === 'critical'
      ? 'bg-error text-on-error border-outline'
      : scenario.severity === 'caution'
      ? 'bg-primary text-on-primary border-outline'
      : 'bg-success text-on-success border-outline';

  const boxBorder =
    scenario.severity === 'critical'
      ? 'border-error'
      : scenario.severity === 'caution'
      ? 'border-primary'
      : 'border-success';

  const boxBadge =
    scenario.severity === 'critical'
      ? 'bg-error text-on-error'
      : scenario.severity === 'caution'
      ? 'bg-primary text-on-primary'
      : 'bg-success text-on-success';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
      {/* Main Stitch Screen Column */}
      <div className="lg:col-span-7 flex flex-col gap-3">
        {/* Top Status Bar (Exact Stitch Match) */}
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
            <span
              className={`w-3.5 h-3.5 rounded-full inline-block shrink-0 ${
                isPaused ? 'bg-primary' : 'bg-success'
              }`}
              aria-hidden="true"
            />
            <span className="font-label text-[13px] font-bold text-on-surface uppercase tracking-wide">
              {isPaused ? 'STREET GUARD • PAUSED' : 'STREET GUARD • OFFLINE LOCAL AI'}
            </span>
          </div>
          <span
            role="status"
            className="inline-flex items-center bg-surface border-2 border-primary rounded-sm px-2 py-1"
          >
            <span className="font-label text-[13px] font-bold text-primary uppercase tabular-nums">
              {isPaused ? 'HOLD • 0 FPS' : `${scenario.fpsLabel}`}
            </span>
          </span>
        </div>

        {/* Upper Camera Viewport with High-Contrast Bounding Boxes */}
        <section
          aria-label="Offline camera hazard detection"
          className="relative w-full aspect-[4/3] max-h-[420px] bg-surface-container border-4 border-outline rounded-md overflow-hidden"
        >
          {liveCameraOn ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              aria-label="Live street camera feed"
            />
          ) : (
            <img
              src={scenario.imageUrl}
              alt={scenario.imageAlt}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-opacity ${
                isPaused ? 'opacity-45' : 'opacity-90'
              }`}
            />
          )}

          {/* Bounding boxes */}
          {!liveCameraOn &&
            scenario.boxes.map((box) => (
              <div
                key={box.id}
                style={{
                  left: `${box.xPercent}%`,
                  top: `${box.yPercent}%`,
                  width: `${box.widthPercent}%`,
                  height: `${box.heightPercent}%`,
                }}
                className={`absolute border-4 ${boxBorder} rounded-sm pointer-events-none flex flex-col justify-start`}
              >
                <span
                  className={`${boxBadge} font-label text-[11px] sm:text-[13px] font-bold px-1.5 py-1 uppercase leading-tight tabular-nums w-fit max-w-full`}
                >
                  {box.label}
                </span>
              </div>
            ))}

          {isPaused && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55">
              <span className="bg-surface text-primary border-4 border-primary rounded-md px-5 py-3 font-headline text-[22px] font-extrabold uppercase">
                Detection Paused
              </span>
            </div>
          )}

          {liveCameraOn && (
            <div className="absolute top-2 left-2 bg-surface/90 text-primary border-2 border-primary rounded-sm px-2.5 py-1 font-label text-[12px] font-bold uppercase">
              Live Camera Active
            </div>
          )}
        </section>

        {cameraError && (
          <p className="font-body text-[14px] font-semibold text-primary bg-surface-container border-2 border-primary rounded-sm px-3 py-2">
            {cameraError}
          </p>
        )}

        {/* Giant High-Contrast Alert Banner */}
        <section aria-label="Critical hazard alert" className="flex flex-col gap-3 flex-1 justify-between">
          <div role="alert" className={`w-full border-4 rounded-md p-4 flex flex-col gap-3 ${alertColors}`}>
            <div className="flex items-start gap-3">
              {scenario.severity === 'clear' ? (
                <CheckCircle2 className="w-11 h-11 shrink-0 mt-0.5" strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-11 h-11 shrink-0 mt-0.5" strokeWidth={2.5} aria-hidden="true" />
              )}
              <h1 className="font-display text-[26px] sm:text-[28px] font-extrabold uppercase leading-tight tabular-nums">
                {isPaused ? 'NAVIGATION PAUSED — STAND BY' : scenario.alertHeadline}
              </h1>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t-2 border-current/40">
              <button
                type="button"
                onClick={handleSpeakAlert}
                className="flex items-center gap-2 font-label text-[15px] font-extrabold uppercase min-h-[44px] underline underline-offset-4"
              >
                {isSpeaking ? (
                  <VolumeX className="w-7 h-7 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-7 h-7 shrink-0" aria-hidden="true" />
                )}
                <span>{isSpeaking ? 'Speaking... Tap Stop' : 'Speaking...'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleHaptic}
                className="flex items-center gap-2 font-label text-[15px] font-extrabold uppercase min-h-[44px] underline underline-offset-4"
              >
                <Vibrate className="w-7 h-7 shrink-0" aria-hidden="true" />
                <span>{hapticEnabled ? 'Haptic Alert ON' : 'Haptic Alert OFF'}</span>
              </button>
            </div>
          </div>

          {/* Pause / Resume Navigation Button */}
          <button
            type="button"
            onClick={onTogglePause}
            className="w-full min-h-[80px] bg-surface text-on-surface border-4 border-outline rounded-md px-6 py-4 flex items-center justify-center gap-3 transition-colors duration-100 hover:bg-surface-container"
          >
            {isPaused ? (
              <PlayCircle className="w-8 h-8 text-success shrink-0" aria-hidden="true" />
            ) : (
              <PauseCircle className="w-8 h-8 shrink-0" aria-hidden="true" />
            )}
            <span className="font-label text-[16px] font-extrabold uppercase tracking-wide">
              {isPaused ? 'RESUME NAVIGATION' : 'PAUSE NAVIGATION'}
            </span>
          </button>
        </section>
      </div>

      {/* Right Column: Scene Switcher & Guidance Details */}
      <aside className="lg:col-span-5 flex flex-col gap-4">
        <div className="bg-surface-container border-4 border-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b-2 border-outline-variant pb-2">
            <h2 className="font-headline text-[20px] font-bold text-primary uppercase">
              Offline Street Scenes
            </h2>
            <span className="font-mono text-[13px] font-bold text-on-surface-variant tabular-nums">
              #{frameCount}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {STREET_SCENARIOS.map((item, idx) => {
              const active = idx === scenarioIndex && !liveCameraOn;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    stopWebcam();
                    setLiveCameraOn(false);
                    onSelectScenario(idx);
                  }}
                  className={`w-full min-h-[60px] rounded-sm border-3 px-3 py-2 text-left transition-colors flex items-center justify-between gap-3 ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline-variant hover:border-primary'
                  }`}
                >
                  <div>
                    <div className="font-headline text-[16px] font-bold uppercase">{item.name}</div>
                    <div className="font-body text-[14px] font-semibold opacity-90">
                      {item.locationLabel}
                    </div>
                  </div>
                  <span className="font-mono text-[12px] font-bold uppercase shrink-0">
                    {item.severity}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 pt-2">
            <button
              type="button"
              onClick={() => onSelectScenario((scenarioIndex + 1) % STREET_SCENARIOS.length)}
              className="w-full min-h-[52px] bg-surface text-primary border-2 border-primary rounded-sm px-4 py-2 font-label text-[14px] font-extrabold uppercase flex items-center justify-center gap-2 hover:bg-[#1a1a00]"
            >
              <SkipForward className="w-5 h-5" aria-hidden="true" />
              <span>Next Street Scene</span>
            </button>

            <button
              type="button"
              onClick={handleToggleLiveCamera}
              className="w-full min-h-[52px] bg-surface text-on-surface border-2 border-outline rounded-sm px-4 py-2 font-label text-[14px] font-extrabold uppercase flex items-center justify-center gap-2 hover:bg-surface-container"
            >
              <Camera className="w-5 h-5" aria-hidden="true" />
              <span>{liveCameraOn ? 'Stop Live Camera' : 'Use Device Camera'}</span>
            </button>
          </div>
        </div>

        <div className="bg-surface-container border-2 border-outline-variant rounded-md p-4 flex flex-col gap-2">
          <span className="font-label text-[13px] font-bold uppercase text-primary">
            Recommended Safe Step
          </span>
          <p className="font-body text-[16px] font-semibold text-on-surface leading-relaxed">
            {scenario.actionTip}
          </p>
        </div>
      </aside>
    </div>
  );
}

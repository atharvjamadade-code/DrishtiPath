import { VoiceActionResult } from '../types/app';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResultLike;
    length: number;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isSpeechSynthesisAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionAvailable(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisAvailable()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors in restricted browser environments
  }
}

export function speakText(
  text: string,
  options?: {
    rate?: number;
    lang?: string;
    onStart?: () => void;
    onEnd?: () => void;
  }
): boolean {
  if (!isSpeechSynthesisAvailable()) {
    options?.onEnd?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options?.rate ?? 0.96;
    utterance.pitch = 1.0;
    utterance.lang = options?.lang ?? 'en-IN';
    utterance.onstart = () => options?.onStart?.();
    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options?.onEnd?.();
    return false;
  }
}

export function triggerHaptic(pattern: number | number[] = [180, 90, 180]): boolean {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      return navigator.vibrate(pattern);
    } catch {
      return false;
    }
  }
  return false;
}

export function startVoiceCapture(callbacks: {
  onTranscript: (transcript: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): (() => void) | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError('Voice input is unavailable in this browser. Select or type a command below.');
    callbacks.onEnd();
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = 'en-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const first = event.results?.[0]?.[0]?.transcript?.trim();
    if (first) {
      callbacks.onTranscript(first);
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed') {
      callbacks.onError('Microphone permission denied. Use quick voice buttons or type below.');
    } else if (event.error !== 'aborted') {
      callbacks.onError('Could not hear clearly. Try again or tap a command below.');
    }
  };

  recognition.onend = () => {
    callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('Voice capture could not start. Tap a command below.');
    callbacks.onEnd();
    return null;
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore stop race
    }
  };
}

export function parseVoiceCommand(rawInput: string): VoiceActionResult {
  const lower = rawInput.toLowerCase().trim();

  if (lower.includes('home') || lower.includes('hub') || lower.includes('main menu') || lower.includes('back')) {
    return {
      transcript: rawInput,
      targetScreen: 'home',
      spokenReply: 'Opening DrishtiPath Voice Home Hub.',
    };
  }

  if (lower.includes('pause') || lower.includes('stop alert') || lower.includes('freeze')) {
    return {
      transcript: rawInput,
      targetScreen: 'street-guard',
      commandAction: 'pause-nav',
      spokenReply: 'Street Guard navigation paused.',
    };
  }

  if (lower.includes('resume') || lower.includes('continue walking')) {
    return {
      transcript: rawInput,
      targetScreen: 'street-guard',
      commandAction: 'resume-nav',
      spokenReply: 'Resuming Street Guard hazard alerts.',
    };
  }

  if (lower.includes('next scene') || lower.includes('next hazard') || lower.includes('change street')) {
    return {
      transcript: rawInput,
      targetScreen: 'street-guard',
      commandAction: 'next-scenario',
      spokenReply: 'Switching to next street camera view.',
    };
  }

  if (
    lower.includes('street') ||
    lower.includes('guard') ||
    lower.includes('hazard') ||
    lower.includes('walk') ||
    lower.includes('manhole') ||
    lower.includes('camera')
  ) {
    return {
      transcript: rawInput,
      targetScreen: 'street-guard',
      spokenReply: 'Opening Street Guard offline hazard mode.',
    };
  }

  if (lower.includes('washroom') || lower.includes('toilet') || lower.includes('restroom') || lower.includes('bathroom')) {
    return {
      transcript: rawInput,
      targetScreen: 'places',
      targetTab: 'washroom',
      commandAction: 'read-aloud',
      spokenReply: 'Opening accessible washroom clock-face guide.',
    };
  }

  if (lower.includes('lift') || lower.includes('elevator') || lower.includes('tactile') || lower.includes('ramp')) {
    return {
      transcript: rawInput,
      targetScreen: 'places',
      targetTab: 'lift',
      commandAction: 'read-aloud',
      spokenReply: 'Opening lift and tactile path guide.',
    };
  }

  if (lower.includes('139') || lower.includes('cmrl') || lower.includes('station help') || lower.includes('helpline')) {
    return {
      transcript: rawInput,
      targetScreen: 'places',
      targetTab: 'help',
      spokenReply: 'Opening station help numbers, 139 and CMRL.',
    };
  }

  if (lower.includes('egmore')) {
    return {
      transcript: rawInput,
      targetScreen: 'places',
      targetStationId: 'egmore-railway',
      spokenReply: 'Loaded offline blueprint for Chennai Egmore Junction.',
    };
  }

  if (lower.includes('koyambedu') || lower.includes('cmbt') || lower.includes('bus stand')) {
    return {
      transcript: rawInput,
      targetScreen: 'places',
      targetStationId: 'koyambedu-cmbt',
      spokenReply: 'Loaded offline blueprint for Koyambedu CMBT Bus Stand.',
    };
  }

  if (lower.includes('central') || lower.includes('station') || lower.includes('place') || lower.includes('metro') || lower.includes('blueprint')) {
    return {
      transcript: rawInput,
      targetScreen: 'places',
      targetStationId: 'chennai-central',
      spokenReply: 'Opening Chennai Central Metro offline blueprint.',
    };
  }

  if (lower.includes('read aloud') || lower.includes('read layout') || lower.includes('speak layout')) {
    return {
      transcript: rawInput,
      targetScreen: 'places',
      commandAction: 'read-aloud',
      spokenReply: 'Reading current layout aloud.',
    };
  }

  if (lower.includes('coimbatore')) {
    return {
      transcript: rawInput,
      targetScreen: 'assist',
      targetRouteId: 'chennai-coimbatore',
      spokenReply: 'Prepared One-Click Assist from Chennai Central to Coimbatore. Fee is 150 rupees.',
    };
  }

  if (lower.includes('trichy') || lower.includes('tiruchirappalli')) {
    return {
      transcript: rawInput,
      targetScreen: 'assist',
      targetRouteId: 'chennai-trichy',
      spokenReply: 'Prepared One-Click Assist from Chennai Egmore to Trichy. Fee is 100 rupees.',
    };
  }

  if (lower.includes('vellore') || lower.includes('katpadi')) {
    return {
      transcript: rawInput,
      targetScreen: 'assist',
      targetRouteId: 'chennai-vellore',
      spokenReply: 'Prepared One-Click Assist from Chennai Central to Katpadi Vellore. Fee is 90 rupees.',
    };
  }

  if (lower.includes('confirm') && lower.includes('book')) {
    return {
      transcript: rawInput,
      targetScreen: 'assist',
      commandAction: 'confirm-booking',
      spokenReply: 'Confirming your One-Click Assist booking.',
    };
  }

  if (
    lower.includes('madurai') ||
    lower.includes('assist') ||
    lower.includes('book') ||
    lower.includes('travel') ||
    lower.includes('ticket') ||
    lower.includes('train') ||
    lower.includes('bus')
  ) {
    return {
      transcript: rawInput,
      targetScreen: 'assist',
      targetRouteId: 'chennai-madurai',
      spokenReply: 'Opening One-Click Assist for Chennai Egmore to Madurai Junction. Fee is 120 rupees.',
    };
  }

  return {
    transcript: rawInput,
    spokenReply: `I heard "${rawInput}". Say Street Guard, Washroom layout, Chennai Central, or Madurai assist.`,
  };
}

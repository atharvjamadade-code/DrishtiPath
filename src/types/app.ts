export type ScreenId = 'home' | 'street-guard' | 'places' | 'assist';

export type GuideTabId = 'washroom' | 'lift' | 'help';

export type HazardSeverity = 'critical' | 'caution' | 'clear';

export interface HazardBox {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  heightPercent: number;
  severity: HazardSeverity;
  distanceLabel: string;
}

export interface StreetScenario {
  id: string;
  name: string;
  locationLabel: string;
  imageUrl: string;
  imageAlt: string;
  severity: HazardSeverity;
  alertHeadline: string;
  spokenAlert: string;
  fpsLabel: string;
  actionTip: string;
  boxes: HazardBox[];
}

export interface ClockFacePoint {
  hour: number; // 12, 3, 6, 9
  shortLabel: string;
  detail: string;
}

export interface StationGuideTab {
  title: string;
  spokenSummary: string;
  items: string[];
  clockPoints?: ClockFacePoint[];
  contacts?: Array<{
    name: string;
    number: string;
    description: string;
  }>;
}

export interface StationBlueprint {
  id: string;
  name: string;
  code: string;
  lineInfo: string;
  entryGate: string;
  savedDate: string;
  tabs: Record<GuideTabId, StationGuideTab>;
}

export interface TravelRouteOption {
  id: string;
  spokenPrompt: string;
  origin: string;
  destination: string;
  routeTitle: string;
  modeLabel: string;
  concessionTitle: string;
  concessionDetail: string;
  assistFee: number;
  sahayakName: string;
  pickupPoint: string;
  departureWindow: string;
  duration: string;
}

export interface ConfirmedAssistBooking {
  referenceId: string;
  routeId: string;
  routeTitle: string;
  spokenRequest: string;
  assistFee: number;
  concessionDetail: string;
  sahayakName: string;
  pickupPoint: string;
  departureWindow: string;
  language: 'English' | 'Tamil' | 'Hindi';
  smsBody: string;
  createdAt: string;
}

export interface VoiceActionResult {
  transcript: string;
  targetScreen?: ScreenId;
  targetTab?: GuideTabId;
  targetRouteId?: string;
  targetStationId?: string;
  commandAction?: 'read-aloud' | 'pause-nav' | 'resume-nav' | 'confirm-booking' | 'next-scenario';
  spokenReply: string;
}

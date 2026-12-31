import { StationBlueprint, StreetScenario, TravelRouteOption } from '../types/app';

export const STREET_SCENARIOS: StreetScenario[] = [
  {
    id: 'manhole-bike',
    name: 'Open Manhole & Bike',
    locationLabel: 'T. Nagar Usman Road Edge',
    imageUrl: '/src/assets/images/chennai_street_hazard_1798735800126.jpg',
    imageAlt:
      'Eye-level Chennai street view showing an uncovered open manhole on the lower right foreground and a motorbike approaching on the left side.',
    severity: 'critical',
    alertHeadline: 'STOP: OPEN MANHOLE 3 METERS AHEAD',
    spokenAlert:
      'Stop immediately. Open manhole 3 meters ahead on your right. Wrong-way motorbike approaching on your left.',
    fpsLabel: 'LOW-RES CAM • 4 FPS',
    actionTip: 'Step 1 meter left toward the raised curb edge and wait for the bike to pass.',
    boxes: [
      {
        id: 'bike-left',
        label: 'WRONG-WAY BIKE — LEFT',
        xPercent: 25,
        yPercent: 9,
        widthPercent: 22,
        heightPercent: 37,
        severity: 'critical',
        distanceLabel: '8m',
      },
      {
        id: 'manhole-ahead',
        label: 'OPEN MANHOLE — 3m AHEAD',
        xPercent: 48,
        yPercent: 62,
        widthPercent: 42,
        heightPercent: 27,
        severity: 'critical',
        distanceLabel: '3m',
      },
    ],
  },
  {
    id: 'metro-crossing',
    name: 'Crosswalk & Auto-Rickshaw',
    locationLabel: 'Guindy Metro Entrance Crossing',
    imageUrl: '/src/assets/images/chennai_street_crossing_1798735800766.jpg',
    imageAlt:
      'Chennai zebra crosswalk outside Guindy Metro Station with an auto-rickshaw waiting on the right and a low-hanging tree branch overhead.',
    severity: 'caution',
    alertHeadline: 'CAUTION: LOW BRANCH & AUTO ON RIGHT',
    spokenAlert:
      'Caution. Low tree branch overhead on your left. Auto-rickshaw stopped on your right edge. Zebra crossing straight ahead.',
    fpsLabel: 'LOW-RES CAM • 4 FPS',
    actionTip: 'Keep slightly center-left and check for clear audio cue before stepping onto the crossing.',
    boxes: [
      {
        id: 'branch-top',
        label: 'LOW BRANCH — HEAD LEVEL',
        xPercent: 2,
        yPercent: 2,
        widthPercent: 68,
        heightPercent: 22,
        severity: 'caution',
        distanceLabel: '2m',
      },
      {
        id: 'auto-right',
        label: 'AUTO-RICKSHAW — RIGHT',
        xPercent: 65,
        yPercent: 48,
        widthPercent: 33,
        heightPercent: 36,
        severity: 'caution',
        distanceLabel: '4m',
      },
    ],
  },
  {
    id: 'clear-tactile',
    name: 'Clear Tactile Footpath',
    locationLabel: 'Anna Salai Shaded Walkway',
    imageUrl: '/src/assets/images/chennai_street_clear_1798735800285.jpg',
    imageAlt:
      'Unobstructed Chennai footpath with yellow tactile paving tiles running straight ahead under shade trees.',
    severity: 'clear',
    alertHeadline: 'CLEAR PATH: TACTILE TILES AHEAD',
    spokenAlert:
      'Path clear. Yellow tactile paving continues straight ahead for 15 meters. Boundary wall on your left.',
    fpsLabel: 'LOW-RES CAM • 4 FPS',
    actionTip: 'Follow the center tactile strip straight ahead; pedestrians walking calmly in front.',
    boxes: [
      {
        id: 'tactile-strip',
        label: 'TACTILE PATH — CLEAR 15m',
        xPercent: 40,
        yPercent: 52,
        widthPercent: 21,
        heightPercent: 46,
        severity: 'clear',
        distanceLabel: '15m',
      },
    ],
  },
];

export const STATION_BLUEPRINTS: StationBlueprint[] = [
  {
    id: 'chennai-central',
    name: 'CHENNAI CENTRAL METRO',
    code: 'CMRL-CCM',
    lineInfo: 'Blue & Green Interchange',
    entryGate: 'Gate 2 Accessible Ramp',
    savedDate: 'Cached Offline',
    tabs: {
      washroom: {
        title: 'ACCESSIBLE WASHROOM — GATE 2 (CLOCK-FACE GUIDE)',
        spokenSummary:
          'Accessible Washroom at Gate 2. Entry pushes inward with flat floor. At 9 o’clock is the washbasin and sensor tap. At 12 o’clock is the accessible stall with grab bars. At 3 o’clock is the hand dryer.',
        items: [
          'Entry: Door pushes inward, flat floor',
          "9 O'Clock: Washbasin & sensor tap",
          "12 O'Clock: Accessible stall with grab bars",
          "3 O'Clock: Hand dryer",
        ],
        clockPoints: [
          { hour: 12, shortLabel: 'Stall + Grab Bars', detail: 'Accessible western stall straight ahead' },
          { hour: 3, shortLabel: 'Hand Dryer', detail: 'Automatic warm-air dryer on right wall' },
          { hour: 6, shortLabel: 'Entry Door', detail: 'Flat floor, door pushes inward from corridor' },
          { hour: 9, shortLabel: 'Washbasin', detail: 'Sensor tap and liquid soap on left wall' },
        ],
      },
      lift: {
        title: 'LIFT & TACTILE PATH — GATE 2 TO PLATFORM',
        spokenSummary:
          'Lift and Tactile Path from Gate 2. Follow the raised yellow strip straight ahead for 12 meters to the fare gate. At 3 o’clock is the Braille-labeled lift to Concourse and Platforms. At 9 o’clock is the station help desk.',
        items: [
          'Entry: Yellow tactile strip starts at Gate 2 ramp',
          "12 O'Clock: Wide accessible fare gate (12 meters)",
          "3 O'Clock: Lift with Braille panel & voice floor chime",
          "9 O'Clock: Manned station help desk & wheelchair bay",
        ],
        clockPoints: [
          { hour: 12, shortLabel: 'Wide Fare Gate', detail: '12 meters straight ahead along tactile strip' },
          { hour: 3, shortLabel: 'Accessible Lift', detail: 'Braille buttons, audio floor chimes to B1 / B2' },
          { hour: 6, shortLabel: 'Gate 2 Ramp', detail: 'Gentle slope entry from street level' },
          { hour: 9, shortLabel: 'Help Desk', detail: 'CMRL staff & portable wheelchair bay' },
        ],
      },
      help: {
        title: 'CALL STATION HELP (139 / CMRL)',
        spokenSummary:
          'Station assistance helplines for Chennai Central Metro. Tap Call Rail Madad 139 for railway escort, or CMRL Helpline 1860 425 1515 for metro staff to meet you at Gate 2.',
        items: [
          'Direct staff escort available at Gate 2 ramp within 5 mins',
          'State your coach/gate position for fastest pickup',
          'Offline SMS fallback sends Gate 2 GPS coordinates',
        ],
        contacts: [
          {
            name: 'Rail Madad & Divyangjan Escort',
            number: '139',
            description: '24/7 toll-free national railway passenger & escort helpline',
          },
          {
            name: 'Chennai Metro (CMRL) Control',
            number: '18604251515',
            description: 'Request lift or tactile escort directly at Chennai Central Metro',
          },
          {
            name: 'Emergency Response (India)',
            number: '112',
            description: 'Immediate medical, fire, or police emergency support',
          },
        ],
      },
    },
  },
  {
    id: 'egmore-railway',
    name: 'CHENNAI EGMORE JUNCTION',
    code: 'SR-MS',
    lineInfo: 'Southern Railway Hub',
    entryGate: 'Main Portico Gate 1',
    savedDate: 'Cached Offline',
    tabs: {
      washroom: {
        title: 'ACCESSIBLE WASHROOM — PLATFORM 1 (CLOCK-FACE GUIDE)',
        spokenSummary:
          'Accessible Washroom on Platform 1 near Main Portico. Entry door slides right with zero threshold. At 9 o’clock is the low-height washbasin. At 12 o’clock is the accessible stall with dual side rails. At 3 o’clock is the emergency call cord.',
        items: [
          'Entry: Sliding door opens right, zero step',
          "9 O'Clock: Low-height washbasin & lever tap",
          "12 O'Clock: Accessible stall with dual side rails",
          "3 O'Clock: Red emergency pull cord & buzzer",
        ],
        clockPoints: [
          { hour: 12, shortLabel: 'Stall + Rails', detail: 'Accessible stall with hinged grab rails' },
          { hour: 3, shortLabel: 'Pull Cord', detail: 'Red emergency call cord alerts Station Master' },
          { hour: 6, shortLabel: 'Sliding Door', detail: 'Zero threshold access from Platform 1' },
          { hour: 9, shortLabel: 'Washbasin', detail: 'Low-height basin with easy lever faucet' },
        ],
      },
      lift: {
        title: 'BATTERY CART & LIFT — PLATFORM 1 TO 4',
        spokenSummary:
          'Battery Cart and Lift access at Chennai Egmore. From Main Portico Gate 1, follow the tactile path straight for 18 meters to the battery-operated cart counter. At 3 o’clock is Lift B connecting to the foot-over-bridge.',
        items: [
          'Entry: Tactile tiles begin inside Main Portico Gate 1',
          "12 O'Clock: Free battery cart pickup desk (18 meters)",
          "3 O'Clock: Lift B to foot-over-bridge (Platforms 2–4)",
          "9 O'Clock: May I Help You booth & concession desk",
        ],
        clockPoints: [
          { hour: 12, shortLabel: 'Battery Cart', detail: 'Free senior & Divyangjan cart boarding' },
          { hour: 3, shortLabel: 'Lift B', detail: 'Direct access to Platforms 2, 3, and 4 bridge' },
          { hour: 6, shortLabel: 'Portico Gate 1', detail: 'Auto & taxi drop-off ramp behind you' },
          { hour: 9, shortLabel: 'Help Booth', detail: 'Railway staff escort & ticket verification' },
        ],
      },
      help: {
        title: 'CALL STATION HELP (139 / EGMORE)',
        spokenSummary:
          'Chennai Egmore Station help. Call 139 for immediate Sahayak escort or wheelchair battery cart booking at Main Portico.',
        items: [
          'Mention train number and coach position (e.g., S1, B2)',
          'Battery cart service operates across Platforms 1 to 11',
          'Divyangjan ticket concession counter beside Gate 1',
        ],
        contacts: [
          {
            name: 'Rail Madad Escort Line',
            number: '139',
            description: 'Book wheelchair, battery cart, or Sahayak escort at Egmore',
          },
          {
            name: 'Egmore Station Master Office',
            number: '04428190216',
            description: 'Platform 1 accessible bay coordination desk',
          },
        ],
      },
    },
  },
  {
    id: 'koyambedu-cmbt',
    name: 'KOYAMBEDU CMBT BUS STAND',
    code: 'TNSTC-CMBT',
    lineInfo: 'State & Moffussil Terminal',
    entryGate: 'Platform 1 South Ramp',
    savedDate: 'Cached Offline',
    tabs: {
      washroom: {
        title: 'ACCESSIBLE WASHROOM — BAY 1 (CLOCK-FACE GUIDE)',
        spokenSummary:
          'Accessible Washroom next to Bay 1 Enquiry. Entry door opens outward on a wide flat landing. At 12 o’clock is the toilet stall with L-shaped grab bar. At 9 o’clock is the handwash sink and mirror. At 3 o’clock is the raised coat hook and shelf.',
        items: [
          'Entry: Wide outward door, flat tile floor',
          "9 O'Clock: Handwash sink & sensor soap",
          "12 O'Clock: Stall with L-shaped support bar",
          "3 O'Clock: Raised luggage shelf & hook",
        ],
        clockPoints: [
          { hour: 12, shortLabel: 'Stall + Bar', detail: 'L-shaped support rail straight ahead' },
          { hour: 3, shortLabel: 'Bag Shelf', detail: 'Raised shelf for cane or travel bag' },
          { hour: 6, shortLabel: 'Outward Door', detail: 'Wide flat corridor near Bay 1 enquiry' },
          { hour: 9, shortLabel: 'Handwash Sink', detail: 'Cool water tap and soap dispenser' },
        ],
      },
      lift: {
        title: 'SUBWAY RAMP & METRO LINK — CMBT',
        spokenSummary:
          'Pedestrian ramp linking CMBT bus bays to Koyambedu Metro. Follow the tactile guide strip straight ahead for 20 meters toward Platform 1 South Exit. At 9 o’clock is the free state bus concession counter.',
        items: [
          'Entry: Tactile concrete blocks along Bay 1 corridor',
          "12 O'Clock: Sloped footway to CMBT Metro Station",
          "3 O'Clock: Audio-announced Madurai & Trichy bays",
          "9 O'Clock: TNSTC free-pass verification desk",
        ],
        clockPoints: [
          { hour: 12, shortLabel: 'Metro Link', detail: '20m tactile strip to CMBT Metro elevator' },
          { hour: 3, shortLabel: 'South Bays', detail: 'Madurai, Trichy, and Salem TNSTC buses' },
          { hour: 6, shortLabel: 'Main Entry', detail: 'South ramp drop-off zone' },
          { hour: 9, shortLabel: 'Pass Counter', detail: 'Free State Bus pass verification desk' },
        ],
      },
      help: {
        title: 'CALL TERMINAL HELP (CMBT / TNSTC)',
        spokenSummary:
          'CMBT Bus Terminal assistance. Call TNSTC helpline 1800 599 1500 for boarding help and free state bus concession seating.',
        items: [
          'Front-row reserved seating on all TNSTC buses',
          'Conductor boarding assist at Bays 1–6',
          'Show UDID / disability card for free state bus travel',
        ],
        contacts: [
          {
            name: 'TNSTC Toll-Free Helpline',
            number: '18005991500',
            description: 'State bus boarding assistance & schedule announcements',
          },
          {
            name: 'Emergency Response (India)',
            number: '112',
            description: '24/7 rapid assistance across terminal premises',
          },
        ],
      },
    },
  },
];

export const TRAVEL_ROUTES: TravelRouteOption[] = [
  {
    id: 'chennai-madurai',
    spokenPrompt: 'I want to go from Chennai to Madurai tomorrow morning.',
    origin: 'Chennai Egmore',
    destination: 'Madurai Jn',
    routeTitle: 'Chennai Egmore → Madurai Jn (Train / TNSTC Bus)',
    modeLabel: 'Train 12635 Vaigai Exp · TNSTC Bay 2',
    concessionTitle: 'Govt Concession Applied',
    concessionDetail: '75% Divyangjan Rail Concession / Free State Bus',
    assistFee: 120,
    sahayakName: 'Karthik M. (ID: DP-CHN-408)',
    pickupPoint: 'Egmore Main Portico Gate 1 Ramp',
    departureWindow: 'Tomorrow · 06:00 AM – 01:30 PM',
    duration: '7h 20m',
  },
  {
    id: 'chennai-coimbatore',
    spokenPrompt: 'Book assistance from Chennai Central to Coimbatore on Friday.',
    origin: 'Chennai Central',
    destination: 'Coimbatore Jn',
    routeTitle: 'Chennai Central → Coimbatore Jn (Train / AC Bus)',
    modeLabel: 'Train 12675 Kovai Exp · Platform 4',
    concessionTitle: 'Govt Concession Applied',
    concessionDetail: '75% Divyangjan Rail Concession / Free State Bus',
    assistFee: 150,
    sahayakName: 'Priya S. (ID: DP-CHN-219)',
    pickupPoint: 'Chennai Central Gate 2 Metro Lift',
    departureWindow: 'Friday · 06:10 AM – 01:55 PM',
    duration: '7h 45m',
  },
  {
    id: 'chennai-trichy',
    spokenPrompt: 'I need a Sahayak from Chennai to Trichy tomorrow evening.',
    origin: 'Chennai Egmore',
    destination: 'Tiruchirappalli Jn',
    routeTitle: 'Chennai Egmore → Tiruchirappalli Jn (Train / Bus)',
    modeLabel: 'Train 12605 Pallavan Exp · Platform 1',
    concessionTitle: 'Govt Concession Applied',
    concessionDetail: '75% Divyangjan Rail Concession / Free State Bus',
    assistFee: 100,
    sahayakName: 'Senthil R. (ID: DP-CHN-312)',
    pickupPoint: 'Egmore Battery Cart Counter',
    departureWindow: 'Tomorrow · 03:45 PM – 09:15 PM',
    duration: '5h 30m',
  },
  {
    id: 'chennai-vellore',
    spokenPrompt: 'Take me from Chennai to Vellore Katpadi next morning.',
    origin: 'Chennai Central',
    destination: 'Katpadi Jn (Vellore)',
    routeTitle: 'Chennai Central → Katpadi Jn (Train / TNSTC Bus)',
    modeLabel: 'Train 12609 Express · Platform 7',
    concessionTitle: 'Govt Concession Applied',
    concessionDetail: '75% Divyangjan Rail Concession / Free State Bus',
    assistFee: 90,
    sahayakName: 'Anitha K. (ID: DP-CHN-115)',
    pickupPoint: 'Central Wall Tax Road Accessible Gate',
    departureWindow: 'Tomorrow · 07:30 AM – 09:50 AM',
    duration: '2h 20m',
  },
];

export const QUICK_VOICE_COMMANDS = [
  'Open Street Guard',
  'Show washroom layout',
  'Show lift and tactile path',
  'Read layout aloud',
  'Chennai to Madurai tomorrow',
  'Chennai to Coimbatore',
  'Call station help 139',
  'Go home',
];

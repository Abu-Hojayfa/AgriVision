/**
 * English (default) strings.
 *
 * Keys are grouped by feature. Every key MUST have a matching entry in
 * `bn.ts` (and any future locale). Anything new added to one file without
 * the other is surfaced by the runtime fallback in `I18nProvider`.
 */
export const en = {
  // App
  app: {
    name: 'AgriVision',
    region: 'BOGURA',
  },

  // Tabs
  tabs: {
    home: 'Home',
    history: 'History',
    scan: 'Scan',
    ask: 'Ask',
    profile: 'Profile',
  },

  // Greeting (locale-formatted date)
  greeting: {
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
    night: 'Good evening',
    fallback: 'Welcome back',
  },

  // Pipeline stage labels (matched to data/pipeline.ts)
  pipeline: {
    stage_upload: 'Uploading image',
    stage_quality: 'Checking image quality',
    stage_crop: 'Detecting crop',
    stage_disease: 'Identifying disease',
    stage_weather: 'Retrieving weather',
    stage_knowledge: 'Matching knowledge base',
    stage_ebde: 'Computing decision',
    finalising: 'Finalising',
    diagnosingTitle: 'DIAGNOSING',
    aiPipeline: 'AI PIPELINE',
    stagesHeader: 'STAGES',
    msSuffix: ' ms',
    statusDone: ' · done',
    statusRunning: ' · running',
  },

  // Confidence band labels (StatusPill kind='confidence')
  confidence: {
    high: 'High confidence',
    moderate: 'Moderate confidence',
    low: 'Low confidence',
    insufficient: 'Insufficient data',
  },

  // Risk level labels (StatusPill kind='risk')
  risk: {
    low: 'Low risk',
    medium: 'Medium risk',
    high: 'High risk',
    severe: 'Severe risk',
    // Used inside RiskBadge (caps)
    lowShort: 'LOW',
    mediumShort: 'MEDIUM',
    highShort: 'HIGH',
    severeShort: 'SEVERE',
  },

  // Home screen
  home: {
    location: 'AGRIVISION · BOGURA',
    healthLabel: 'FARM HEALTH INDEX',
    healthDeltaNote: 'vs last week',
    healthUp: '▲ 04',
    healthDiagnoses: '12 diagnoses',
    healthAlerts: '· 4 active alerts',
    healthWeather: '· 31°C / 82%',
    scanCta: 'Scan crop leaf',
    scanCardBadge: 'AI DIAGNOSTICS ENGINE',
    scanCardTitle: 'Scan Crop Leaf',
    scanCardSub: 'Take a clear photo of an affected leaf to identify diseases, risk severity, and recommended treatments instantly.',
    scanCardCamera: 'Open Camera',
    scanCardGallery: 'Choose Photo',
    scanCardTag1: '⚡ Instant Diagnosis',
    scanCardTag2: '🧪 98% AI Accuracy',
    scanCardTag3: '💊 Remedies',
    alertsTitle: 'ACTIVE ALERTS',
    alertsHint: '{count}',
    recentTitle: 'RECENT DIAGNOSES',
    recentHint: 'VIEW ALL →',
    todayTitle: 'TODAY',
    temp: 'TEMP',
    hum: 'HUM',
    rain: 'RAIN',
    wind: 'WIND',
    degC: '°C',
    pct: '%',
    mm: 'mm',
    kmh: 'km/h',
    weatherTemp: 'TEMP',
    weatherHum: 'HUM',
    weatherRain: 'RAIN',
    weatherWind: 'WIND',
    alertTomatoCrop: 'TOMATO',
    alertTomatoTitle: 'Early blight spreading',
    alertTomatoMeta: 'Field 02 · 2 h ago',
    alertPotatoCrop: 'POTATO',
    alertPotatoTitle: 'Late blight risk · weather',
    alertPotatoMeta: 'Field 01 · 1 d ago',
    alertWheatCrop: 'WHEAT',
    alertWheatTitle: 'Yellow rust detected',
    alertWheatMeta: 'Field 04 · 7 d ago',
  },

  // History screen
  history: {
    eyebrow: 'DIAGNOSIS LOG',
    entries: 'entries',
    title: '{count} entries',
    thCrop: 'CROP / DISEASE',
    thConf: 'CONF.',
    thWhen: 'WHEN',
    summary: 'SUMMARY',
    bandHigh: 'HIGH',
    bandModerate: 'MOD.',
    bandLow: 'LOW',
    bandHealthy: 'HEALTHY',
  },

  // Ask screen
  ask: {
    eyebrow: 'VOICE ASSISTANT',
    title: 'Ask your crop question.',
    micTap: 'TAP TO SPEAK',
    micListening: 'LISTENING · 0:03',
    micHint: 'Demo build · responses simulated locally.',
    suggestionsTitle: 'SUGGESTED QUESTIONS',
    typeQuestion: 'Type a question',
    suggestion1: 'Why are my tomato leaves turning yellow?',
    suggestion2: 'Is it safe to spray fungicide before rain?',
    suggestion3: 'What is the best time to apply copper?',
    suggestion4: 'How long does early blight take to spread?',
  },

  // Scan screen
  scan: {
    title: 'SCAN CROP LEAF',
    cancel: 'CANCEL',
    placeholderLabel: 'LIVE PREVIEW',
    placeholderHint: 'Camera off in demo',
    captureTitle: 'CAPTURE',
    captureCamera: 'CAMERA',
    captureGallery: 'GALLERY',
    cropTitle: 'CROP TYPE',
    cropHint: 'OPTIONAL',
    cropTomato: 'TOMATO',
    cropPotato: 'POTATO',
    cropRice: 'RICE',
    cropWheat: 'WHEAT',
    cropMaize: 'MAIZE',
    cropChilli: 'CHILLI',
    cropOther: 'OTHER',
    startDiagnosis: 'Start diagnosis',
    footnote: 'DEMO MODE · Uploads a fabricated result after ~6 s.',
  },

  // Result screen
  result: {
    backHome: '← HOME',
    severityRisk: 'SEVERITY & RISK',
    evidenceTitle: 'EVIDENCE',
    visualColumn: 'VISUAL',
    weatherColumn: 'WEATHER',
    knowledgeColumn: 'KNOWLEDGE',
    atScanTitle: 'AT TIME OF SCAN',
    capturedLabel: 'Captured',
    locationLabel: 'Location',
    tempHumidityLabel: 'Temp / Humidity',
    rainfallLabel: 'Recent rainfall',
    rainfallValue: '{mm} mm / 24h',
    recommendationsTitle: 'RECOMMENDED ACTIONS',
    stepsHint: '{count} STEPS',
    saveToLog: 'Save to log',
    rescan: 'Re-scan this crop',
    footnote: '{id} · DEMO DATA · THIS IS NOT A SUBSTITUTE FOR AN AGRONOMIST.',
    notFoundTitle: 'No diagnosis found.',
    goBack: 'Go back',
    // risk note copy
    riskNoteZero: 'No visible lesions on inspected tissue.',
    riskNoteEarly: 'Early stage. Targeted action can prevent spread.',
    riskNoteMid: 'Mid-stage. Coordinate with nearby fields within 2 km.',
    riskNoteAdvanced: 'Advanced. Immediate containment recommended.',
    // Recommendation category labels
    categoryTreatment: 'TREATMENT',
    categoryPrevention: 'PREVENTION',
    categoryMonitoring: 'MONITORING',
    categoryConsultation: 'CONSULTATION',
    // band markers
    bandInsufficientRange: '<40',
    bandLowRange: '40–65',
    bandModerateRange: '65–85',
    bandHighRange: '85+',
  },

  // Settings / Profile screen
  settings: {
    eyebrow: 'FARMER PROFILE & PREFERENCES',
    title: 'AgriVision',
    farmerName: 'Md. Rafiqul Islam',
    farmerRole: 'Lead Farmer & Field Owner',
    farmerLocation: 'Bogura, Rajshahi Division',
    farmerBadge: 'Verified Farmer',
    farmerPhone: '+880 1712-345678',
    statsFields: 'Active Fields',
    statsScans: 'Scans Done',
    statsHealth: 'Crop Health Rate',
    statsLocation: 'Microclimate',
    myFarmTitle: 'MY FARM & REGISTERED CROPS',
    myFarmSubtitle: 'Select a crop to view field health status or add a new field.',
    cropTomato: 'Tomato Field (0.8 Acre)',
    cropPotato: 'Potato Field (1.2 Acre)',
    cropRice: 'Paddy / Rice (2.5 Acre)',
    cropWheat: 'Wheat Field (1.0 Acre)',
    cropHealthy: 'Healthy',
    cropAttention: 'Needs Attention',
    addField: '+ Add New Field',
    supportTitle: 'EXPERT HELP & HOTLINE',
    supportSubtitle: 'Connect directly with certified local agronomists and regional officers.',
    callAgronomist: 'Call Agronomist Helpline',
    agronomistNumber: '16123 (Toll Free)',
    emergencyAlerts: 'Disaster & Pest Weather Warnings',
    emergencyAlertsSub: 'Receive immediate SMS alerts for high humidity / blight risks',
    offlineSync: 'Offline Data Auto-Sync',
    offlineSyncSub: 'Diagnoses saved locally will automatically sync when connected',
    versionLabel: 'VERSION',
    buildLabel: 'BUILD',
    languageTitle: 'LANGUAGE',
    languageHint: 'UI text and voice responses',
    languageEnglish: 'EN English',
    languageBengali: 'বাংলা বাংলা',
    themeTitle: 'APPEARANCE',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    aboutTitle: 'ABOUT AGRIVISION',
    aboutBody: 'AgriVision is an evidence-based decision-support tool for working farmers. Diagnoses are produced from your photo, local weather, and an agricultural knowledge base.',
    privacyTitle: 'PRIVACY & DATA SAFETY',
    privacyBody: 'Images and voice input are processed on-device or encrypted in transit. No data is sold to third parties.',
  },

  // Common
  common: {
    cancel: 'CANCEL',
    back: 'BACK',
    save: 'SAVE',
    loading: 'Loading…',
    error: 'Something went wrong.',
  },
} as const;

export type Translations = typeof en;
export type StringKey = keyof Translations;

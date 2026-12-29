import type { LanguageCode, Offer, Place, TravelEdge, TravelRoute, Zone } from './types';

export const PLACES_DB: Place[] = [
  {
    id: 'peshawar-museum',
    name: 'Peshawar Museum',
    zone: 'Saddar',
    category: 'museum',
    openTime: '09:00',
    closeTime: '17:00',
    entryFeePerPerson: 100,
    foodCostPerPerson: 0,
    walking: 'low',
    friendlyFor: ['child', 'grandparent'],
    setting: 'indoor',
    recommendedDurationMin: 75,
    shortNote: 'Gandhara art halls with wide flat marble galleries and benches.',
    hasPhoto: true,
  },
  {
    id: 'qissa-khwani',
    name: 'Qissa Khwani Bazaar',
    zone: 'Old City',
    category: 'bazaar',
    openTime: '10:00',
    closeTime: '22:00',
    entryFeePerPerson: 0,
    foodCostPerPerson: 0,
    walking: 'medium',
    friendlyFor: ['child'],
    setting: 'outdoor',
    recommendedDurationMin: 60,
    shortNote: 'Historic storytellers bazaar with bustling craft lanes and brassware.',
    hasPhoto: false,
  },
  {
    id: 'namak-mandi',
    name: 'Namak Mandi Food Street',
    zone: 'Old City',
    category: 'food',
    openTime: '11:00',
    closeTime: '23:00',
    entryFeePerPerson: 0,
    foodCostPerPerson: 700,
    walking: 'low',
    friendlyFor: ['child', 'grandparent'],
    setting: 'indoor',
    recommendedDurationMin: 90,
    shortNote: 'Classic Peshawari karahi and tikkas served in indoor family halls.',
    hasPhoto: true,
  },
  {
    id: 'sethi-house',
    name: 'Sethi House Museum',
    zone: 'Old City',
    category: 'heritage',
    openTime: '09:00',
    closeTime: '16:00',
    entryFeePerPerson: 50,
    foodCostPerPerson: 0,
    walking: 'medium',
    friendlyFor: [],
    setting: 'indoor',
    recommendedDurationMin: 60,
    shortNote: 'Restored carved-wood courtyard mansion with narrow stairs between rooms.',
    hasPhoto: false,
  },
  {
    id: 'wazir-bagh',
    name: 'Wazir Bagh Park',
    zone: 'City',
    category: 'park',
    openTime: '06:00',
    closeTime: '20:00',
    entryFeePerPerson: 0,
    foodCostPerPerson: 0,
    walking: 'high',
    friendlyFor: [],
    setting: 'outdoor',
    recommendedDurationMin: 60,
    shortNote: 'Expansive Mughal-era gardens requiring extended walking across lawns.',
    hasPhoto: false,
  },
  {
    id: 'shahi-bagh',
    name: 'Shahi Bagh',
    zone: 'City',
    category: 'park',
    openTime: '06:00',
    closeTime: '19:00',
    entryFeePerPerson: 0,
    foodCostPerPerson: 0,
    walking: 'medium',
    friendlyFor: ['grandparent'],
    setting: 'outdoor',
    recommendedDurationMin: 55,
    shortNote: 'Shaded city garden with tree-lined paths and resting pavilions.',
    hasPhoto: false,
  },
  {
    id: 'gor-gathri',
    name: 'Gor Gathri',
    zone: 'Old City',
    category: 'heritage',
    openTime: '09:00',
    closeTime: '17:00',
    entryFeePerPerson: 50,
    foodCostPerPerson: 0,
    walking: 'medium',
    friendlyFor: [],
    setting: 'outdoor',
    recommendedDurationMin: 55,
    shortNote: 'Historic caravanserai complex with open courtyard and heritage gate.',
    hasPhoto: false,
  },
  {
    id: 'chai-spot-saddar',
    name: 'Chai Spot Saddar',
    zone: 'Saddar',
    category: 'tea',
    openTime: '08:00',
    closeTime: '23:00',
    entryFeePerPerson: 0,
    foodCostPerPerson: 250,
    walking: 'low',
    friendlyFor: ['grandparent'],
    setting: 'indoor',
    recommendedDurationMin: 60,
    shortNote: 'Calm indoor seating for Peshawari qahwa, doodh patti, and light snacks.',
    hasPhoto: true,
  },
  {
    id: 'islamia-college',
    name: 'Islamia College Viewpoint',
    zone: 'University Road',
    category: 'viewpoint',
    openTime: '09:00',
    closeTime: '17:00',
    entryFeePerPerson: 0,
    foodCostPerPerson: 0,
    walking: 'low',
    friendlyFor: ['grandparent'],
    setting: 'outdoor',
    recommendedDurationMin: 50,
    shortNote: 'Iconic white domes and flat garden promenade near the main gate.',
    hasPhoto: true,
  },
  {
    id: 'family-restaurant-uni',
    name: 'Family Restaurant University Road',
    zone: 'University Road',
    category: 'food',
    openTime: '11:00',
    closeTime: '23:00',
    entryFeePerPerson: 0,
    foodCostPerPerson: 900,
    walking: 'low',
    friendlyFor: ['grandparent'],
    setting: 'indoor',
    recommendedDurationMin: 85,
    shortNote: 'Air-conditioned family hall with step-free entry and varied dining menu.',
    hasPhoto: false,
  },
];

export const OFFERS_DB: Offer[] = [
  {
    id: 'offer-namak-mandi',
    placeId: 'namak-mandi',
    placeName: 'Namak Mandi Food Street',
    discountPercent: 20,
    validDays: 'weekend',
    validDaysLabel: 'Sat/Sun',
    minSpend: 2000,
    expiryDate: '2027-01-31',
    exclusions: 'Drinks excluded',
    summary: '20% off Sat/Sun, min spend Rs 2,000, expires 2027-01-31 (drinks excluded)',
  },
  {
    id: 'offer-family-restaurant',
    placeId: 'family-restaurant-uni',
    placeName: 'Family Restaurant University Road',
    discountPercent: 15,
    validDays: 'daily',
    validDaysLabel: 'Daily',
    minSpend: 3000,
    expiryDate: '2027-01-31',
    exclusions: 'Desserts excluded',
    summary: '15% off daily, min spend Rs 3,000, expires 2027-01-31 (desserts excluded)',
  },
  {
    id: 'offer-chai-spot',
    placeId: 'chai-spot-saddar',
    placeName: 'Chai Spot Saddar',
    discountPercent: 10,
    validDays: 'weekend',
    validDaysLabel: 'Sat/Sun',
    minSpend: 500,
    expiryDate: '2027-01-31',
    exclusions: null,
    summary: '10% off Sat/Sun, min spend Rs 500, expires 2027-01-31',
  },
];

export const TRAVEL_EDGES: TravelEdge[] = [
  { from: 'Saddar', to: 'Old City', minutes: 20 },
  { from: 'Old City', to: 'City', minutes: 15 },
  { from: 'Saddar', to: 'University Road', minutes: 25 },
  { from: 'Old City', to: 'University Road', minutes: 30 },
  { from: 'City', to: 'University Road', minutes: 20 },
];

export function getUpcomingSaturday(baseDateStr = '2026-12-28'): string {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const day = dt.getDay(); // 0=Sun..6=Sat
  const daysUntilSat = day === 6 ? 7 : (6 - day + 7) % 7;
  dt.setDate(dt.getDate() + daysUntilSat);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export const UPCOMING_SATURDAY = getUpcomingSaturday('2026-12-28'); // 2027-01-02

export const TRIP_DATE_OPTIONS = [
  { value: '2027-01-02', label: 'Sat, Jan 2, 2027 (Upcoming Saturday)', shortLabel: 'Sat 2 Jan', note: 'Upcoming Sat · All 3 offers live' },
  { value: '2027-01-03', label: 'Sun, Jan 3, 2027', shortLabel: 'Sun 3 Jan', note: 'Weekend · All 3 offers live' },
  { value: '2026-12-28', label: 'Mon, Dec 28, 2026 (Today)', shortLabel: 'Mon 28 Dec', note: 'Weekday · Daily offer only' },
  { value: '2026-12-29', label: 'Tue, Dec 29, 2026', shortLabel: 'Tue 29 Dec', note: 'Weekday · Daily offer only' },
  { value: '2026-12-30', label: 'Wed, Dec 30, 2026', shortLabel: 'Wed 30 Dec', note: 'Weekday · Daily offer only' },
  { value: '2027-02-01', label: 'Mon, Feb 1, 2027', shortLabel: 'Mon 1 Feb', note: 'All offers expired' },
];

export const TEST_SCENARIO_INPUT = {
  familySize: 5,
  budgetPkr: 8000,
  childrenCount: 2,
  grandparentMobility: 'low' as const,
  foodPreference: 'traditional' as const,
  startTime: '10:00',
  tripDate: UPCOMING_SATURDAY, // Upcoming Saturday (2027-01-02), never a past date
  language: 'English' as LanguageCode,
};

export const GREETINGS: Record<LanguageCode, { greeting: string; subtitle: string; isRtl: boolean; approveCta: string; promptLabel: string }> = {
  English: {
    greeting: 'Assalam-o-Alaikum! Welcome to Peshawar — let us plan a calm, joyful day for your family.',
    subtitle: 'Verified hours, travel times, accessibility checks, and live offer rules before you approve.',
    isRtl: false,
    approveCta: 'Approve & Finalise Plan',
    promptLabel: 'Please review both timed plans below and approve one before I lock your schedule.',
  },
  Urdu: {
    greeting: 'پشاور میں خوش آمدید — آئیے آپ کے خاندان کے لیے ایک پرسکون اور خوشگوار دن کا منصوبہ بنائیں۔',
    subtitle: 'منظوری سے پہلے اوقات، سفر کا وقت، چلنے کی سہولت اور پیشکشوں کی تصدیق کی گئی ہے۔',
    isRtl: true,
    approveCta: 'منصوبہ منظور کریں',
    promptLabel: 'براہ کرم نیچے دیے گئے دونوں منصوبوں کا جائزہ لیں اور حتمی شکل دینے سے پہلے ایک کی منظوری دیں۔',
  },
  Pashto: {
    greeting: 'پېښور ته ښه راغلاست — راځئ ستاسو د کورنۍ لپاره یوه ارامه او خوندوره ورځ پلان کړو.',
    subtitle: 'د تایید مخکې د ځایونو وختونه، سفر، د مشرانو اسانتیا او تخفیفونه چک شوي دي.',
    isRtl: true,
    approveCta: 'پلان تایید کړئ',
    promptLabel: 'مهرباني وکړئ لاندې دواړه پلانونه وګورئ او د نهایی کولو دمخه یو تایید کړئ.',
  },
  'Roman Urdu': {
    greeting: 'Peshawar mein khush amdeed — aayein aap ke family ke liye aik pur-sukoon aur yaadgar din plan karein.',
    subtitle: 'Approval se pehle timing, travel time, walking ease aur offers ki poori tasdeeq ki gayi hai.',
    isRtl: false,
    approveCta: 'Plan Approve Karein',
    promptLabel: 'Meherbani kar ke neeche dono timed plans dekh lein aur finalise karne se pehle ek approve karein.',
  },
};

export function getTravelRoute(from: Zone, to: Zone): TravelRoute {
  if (from === to) {
    return { from, to, minutes: 5, path: [from], isDirect: true };
  }

  const zones: Zone[] = ['Saddar', 'Old City', 'City', 'University Road'];
  const adjacency = new Map<Zone, Array<{ node: Zone; weight: number }>>();
  for (const z of zones) adjacency.set(z, []);
  for (const edge of TRAVEL_EDGES) {
    adjacency.get(edge.from)?.push({ node: edge.to, weight: edge.minutes });
    adjacency.get(edge.to)?.push({ node: edge.from, weight: edge.minutes });
  }

  // Dijkstra shortest path for missing direct pairs like Saddar <-> City
  const dist = new Map<Zone, number>();
  const prev = new Map<Zone, Zone | null>();
  const unvisited = new Set<Zone>(zones);

  for (const z of zones) {
    dist.set(z, z === from ? 0 : Infinity);
    prev.set(z, null);
  }

  while (unvisited.size > 0) {
    let current: Zone | null = null;
    let best = Infinity;
    for (const z of unvisited) {
      const d = dist.get(z) ?? Infinity;
      if (d < best) {
        best = d;
        current = z;
      }
    }
    if (!current || current === to) break;
    unvisited.delete(current);

    for (const edge of adjacency.get(current) ?? []) {
      const alt = best + edge.weight;
      if (alt < (dist.get(edge.node) ?? Infinity)) {
        dist.set(edge.node, alt);
        prev.set(edge.node, current);
      }
    }
  }

  const path: Zone[] = [];
  let cursor: Zone | null = to;
  while (cursor) {
    path.unshift(cursor);
    cursor = prev.get(cursor) ?? null;
  }

  return {
    from,
    to,
    minutes: dist.get(to) ?? 25,
    path,
    isDirect: path.length === 2,
  };
}

export function formatPkr(amount: number): string {
  return `Rs ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function getDayInfo(dateStr: string): { dayName: string; isWeekend: boolean; formatted: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayIdx = dt.getDay();
  const isWeekend = dayIdx === 0 || dayIdx === 6;
  const formatted = dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return { dayName: dayNames[dayIdx], isWeekend, formatted };
}

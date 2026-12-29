import {
  GREETINGS,
  OFFERS_DB,
  PLACES_DB,
  formatPkr,
  getDayInfo,
  getTravelRoute,
} from './data';
import type {
  AgentNarrative,
  AgentTraceStep,
  BudgetTopUpSuggestion,
  Offer,
  OfferEvaluation,
  Place,
  PlanSummary,
  PlannerInput,
  PlanningResponse,
  RejectionItem,
  ReplanChangeEntry,
  ReplanResult,
  StopItem,
} from './types';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function toTimeString(totalMinutes: number): string {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function evaluateOfferForPlace(
  offer: Offer,
  place: Place,
  input: PlannerInput,
): OfferEvaluation {
  const { dayName, isWeekend } = getDayInfo(input.tripDate);
  const rawSpend = place.foodCostPerPerson * input.familySize;

  if (input.tripDate > offer.expiryDate) {
    return {
      offerId: offer.id,
      placeId: place.id,
      placeName: place.name,
      applicable: false,
      discountPercent: offer.discountPercent,
      discountAmount: 0,
      rawSpend,
      minSpend: offer.minSpend,
      expiryDate: offer.expiryDate,
      exclusions: offer.exclusions,
      statusLabel: 'Expired',
      reason: `Expired on ${offer.expiryDate} (trip date is ${input.tripDate}).`,
    };
  }

  if (offer.validDays === 'weekend' && !isWeekend) {
    return {
      offerId: offer.id,
      placeId: place.id,
      placeName: place.name,
      applicable: false,
      discountPercent: offer.discountPercent,
      discountAmount: 0,
      rawSpend,
      minSpend: offer.minSpend,
      expiryDate: offer.expiryDate,
      exclusions: offer.exclusions,
      statusLabel: 'Weekend only',
      reason: `Valid Sat/Sun only — not applicable on ${dayName}.`,
    };
  }

  if (rawSpend < offer.minSpend) {
    return {
      offerId: offer.id,
      placeId: place.id,
      placeName: place.name,
      applicable: false,
      discountPercent: offer.discountPercent,
      discountAmount: 0,
      rawSpend,
      minSpend: offer.minSpend,
      expiryDate: offer.expiryDate,
      exclusions: offer.exclusions,
      statusLabel: 'Below min spend',
      reason: `Order ${formatPkr(rawSpend)} is below minimum spend of ${formatPkr(offer.minSpend)}.`,
    };
  }

  const discountAmount = Math.round((rawSpend * offer.discountPercent) / 100);
  const exclText = offer.exclusions ? ` Note: ${offer.exclusions.toLowerCase()}.` : '';
  return {
    offerId: offer.id,
    placeId: place.id,
    placeName: place.name,
    applicable: true,
    discountPercent: offer.discountPercent,
    discountAmount,
    rawSpend,
    minSpend: offer.minSpend,
    expiryDate: offer.expiryDate,
    exclusions: offer.exclusions,
    statusLabel: `Active · ${offer.discountPercent}% off`,
    reason: `Valid on ${dayName}, meets ${formatPkr(offer.minSpend)} min spend, expires ${offer.expiryDate}.${exclText}`,
  };
}

function isWalkingAllowed(walking: Place['walking'], mobility: PlannerInput['grandparentMobility']): boolean {
  if (mobility === 'low') return walking === 'low';
  if (mobility === 'medium') return walking !== 'high';
  return true;
}

function scheduleStops(
  candidateIds: string[],
  input: PlannerInput,
  placesById: Map<string, Place>,
  offersByPlaceId: Map<string, Offer>,
  overrides?: {
    startAtMin?: number;
    durationById?: Record<string, number>;
    statusById?: Record<string, StopItem['status']>;
    noteById?: Record<string, string>;
    reasonTagById?: Record<string, string>;
  },
): { stops: StopItem[]; skippedIds: Array<{ id: string; reason: string }> } {
  let cursor = overrides?.startAtMin ?? toMinutes(input.startTime);
  let prevPlace: Place | null = null;
  const stops: StopItem[] = [];
  const skippedIds: Array<{ id: string; reason: string }> = [];

  for (const id of candidateIds) {
    const place = placesById.get(id);
    if (!place) continue;

    const travel = prevPlace ? getTravelRoute(prevPlace.zone, place.zone) : null;
    const travelMin = travel ? travel.minutes : 0;
    let arrival = cursor + travelMin;

    const openMin = toMinutes(place.openTime);
    const closeMin = toMinutes(place.closeTime);
    const desiredDur = overrides?.durationById?.[id] ?? place.recommendedDurationMin;

    // Wait briefly if arriving slightly before opening
    if (arrival < openMin) {
      arrival = openMin;
    }

    const departure = arrival + desiredDur;
    if (departure > closeMin) {
      const remainingBeforeClose = closeMin - arrival;
      if (remainingBeforeClose >= 40) {
        const clampedDep = closeMin;
        const clampedDur = clampedDep - arrival;
        const entryCost = place.entryFeePerPerson * input.familySize;
        const foodRawCost = place.foodCostPerPerson * input.familySize;
        const offer = offersByPlaceId.get(place.id);
        const offerCheck = offer ? evaluateOfferForPlace(offer, place, input) : null;
        const discountAmount = offerCheck?.applicable ? offerCheck.discountAmount : 0;
        const netCost = entryCost + foodRawCost - discountAmount;

        stops.push({
          order: stops.length + 1,
          place,
          arrivalTime: toTimeString(arrival),
          departureTime: toTimeString(clampedDep),
          durationMin: clampedDur,
          travelFromPrev: travel,
          entryCost,
          foodRawCost,
          discountAmount,
          netCost,
          offerCheck,
          hoursValid: true,
          status: overrides?.statusById?.[id] ?? 'planned',
          reasonTag: overrides?.reasonTagById?.[id] ?? `${place.setting === 'indoor' ? 'Indoor' : 'Outdoor'} · ${place.walking} walking`,
          agentNote:
            overrides?.noteById?.[id] ??
            `Adjusted stay to ${clampedDur} min so the family exits before ${place.closeTime} closing.`,
        });
        cursor = clampedDep;
        prevPlace = place;
        continue;
      }

      skippedIds.push({
        id: place.id,
        reason: `Would arrive at ${toTimeString(arrival)}, after/too close to ${place.closeTime} closing time.`,
      });
      continue;
    }

    const entryCost = place.entryFeePerPerson * input.familySize;
    const foodRawCost = place.foodCostPerPerson * input.familySize;
    const offer = offersByPlaceId.get(place.id);
    const offerCheck = offer ? evaluateOfferForPlace(offer, place, input) : null;
    const discountAmount = offerCheck?.applicable ? offerCheck.discountAmount : 0;
    const netCost = entryCost + foodRawCost - discountAmount;

    const tagParts: string[] = [
      place.setting === 'indoor' ? 'Indoor' : 'Outdoor',
      `${place.walking} walking`,
    ];
    if (place.friendlyFor.includes('grandparent')) tagParts.push('Grandparent-friendly');
    else if (place.friendlyFor.includes('child')) tagParts.push('Child-friendly');

    stops.push({
      order: stops.length + 1,
      place,
      arrivalTime: toTimeString(arrival),
      departureTime: toTimeString(departure),
      durationMin: desiredDur,
      travelFromPrev: travel,
      entryCost,
      foodRawCost,
      discountAmount,
      netCost,
      offerCheck,
      hoursValid: true,
      status: overrides?.statusById?.[id] ?? 'planned',
      reasonTag: overrides?.reasonTagById?.[id] ?? tagParts.join(' · '),
      agentNote:
        overrides?.noteById?.[id] ??
        (offerCheck?.applicable
          ? `Applies ${offerCheck.discountPercent}% offer (saves ${formatPkr(discountAmount)}).${offerCheck.exclusions ? ` ${offerCheck.exclusions}.` : ''}`
          : offerCheck
            ? `${offerCheck.statusLabel}: ${offerCheck.reason}`
            : place.shortNote),
    });

    cursor = departure;
    prevPlace = place;
  }

  return { stops, skippedIds };
}

function summarizePlan(
  id: 'plan-a' | 'plan-b',
  label: string,
  subtitle: string,
  stops: StopItem[],
  budgetPkr: number,
  tradeoffs: string[],
  recommended: boolean,
  whyRecommended?: string,
): PlanSummary {
  const totalEntryCost = stops.reduce((s, x) => s + x.entryCost, 0);
  const totalFoodRawCost = stops.reduce((s, x) => s + x.foodRawCost, 0);
  const totalRawCost = totalEntryCost + totalFoodRawCost;
  const totalSavings = stops.reduce((s, x) => s + x.discountAmount, 0);
  const finalCost = totalRawCost - totalSavings;
  const budgetRemaining = budgetPkr - finalCost;
  const totalTravelMinutes = stops.reduce((s, x) => s + (x.travelFromPrev?.minutes ?? 0), 0);
  const transportEstimateLow = totalTravelMinutes > 0 ? Math.max(150, Math.round((totalTravelMinutes * 12) / 50) * 50) : 0;
  const transportEstimateHigh = totalTravelMinutes > 0 ? Math.max(300, Math.round((totalTravelMinutes * 20) / 50) * 50) : 0;
  const indoorCount = stops.filter((x) => x.place.setting === 'indoor').length;
  const outdoorCount = stops.filter((x) => x.place.setting === 'outdoor').length;
  const lowWalkingCount = stops.filter((x) => x.place.walking === 'low').length;
  const appliedOffers = stops
    .map((x) => x.offerCheck)
    .filter((o): o is OfferEvaluation => o !== null && o.applicable);
  const skippedOffers = stops
    .map((x) => x.offerCheck)
    .filter((o): o is OfferEvaluation => o !== null && !o.applicable);

  return {
    id,
    label,
    subtitle,
    recommended,
    stops,
    totalEntryCost,
    totalFoodRawCost,
    totalRawCost,
    totalSavings,
    finalCost,
    budgetRemaining,
    withinBudget: budgetRemaining >= 0,
    totalTravelMinutes,
    transportEstimateLow,
    transportEstimateHigh,
    indoorCount,
    outdoorCount,
    lowWalkingCount,
    appliedOffers,
    skippedOffers,
    tradeoffs,
    whyRecommended,
  };
}

export function buildLocalNarrative(
  input: PlannerInput,
  recommended: PlanSummary | null,
  alt: PlanSummary | null,
): AgentNarrative {
  const g = GREETINGS[input.language];
  const famText = `${input.familySize} family members${input.childrenCount > 0 ? ` (${input.childrenCount} children)` : ''}`;

  if (!recommended) {
    if (input.language === 'Urdu') {
      return {
        greeting: g.greeting,
        summary: `${famText} اور ${formatPkr(input.budgetPkr)} بجٹ کے ساتھ فی الحال کوئی مکمل منصوبہ بجٹ میں نہیں آتا۔`,
        recommendationNote: `مفت اور کم خرچ مقامات چیک کرنے کے بعد بھی بجٹ کم ہے۔ براہ کرم بجٹ بڑھائیں یا افراد کی تعداد کم کریں۔`,
        approvalPrompt: 'بجٹ پورا نہ ہونے کی وجہ سے منظوری فی الحال بند ہے۔',
        isRtl: true,
        source: 'verified-local',
      };
    }
    if (input.language === 'Pashto') {
      return {
        greeting: g.greeting,
        summary: `د ${famText} او ${formatPkr(input.budgetPkr)} بودیجې سره هېڅ بشپړ پلان نه ځایېږي.`,
        recommendationNote: `د ارزانه او وړیا ځایونو له چک وروسته هم بودیجه کمه ده. مهرباني وکړئ بودیجه زیاته کړئ.`,
        approvalPrompt: 'له بودیجې زیات پلان تاییدېدای نشي.',
        isRtl: true,
        source: 'verified-local',
      };
    }
    if (input.language === 'Roman Urdu') {
      return {
        greeting: g.greeting,
        summary: `${famText} aur ${formatPkr(input.budgetPkr)} budget ke saath koi complete plan budget mein fit nahi hota.`,
        recommendationNote: `Free aur sasti jaghein check karne ke baad bhi budget kam hai. Meherbani kar ke budget barhayein.`,
        approvalPrompt: 'Budget kam hone ki wajah se approval disable hai.',
        isRtl: false,
        source: 'verified-local',
      };
    }
    return {
      greeting: g.greeting,
      summary: `For ${famText} on a ${formatPkr(input.budgetPkr)} budget, no complete family plan fits after checking free and low-cost venues.`,
      recommendationNote: `I will not recommend an over-budget plan. Raise your budget or reduce party size before approving.`,
      approvalPrompt: 'Approval is disabled until at least one plan fits within budget.',
      isRtl: false,
      source: 'verified-local',
    };
  }

  const altText = alt ? alt.label : '';
  const altCost = alt ? formatPkr(alt.finalCost) : '';

  if (input.language === 'Urdu') {
    return {
      greeting: g.greeting,
      summary: `${famText} اور ${formatPkr(input.budgetPkr)} بجٹ کے لیے میں نے دونوں ڈیٹا ذرائع (مقامات اور پیشکشیں) چیک کر کے دو مکمل منصوبے تیار کیے ہیں۔`,
      recommendationNote: `میں "${recommended.label}" کی سفارش کرتا ہوں کیونکہ اس کا کل خرچ ${formatPkr(recommended.finalCost)} ہے (${formatPkr(recommended.totalSavings)} بچت کے بعد) اور ${formatPkr(recommended.budgetRemaining)} بجٹ میں باقی رہتے ہیں${alt ? ` — جبکہ "${altText}" کا خرچ ${altCost} ہے` : ''}۔`,
      approvalPrompt: g.promptLabel,
      isRtl: true,
      source: 'verified-local',
    };
  }

  if (input.language === 'Pashto') {
    return {
      greeting: g.greeting,
      summary: `د ${famText} او ${formatPkr(input.budgetPkr)} بودیجې لپاره ما د ځایونو او تخفیفونو دواړه سرچینې وکتلې او دوه بشپړ پلانونه مې جوړ کړل.`,
      recommendationNote: `زه "${recommended.label}" وړاندیز کوم ځکه چې ټول لګښت یې ${formatPkr(recommended.finalCost)} دی (د ${formatPkr(recommended.totalSavings)} سپما سره) او ${formatPkr(recommended.budgetRemaining)} پاتې کېږي${alt ? ` — "${altText}" ${altCost} لګښت لري` : ''}.`,
      approvalPrompt: g.promptLabel,
      isRtl: true,
      source: 'verified-local',
    };
  }

  if (input.language === 'Roman Urdu') {
    return {
      greeting: g.greeting,
      summary: `${famText} aur ${formatPkr(input.budgetPkr)} budget ke liye maine Places aur Offers dono sources check kar ke do complete timed plans banaye hain.`,
      recommendationNote: `Meri recommendation "${recommended.label}" hai kyunke iska final kharch ${formatPkr(recommended.finalCost)} hai (${formatPkr(recommended.totalSavings)} savings ke baad) aur ${formatPkr(recommended.budgetRemaining)} budget bach jata hai${alt ? ` — jabke "${altText}" ${altCost} ka hai` : ''}.`,
      approvalPrompt: g.promptLabel,
      isRtl: false,
      source: 'verified-local',
    };
  }

  return {
    greeting: g.greeting,
    summary: `For ${famText} on a ${formatPkr(input.budgetPkr)} budget, I queried both the Places Catalog and Offers Ledger, checked opening hours, travel times, and walking ease, and built two timed plans.`,
    recommendationNote: `I recommend ${recommended.label} at ${formatPkr(recommended.finalCost)}${recommended.totalSavings > 0 ? ` (after ${formatPkr(recommended.totalSavings)} in verified offers)` : ''}, leaving ${formatPkr(recommended.budgetRemaining)} unspent${alt ? ` — compared to ${altText} at ${altCost}` : ''}.`,
    approvalPrompt: g.promptLabel,
    isRtl: false,
    source: 'verified-local',
  };
}

export function runPlanningAgent(input: PlannerInput): PlanningResponse {
  const placesById = new Map(PLACES_DB.map((p) => [p.id, p]));
  const offersByPlaceId = new Map(OFFERS_DB.map((o) => [o.placeId, o]));
  const dayInfo = getDayInfo(input.tripDate);

  // Step 1: Parse constraints
  const mobilityText =
    input.grandparentMobility === 'low'
      ? 'low walking only (step-free/minimal distance)'
      : input.grandparentMobility === 'medium'
        ? 'low or medium walking allowed'
        : 'all walking levels allowed';

  // Step 2: Query Places Catalog (Source 1)
  const indoorTotal = PLACES_DB.filter((p) => p.setting === 'indoor').length;
  const outdoorTotal = PLACES_DB.filter((p) => p.setting === 'outdoor').length;

  // Step 3: Query Offers Ledger (Source 2)
  const offerLedgerChecks = OFFERS_DB.map((offer) => {
    const place = placesById.get(offer.placeId)!;
    return evaluateOfferForPlace(offer, place, input);
  });
  const activeOfferCount = offerLedgerChecks.filter((o) => o.applicable).length;

  // Step 4 & 5: Filter candidates and collect honest rejection reasons
  const rejections: RejectionItem[] = [];
  const startMin = toMinutes(input.startTime);

  for (const place of PLACES_DB) {
    if (!isWalkingAllowed(place.walking, input.grandparentMobility)) {
      rejections.push({
        placeId: place.id,
        placeName: place.name,
        zone: place.zone,
        setting: place.setting,
        walking: place.walking,
        category: 'constraint',
        reason: `${place.walking.charAt(0).toUpperCase() + place.walking.slice(1)} walking conflicts with grandparent mobility setting (${input.grandparentMobility}).`,
        stage: 'initial',
      });
      continue;
    }

    const closeMin = toMinutes(place.closeTime);
    if (startMin + 45 > closeMin) {
      rejections.push({
        placeId: place.id,
        placeName: place.name,
        zone: place.zone,
        setting: place.setting,
        walking: place.walking,
        category: 'hours',
        reason: `Closes at ${place.closeTime} — insufficient time after ${input.startTime} start.`,
        stage: 'initial',
      });
    }
  }

  // Pick curated 4-stop candidate sequences tailored to mobility, start time & food preference
  let routeAIds: string[];
  let routeBIds: string[];
  let routeALabel: string;
  let routeASubtitle: string;
  let routeBLabel: string;
  let routeBSubtitle: string;

  const lateStart = startMin >= toMinutes('16:00');

  if (lateStart) {
    if (input.grandparentMobility === 'low') {
      routeAIds = ['namak-mandi', 'chai-spot-saddar'];
      routeALabel = 'Plan A · Evening Namak Mandi & Chai';
      routeASubtitle = 'Traditional karahi dinner + warm chai (2 indoor low-walking stops)';
      routeBIds = ['family-restaurant-uni', 'chai-spot-saddar'];
      routeBLabel = 'Plan B · University Road Evening Dining';
      routeBSubtitle = 'Family restaurant hall + chai (2 indoor low-walking stops)';
    } else {
      routeAIds = ['qissa-khwani', 'namak-mandi', 'chai-spot-saddar'];
      routeALabel = 'Plan A · Old City Bazaar & Karahi';
      routeASubtitle = 'Evening bazaar stroll, Namak Mandi dinner & warm chai';
      routeBIds = ['shahi-bagh', 'family-restaurant-uni', 'chai-spot-saddar'];
      routeBLabel = 'Plan B · University Road Supper & Garden';
      routeBSubtitle = 'Garden pause (if open), family restaurant dining & chai';
    }
  } else if (input.grandparentMobility === 'low') {
    if (input.foodPreference === 'family_dining') {
      routeAIds = ['peshawar-museum', 'islamia-college', 'family-restaurant-uni', 'chai-spot-saddar'];
      routeALabel = 'Plan A · University Road Comfort';
      routeASubtitle = 'All low-walking · Museum, viewpoint, family dining & chai';
      routeBIds = ['peshawar-museum', 'namak-mandi', 'chai-spot-saddar', 'islamia-college'];
      routeBLabel = 'Plan B · Heritage & Namak Mandi';
      routeBSubtitle = 'All low-walking · Child+grandparent friendly core stops';
    } else {
      routeAIds = ['peshawar-museum', 'namak-mandi', 'chai-spot-saddar', 'islamia-college'];
      routeALabel = 'Plan A · Saddar & Old City Heritage';
      routeASubtitle = 'All low-walking · 3 indoor stops + gentle viewpoint';
      routeBIds = ['peshawar-museum', 'islamia-college', 'family-restaurant-uni', 'chai-spot-saddar'];
      routeBLabel = 'Plan B · University Road Comfort';
      routeBSubtitle = 'All low-walking · Quiet campus corridor & family dining';
    }
  } else if (input.grandparentMobility === 'medium') {
    routeAIds = ['peshawar-museum', 'sethi-house', 'namak-mandi', 'qissa-khwani'];
    routeALabel = 'Plan A · Old City Living Heritage';
    routeASubtitle = 'Museum, carved Sethi House, Namak Mandi & historic bazaar';
    routeBIds = ['peshawar-museum', 'shahi-bagh', 'family-restaurant-uni', 'chai-spot-saddar'];
    routeBLabel = 'Plan B · Gardens & Family Dining';
    routeBSubtitle = 'Shaded Shahi Bagh, museum & relaxed restaurant route';
  } else {
    routeAIds = ['peshawar-museum', 'qissa-khwani', 'namak-mandi', 'wazir-bagh'];
    routeALabel = 'Plan A · Full Peshawar Explorer';
    routeASubtitle = 'Museum, bazaar walk, Namak Mandi feast & Wazir Bagh';
    routeBIds = ['gor-gathri', 'sethi-house', 'family-restaurant-uni', 'islamia-college'];
    routeBLabel = 'Plan B · Architecture & Dining';
    routeBSubtitle = 'Caravanserai heritage, mansion courtyard & University Road';
  }

  const schedA = scheduleStops(routeAIds, input, placesById, offersByPlaceId);
  const schedB = scheduleStops(routeBIds, input, placesById, offersByPlaceId);

  // Deduplicate any time-skipped stops into rejections if not already listed
  for (const skip of [...schedA.skippedIds, ...schedB.skippedIds]) {
    if (!rejections.some((r) => r.placeId === skip.id && r.category === 'hours')) {
      const p = placesById.get(skip.id)!;
      rejections.push({
        placeId: p.id,
        placeName: p.name,
        zone: p.zone,
        setting: p.setting,
        walking: p.walking,
        category: 'hours',
        reason: skip.reason,
        stage: 'initial',
      });
    }
  }

  let rawPlanA = summarizePlan('plan-a', routeALabel, routeASubtitle, schedA.stops, input.budgetPkr, [], false);
  let rawPlanB = summarizePlan('plan-b', routeBLabel, routeBSubtitle, schedB.stops, input.budgetPkr, [], false);

  // Automatic low-budget rebuild: when initial plans exceed budget, synthesize cheaper options
  // using free/low-cost venues and cheaper food (Chai Spot over heavy dining) while keeping constraints!
  const buildBudgetSaverIds = (excludeIds: Set<string>, preferCheaperOnly: boolean): string[] => {
    const allowed = PLACES_DB.filter((p) => {
      if (!isWalkingAllowed(p.walking, input.grandparentMobility)) return false;
      if (startMin + 40 > toMinutes(p.closeTime)) return false;
      if (excludeIds.has(p.id)) return false;
      return true;
    });

    const netCostFor = (p: Place): number => {
      const raw = (p.entryFeePerPerson + p.foodCostPerPerson) * input.familySize;
      const offer = offersByPlaceId.get(p.id);
      const disc = offer ? evaluateOfferForPlace(offer, p, input).discountAmount : 0;
      return raw - disc;
    };

    const sorted = [...allowed].sort((a, b) => {
      const diff = netCostFor(a) - netCostFor(b);
      if (diff !== 0) return diff;
      if (a.setting !== b.setting) return a.setting === 'indoor' ? -1 : 1;
      return a.recommendedDurationMin - b.recommendedDurationMin;
    });

    const picked: string[] = [];
    let running = 0;
    for (const p of sorted) {
      const cost = netCostFor(p);
      if (preferCheaperOnly && p.foodCostPerPerson >= 700 && picked.length >= 2) continue;
      if (running + cost <= input.budgetPkr) {
        picked.push(p.id);
        running += cost;
      }
      if (picked.length >= 4) break;
    }
    return picked;
  };

  let budgetRebuiltNote = false;
  if (!rawPlanA.withinBudget || !rawPlanB.withinBudget) {
    const cheapestIds = buildBudgetSaverIds(new Set(), true);
    if (cheapestIds.length >= 1) {
      const saverSched = scheduleStops(cheapestIds, input, placesById, offersByPlaceId);
      const saverPlan = summarizePlan(
        'plan-a',
        'Plan A · Budget-Saver Route',
        `Rebuilt with free & low-cost venues (${cheapestIds.length} stop${cheapestIds.length === 1 ? '' : 's'}) to fit ${formatPkr(input.budgetPkr)}`,
        saverSched.stops,
        input.budgetPkr,
        [],
        false,
      );

      // Record expensive venues dropped for budget clarity
      for (const p of PLACES_DB) {
        const raw = (p.entryFeePerPerson + p.foodCostPerPerson) * input.familySize;
        const offer = offersByPlaceId.get(p.id);
        const disc = offer ? evaluateOfferForPlace(offer, p, input).discountAmount : 0;
        const net = raw - disc;
        if (
          isWalkingAllowed(p.walking, input.grandparentMobility) &&
          net > input.budgetPkr &&
          !rejections.some((r) => r.placeId === p.id && r.category === 'budget')
        ) {
          rejections.push({
            placeId: p.id,
            placeName: p.name,
            zone: p.zone,
            setting: p.setting,
            walking: p.walking,
            category: 'budget',
            reason: `Costs ${formatPkr(net)} for ${input.familySize} guests, exceeding total budget of ${formatPkr(input.budgetPkr)}.`,
            stage: 'initial',
          });
        }
      }

      if (saverPlan.withinBudget && saverPlan.stops.length > 0 && !rawPlanA.withinBudget) {
        rawPlanA = { ...saverPlan, budgetAdjusted: true };
        budgetRebuiltNote = true;
      } else if (saverPlan.withinBudget && saverPlan.stops.length > 0 && !rawPlanB.withinBudget) {
        rawPlanB = {
          ...saverPlan,
          id: 'plan-b',
          label: 'Plan B · Budget-Saver Route',
          budgetAdjusted: true,
        };
        budgetRebuiltNote = true;
      }
    }
  }

  // Strictly forbid recommending any over-budget plan!
  const scorePlan = (p: PlanSummary): number => {
    let score = 0;
    score += p.stops.length * 15;
    score += p.lowWalkingCount * 8;
    score += p.indoorCount * 6;
    score += p.stops.filter(
      (s) =>
        (input.childrenCount > 0 && s.place.friendlyFor.includes('child')) ||
        s.place.friendlyFor.includes('grandparent'),
    ).length * 7;
    if (p.totalSavings > 0) score += 12;
    if (
      input.foodPreference === 'family_dining' &&
      p.stops.some((s) => s.place.id === 'family-restaurant-uni')
    ) {
      score += 18;
    }
    if (
      input.foodPreference === 'traditional' &&
      p.stops.some((s) => s.place.id === 'namak-mandi')
    ) {
      score += 18;
    }
    if (
      input.foodPreference === 'chai_light' &&
      p.stops.some((s) => s.place.id === 'chai-spot-saddar')
    ) {
      score += 10;
    }
    score -= p.finalCost / 1000;
    score -= p.totalTravelMinutes / 20;
    return score;
  };

  const aFeasible = rawPlanA.withinBudget && rawPlanA.stops.length > 0;
  const bFeasible = rawPlanB.withinBudget && rawPlanB.stops.length > 0;
  const noPlanFits = !aFeasible && !bFeasible;

  let recommendedId: 'plan-a' | 'plan-b' | null = null;
  if (aFeasible && bFeasible) {
    recommendedId = scorePlan(rawPlanA) >= scorePlan(rawPlanB) ? 'plan-a' : 'plan-b';
  } else if (aFeasible) {
    recommendedId = 'plan-a';
  } else if (bFeasible) {
    recommendedId = 'plan-b';
  }

  const makeTradeoffs = (self: PlanSummary, other: PlanSummary): string[] => {
    const notes: string[] = [];
    if (!self.withinBudget) {
      notes.push(`Over budget by ${formatPkr(Math.abs(self.budgetRemaining))} — cannot approve.`);
    } else if (self.budgetAdjusted) {
      notes.push(`Rebuilt using free/low-cost stops to stay within ${formatPkr(input.budgetPkr)}.`);
    } else if (other.withinBudget && self.finalCost > other.finalCost) {
      notes.push(`Costs ${formatPkr(self.finalCost - other.finalCost)} more than ${other.label.split(' · ')[0]}.`);
    } else if (other.withinBudget && self.finalCost < other.finalCost) {
      notes.push(`Saves ${formatPkr(other.finalCost - self.finalCost)} compared to ${other.label.split(' · ')[0]}.`);
    }
    if (self.stops.length < 4) {
      notes.push(`Shorter ${self.stops.length}-stop route due to budget/hours/mobility limits.`);
    }
    if (self.totalTravelMinutes > other.totalTravelMinutes && other.stops.length > 0) {
      notes.push(`${self.totalTravelMinutes - other.totalTravelMinutes} min more driving between zones.`);
    }
    if (self.skippedOffers.length > 0) {
      for (const sk of self.skippedOffers) {
        notes.push(`${sk.placeName} offer not applied (${sk.statusLabel.toLowerCase()}).`);
      }
    }
    if (self.stops.some((s) => s.place.setting === 'outdoor')) {
      notes.push(`${self.outdoorCount} outdoor stop${self.outdoorCount > 1 ? 's' : ''} — weather-sensitive.`);
    }
    if (notes.length === 0) notes.push('Balanced pacing with minimal cross-city transfers.');
    return notes;
  };

  const planA: PlanSummary = {
    ...rawPlanA,
    recommended: recommendedId === 'plan-a',
    tradeoffs: makeTradeoffs(rawPlanA, rawPlanB),
    whyRecommended:
      recommendedId === 'plan-a'
        ? `Fits within budget with ${formatPkr(rawPlanA.budgetRemaining)} left, ${rawPlanA.indoorCount} indoor stops, ${rawPlanA.totalTravelMinutes} min total travel${rawPlanA.totalSavings > 0 ? `, and ${formatPkr(rawPlanA.totalSavings)} in verified offer savings` : ''}.`
        : undefined,
  };

  const planB: PlanSummary = {
    ...rawPlanB,
    recommended: recommendedId === 'plan-b',
    tradeoffs: makeTradeoffs(rawPlanB, rawPlanA),
    whyRecommended:
      recommendedId === 'plan-b'
        ? `Fits within budget with ${formatPkr(rawPlanB.budgetRemaining)} left, ${rawPlanB.indoorCount} indoor stops, ${rawPlanB.totalTravelMinutes} min total travel${rawPlanB.totalSavings > 0 ? `, and ${formatPkr(rawPlanB.totalSavings)} in verified offer savings` : ''}.`
        : undefined,
  };

  const recommendedPlan = recommendedId === 'plan-a' ? planA : recommendedId === 'plan-b' ? planB : null;
  const altPlan = recommendedId === 'plan-a' ? planB : recommendedId === 'plan-b' ? planA : null;

  // Build visible 6-step agent execution trace
  const trace: AgentTraceStep[] = [
    {
      id: 'step-parse',
      stepNumber: 1,
      title: 'Parse family constraints',
      sourceName: 'Request Parser',
      status: 'done',
      durationLabel: '18ms',
      summary: `${input.familySize} guests (${input.childrenCount} children), ${formatPkr(input.budgetPkr)} budget, ${mobilityText}, start ${input.startTime} on ${dayInfo.formatted}.`,
      details: [
        `Food preference: ${input.foodPreference.replace('_', ' ')}`,
        `Preferred response language: ${input.language}`,
        `Day classification: ${dayInfo.dayName} (${dayInfo.isWeekend ? 'Weekend — Sat/Sun offers eligible' : 'Weekday — Sat/Sun offers ineligible'})`,
      ],
      samplePayload: { ...input, isWeekend: dayInfo.isWeekend },
    },
    {
      id: 'step-places',
      stepNumber: 2,
      title: 'Query Places Catalog',
      sourceName: 'Places Catalog',
      status: 'done',
      durationLabel: '42ms',
      summary: `Fetched ${PLACES_DB.length} Peshawar venues (${indoorTotal} indoor, ${outdoorTotal} outdoor) across 4 city zones.`,
      details: PLACES_DB.slice(0, 5).map(
        (p) => `${p.name} (${p.zone}) · ${p.openTime}–${p.closeTime} · ${p.setting} · ${p.walking} walking`,
      ),
      samplePayload: {
        source: 'PLACES_DB',
        totalRecords: PLACES_DB.length,
        zones: ['Saddar', 'Old City', 'City', 'University Road'],
      },
    },
    {
      id: 'step-offers',
      stepNumber: 3,
      title: 'Query Offers Ledger',
      sourceName: 'Offers Ledger',
      status: activeOfferCount > 0 ? 'done' : 'warning',
      durationLabel: '35ms',
      summary: `Checked ${OFFERS_DB.length} promotional offers against ${input.tripDate} (${dayInfo.dayName}) and party spend — ${activeOfferCount} active.`,
      details: offerLedgerChecks.map(
        (o) => `${o.placeName}: ${o.statusLabel} — ${o.reason}`,
      ),
      samplePayload: {
        source: 'OFFERS_DB',
        tripDate: input.tripDate,
        activeCount: activeOfferCount,
        checks: offerLedgerChecks.map((o) => ({
          place: o.placeName,
          applicable: o.applicable,
          discount: o.discountAmount,
        })),
      },
    },
    {
      id: 'step-travel',
      stepNumber: 4,
      title: 'Validate hours & travel graph',
      sourceName: 'Travel & Hours Validator',
      status: 'done',
      durationLabel: '29ms',
      summary: `Computed shortest-path driving times (direct edges + inferred Saddar ↔ City = 35 min via Old City). Transport fare estimated separately and excluded from venue total.`,
      details: [
        `Plan A travel: ${planA.totalTravelMinutes} min (est. transport ${formatPkr(planA.transportEstimateLow)}–${formatPkr(planA.transportEstimateHigh)}, excluded)`,
        `Plan B travel: ${planB.totalTravelMinutes} min (est. transport ${formatPkr(planB.transportEstimateLow)}–${formatPkr(planB.transportEstimateHigh)}, excluded)`,
        `Zero overlapping stays; arrival times clamped to opening hours where needed.`,
      ],
    },
    {
      id: 'step-filter',
      stepNumber: 5,
      title: 'Filter & record rejections',
      sourceName: 'Constraint Filter',
      status: rejections.length > 0 ? 'warning' : 'done',
      durationLabel: '24ms',
      summary: `Rejected ${rejections.length} venue${rejections.length === 1 ? '' : 's'} that violated walking mobility, operating hours, or budget.`,
      details:
        rejections.length > 0
          ? rejections.map((r) => `${r.placeName}: ${r.reason}`)
          : ['All 10 catalog venues passed mobility, budget, and opening-hour checks.'],
    },
    {
      id: 'step-synth',
      stepNumber: 6,
      title: 'Compare plans & request approval',
      sourceName: 'Plan Synthesizer',
      status: noPlanFits ? 'warning' : 'done',
      durationLabel: '31ms',
      summary: noPlanFits
        ? `No plan fits within ${formatPkr(input.budgetPkr)}. Approval disabled until budget is raised or party size is reduced.`
        : `${budgetRebuiltNote ? 'Rebuilt cheaper option using free/low-cost venues. ' : ''}Recommended ${recommendedPlan!.label} (${formatPkr(recommendedPlan!.finalCost)}, ${formatPkr(recommendedPlan!.budgetRemaining)} remaining) over ${altPlan!.label} (${formatPkr(altPlan!.finalCost)}). Awaiting human approval.`,
      details: [
        `Plan A cost: ${formatPkr(planA.totalRawCost)} raw − ${formatPkr(planA.totalSavings)} offers = ${formatPkr(planA.finalCost)} (${planA.withinBudget ? 'within budget' : 'over budget'})`,
        `Plan B cost: ${formatPkr(planB.totalRawCost)} raw − ${formatPkr(planB.totalSavings)} offers = ${formatPkr(planB.finalCost)} (${planB.withinBudget ? 'within budget' : 'over budget'})`,
        'Transport fare is excluded from venue spend totals and displayed separately as an estimate.',
        noPlanFits
          ? 'Human approval gate locked: agent never recommends an over-budget plan.'
          : 'Human-in-the-loop gate active: itinerary is not finalized until approved.',
      ],
    },
  ];

  return {
    input,
    tripDayLabel: dayInfo.formatted,
    isWeekend: dayInfo.isWeekend,
    trace,
    plans: [planA, planB],
    recommendedPlanId: recommendedId,
    noPlanFits,
    rejections,
    offerLedgerChecks,
    narrative: buildLocalNarrative(input, recommendedPlan, altPlan),
  };
}

export function replanForMiddayChange(
  originalPlan: PlanSummary,
  input: PlannerInput,
  options?: { allowBudgetTopUp?: boolean },
): ReplanResult {
  const placesById = new Map(PLACES_DB.map((p) => [p.id, p]));
  const offersByPlaceId = new Map(OFFERS_DB.map((o) => [o.placeId, o]));
  const allowBudgetTopUp = Boolean(options?.allowBudgetTopUp);

  // Preserve completed morning stops; ensure an upcoming outdoor or early-closing stop is disrupted if present
  const firstOutdoorIdx = originalPlan.stops.findIndex((s) => s.place.setting === 'outdoor' || s.place.id === 'sethi-house');
  let completedCount = Math.min(2, Math.max(1, originalPlan.stops.length - 1));
  if (firstOutdoorIdx === 1) {
    completedCount = 1; // Disrupt Stop 2 so the outdoor venue actually gets replaced indoors
  } else if (firstOutdoorIdx >= 2) {
    completedCount = Math.min(firstOutdoorIdx, 2);
  }
  const preservedStops: StopItem[] = originalPlan.stops.slice(0, completedCount).map((s) => ({
    ...s,
    status: 'completed',
    agentNote: `Completed before rain alert at ${s.departureTime}. Locked and preserved.`,
  }));

  const visitedIds = new Set(preservedStops.map((s) => s.place.id));
  const spentSoFar = preservedStops.reduce((sum, s) => sum + s.netCost, 0);
  const lastCompleted = preservedStops[preservedStops.length - 1];
  const triggerMin = toMinutes(lastCompleted.departureTime) + 5;
  const triggerTime = toTimeString(triggerMin);

  const upcomingOriginal = originalPlan.stops.slice(completedCount);
  const changes: ReplanChangeEntry[] = [];
  const rejectedCandidates: RejectionItem[] = [];

  for (const s of preservedStops) {
    changes.push({
      kind: 'preserved',
      placeName: s.place.name,
      beforeTime: `${s.arrivalTime}–${s.departureTime}`,
      afterTime: `${s.arrivalTime}–${s.departureTime}`,
      costDelta: 0,
      reason: 'Already completed before rain started — kept unchanged.',
    });
  }

  // Evaluate original afternoon stops: drop outdoor or early-closing venues
  const keptIndoorStopsIds: string[] = [];
  for (const s of upcomingOriginal) {
    if (s.place.setting === 'outdoor') {
      changes.push({
        kind: 'dropped',
        placeName: s.place.name,
        beforeTime: `${s.arrivalTime}–${s.departureTime}`,
        costDelta: -s.netCost,
        reason: 'Outdoor venue exposed to midday rain and closed early.',
      });
      rejectedCandidates.push({
        placeId: s.place.id,
        placeName: s.place.name,
        zone: s.place.zone,
        setting: s.place.setting,
        walking: s.place.walking,
        category: 'weather',
        reason: 'Dropped from afternoon due to heavy rain and early closure.',
        stage: 'replan',
      });
    } else if (s.place.id === 'sethi-house') {
      changes.push({
        kind: 'dropped',
        placeName: s.place.name,
        beforeTime: `${s.arrivalTime}–${s.departureTime}`,
        costDelta: -s.netCost,
        reason: 'Closed early during midday weather disruption (normal close 16:00).',
      });
      rejectedCandidates.push({
        placeId: s.place.id,
        placeName: s.place.name,
        zone: s.place.zone,
        setting: s.place.setting,
        walking: s.place.walking,
        category: 'weather',
        reason: 'Closed early by midday disruption notice.',
        stage: 'replan',
      });
    } else {
      keptIndoorStopsIds.push(s.place.id);
    }
  }

  // Ensure every unvisited outdoor venue is explicitly noted as weather-rejected
  for (const p of PLACES_DB) {
    if (
      p.setting === 'outdoor' &&
      !visitedIds.has(p.id) &&
      !rejectedCandidates.some((r) => r.placeId === p.id)
    ) {
      rejectedCandidates.push({
        placeId: p.id,
        placeName: p.name,
        zone: p.zone,
        setting: p.setting,
        walking: p.walking,
        category: 'weather',
        reason: 'Outdoor venue — ruled out during active rain.',
        stage: 'replan',
      });
    }
  }

  // Check indoor unvisited replacement candidates
  let remainingBudget = input.budgetPkr - spentSoFar;
  const candidateOrder = ['chai-spot-saddar', 'namak-mandi', 'family-restaurant-uni', 'peshawar-museum', 'sethi-house'];
  const selectedAfternoonIds: string[] = [...keptIndoorStopsIds];

  // Cost committed by kept indoor stops
  for (const id of keptIndoorStopsIds) {
    const p = placesById.get(id)!;
    const offer = offersByPlaceId.get(id);
    const offerEval = offer ? evaluateOfferForPlace(offer, p, input) : null;
    const cost = p.entryFeePerPerson * input.familySize + p.foodCostPerPerson * input.familySize - (offerEval?.applicable ? offerEval.discountAmount : 0);
    remainingBudget -= cost;
  }

  let topUpSuggestion: BudgetTopUpSuggestion | null = null;

  for (const cid of candidateOrder) {
    if (visitedIds.has(cid) || selectedAfternoonIds.includes(cid)) continue;
    const p = placesById.get(cid)!;

    if (p.id === 'sethi-house') {
      // Closed early OR walking check
      if (!isWalkingAllowed(p.walking, input.grandparentMobility)) {
        rejectedCandidates.push({
          placeId: p.id,
          placeName: p.name,
          zone: p.zone,
          setting: p.setting,
          walking: p.walking,
          category: 'constraint',
          reason: `Indoor, but medium walking with stairs violates grandparent ${input.grandparentMobility}-mobility setting.`,
          stage: 'replan',
        });
      } else {
        rejectedCandidates.push({
          placeId: p.id,
          placeName: p.name,
          zone: p.zone,
          setting: p.setting,
          walking: p.walking,
          category: 'hours',
          reason: 'Early closure at 16:00 during rain makes afternoon entry unreliable.',
          stage: 'replan',
        });
      }
      continue;
    }

    if (!isWalkingAllowed(p.walking, input.grandparentMobility)) {
      rejectedCandidates.push({
        placeId: p.id,
        placeName: p.name,
        zone: p.zone,
        setting: p.setting,
        walking: p.walking,
        category: 'constraint',
        reason: `${p.walking} walking exceeds grandparent mobility limit (${input.grandparentMobility}).`,
        stage: 'replan',
      });
      continue;
    }

    const offer = offersByPlaceId.get(p.id);
    const offerEval = offer ? evaluateOfferForPlace(offer, p, input) : null;
    const cost =
      p.entryFeePerPerson * input.familySize +
      p.foodCostPerPerson * input.familySize -
      (offerEval?.applicable ? offerEval.discountAmount : 0);

    if (cost <= remainingBudget || allowBudgetTopUp) {
      selectedAfternoonIds.push(cid);
      remainingBudget -= cost;
    } else {
      const shortfall = cost - remainingBudget;
      rejectedCandidates.push({
        placeId: p.id,
        placeName: p.name,
        zone: p.zone,
        setting: p.setting,
        walking: p.walking,
        category: 'budget',
        reason: `Indoor & low-walking, but costs ${formatPkr(cost)} vs ${formatPkr(Math.max(0, remainingBudget))} remaining (short by ${formatPkr(shortfall)}).`,
        stage: 'replan',
      });
      if (!topUpSuggestion && shortfall <= 2500) {
        topUpSuggestion = {
          placeId: p.id,
          placeName: p.name,
          extraPkrNeeded: shortfall,
          suggestedNewBudget: input.budgetPkr + shortfall,
          discountedCost: cost,
          note: `Add ${formatPkr(shortfall)} to your budget to slot in ${p.name} (indoor, low-walking${offerEval?.applicable ? `, ${offerEval.discountPercent}% offer active` : ''}).`,
        };
      }
    }
  }

  // Schedule rebuilt afternoon starting from last completed stop
  const durationOverrides: Record<string, number> = {};
  const statusOverrides: Record<string, StopItem['status']> = {};
  const noteOverrides: Record<string, string> = {};

  for (const id of selectedAfternoonIds) {
    const wasInOriginal = keptIndoorStopsIds.includes(id);
    if (id === 'chai-spot-saddar' && selectedAfternoonIds.length === 1) {
      durationOverrides[id] = 90;
      statusOverrides[id] = 'extended';
      noteOverrides[id] =
        'Extended to 90 min dry indoor tea & family relaxation while rain passes. Warm qahwa and step-free seating.';
    } else if (wasInOriginal) {
      statusOverrides[id] = 'extended';
      noteOverrides[id] =
        'Retained indoor stop from original plan — schedule shifted slightly forward after dropping outdoor venue.';
    } else {
      statusOverrides[id] = 'added';
      noteOverrides[id] =
        'Added indoor, low-walking replacement after rain started and outdoor venue closed early.';
    }
  }

  // Chain travel from the last completed stop using a synthetic prepending
  const fullChainIds = [...preservedStops.map((s) => s.place.id), ...selectedAfternoonIds];
  const rescheduled = scheduleStops(fullChainIds.slice(preservedStops.length), input, placesById, offersByPlaceId, {
    startAtMin: triggerMin + getTravelRoute(lastCompleted.place.zone, placesById.get(selectedAfternoonIds[0] ?? lastCompleted.place.id)!.zone).minutes,
    durationById: durationOverrides,
    statusById: statusOverrides,
    noteById: noteOverrides,
  });

  // Recompute travelFromPrev cleanly for the first afternoon stop relative to lastCompleted
  const afternoonStops: StopItem[] = rescheduled.stops.map((s, idx) => {
    const prevZone = idx === 0 ? lastCompleted.place.zone : rescheduled.stops[idx - 1].place.zone;
    const travel = getTravelRoute(prevZone, s.place.zone);
    return {
      ...s,
      order: preservedStops.length + idx + 1,
      travelFromPrev: travel,
    };
  });

  for (const s of afternoonStops) {
    const orig = upcomingOriginal.find((o) => o.place.id === s.place.id);
    if (!orig) {
      changes.push({
        kind: 'added',
        placeName: s.place.name,
        afterTime: `${s.arrivalTime}–${s.departureTime}`,
        costDelta: s.netCost,
        reason: `Added indoor, low-walking replacement (${s.place.zone}).`,
      });
    } else if (orig.arrivalTime !== s.arrivalTime || orig.departureTime !== s.departureTime || orig.durationMin !== s.durationMin) {
      changes.push({
        kind: 'adjusted',
        placeName: s.place.name,
        beforeTime: `${orig.arrivalTime}–${orig.departureTime}`,
        afterTime: `${s.arrivalTime}–${s.departureTime}`,
        costDelta: s.netCost - orig.netCost,
        reason:
          s.status === 'extended'
            ? `Shifted earlier and extended to ${s.durationMin} min indoor shelter during rain.`
            : 'Retimed smoothly after dropping weather-affected stop.',
      });
    } else {
      changes.push({
        kind: 'preserved',
        placeName: s.place.name,
        beforeTime: `${orig.arrivalTime}–${orig.departureTime}`,
        afterTime: `${s.arrivalTime}–${s.departureTime}`,
        costDelta: 0,
        reason: 'Already indoor & low-walking — kept as scheduled.',
      });
    }
  }

  const effectiveBudget =
    allowBudgetTopUp && topUpSuggestion === null
      ? Math.max(input.budgetPkr, [...preservedStops, ...afternoonStops].reduce((s, x) => s + x.netCost, 0))
      : input.budgetPkr;

  const revisedPlan = summarizePlan(
    originalPlan.id,
    `${originalPlan.label} (Rain-Safe Revised)`,
    'Completed morning preserved · Indoor, low-walking afternoon rebuilt',
    [...preservedStops, ...afternoonStops],
    effectiveBudget,
    [
      'All outdoor venues removed for safety during rain.',
      'Rebuilt exclusively with indoor, low-walking venues.',
    ],
    true,
    'Preserves completed morning memories while keeping children and grandparent dry, seated, and comfortable.',
  );

  const costDelta = revisedPlan.finalCost - originalPlan.finalCost;

  const droppedNames = changes.filter((c) => c.kind === 'dropped').map((c) => c.placeName).join(', ');
  const addedNames = changes.filter((c) => c.kind === 'added').map((c) => c.placeName).join(', ');

  const trace: AgentTraceStep[] = [
    {
      id: 'replan-detect',
      stepNumber: 1,
      title: 'Detect midday disruption',
      sourceName: 'Disruption Handler',
      status: 'warning',
      durationLabel: '12ms',
      summary: `Rain alert & early closure detected at ${triggerTime}. Preserved ${preservedStops.length} completed morning stop${preservedStops.length === 1 ? '' : 's'}.`,
      details: [
        `Locked: ${preservedStops.map((s) => `${s.place.name} (${s.arrivalTime}–${s.departureTime}, ${formatPkr(s.netCost)})`).join(' · ')}`,
        `Remaining unspent budget before rebuild: ${formatPkr(input.budgetPkr - spentSoFar)}`,
      ],
    },
    {
      id: 'replan-requery',
      stepNumber: 2,
      title: 'Re-query indoor & low-walking venues',
      sourceName: 'Places Catalog',
      status: 'done',
      durationLabel: '26ms',
      summary: `Dropped ${droppedNames || 'outdoor venues'} and scanned unvisited indoor alternatives matching ${input.grandparentMobility} mobility.`,
      details: rejectedCandidates.map((r) => `Rejected ${r.placeName}: ${r.reason}`),
    },
    {
      id: 'replan-offers',
      stepNumber: 3,
      title: 'Re-verify offers & budget balance',
      sourceName: 'Offers Ledger',
      status: revisedPlan.withinBudget ? 'done' : 'warning',
      durationLabel: '19ms',
      summary: `Revised total is ${formatPkr(revisedPlan.finalCost)} (${costDelta >= 0 ? '+' : ''}${formatPkr(costDelta)} vs original), leaving ${formatPkr(revisedPlan.budgetRemaining)}.`,
      details: [
        addedNames ? `Added: ${addedNames}` : 'No extra paid venue added within current budget; extended indoor chai shelter.',
        ...(topUpSuggestion ? [`Optional human override: ${topUpSuggestion.note}`] : []),
      ],
    },
  ];

  const lang = input.language;
  let narrative: AgentNarrative;
  if (lang === 'Urdu') {
    narrative = {
      greeting: 'موسم کی تبدیلی کے مطابق منصوبہ اپڈیٹ کر دیا گیا ہے',
      summary: `بارش اور اگلے مقام کی جلدی بندش کے بعد میں نے آپ کے ${preservedStops.length} مکمل شدہ صبح کے مقامات محفوظ رکھے ہیں اور دوپہر کو انڈور اور کم چلنے والے مقامات کے ساتھ دوبارہ ترتیب دیا ہے۔`,
      recommendationNote: `نیا کل خرچ ${formatPkr(revisedPlan.finalCost)} ہے (${costDelta === 0 ? 'کوئی تبدیلی نہیں' : `${costDelta > 0 ? '+' : ''}${formatPkr(costDelta)}`}) اور ${formatPkr(revisedPlan.budgetRemaining)} باقی ہیں۔`,
      approvalPrompt: 'کیا آپ اس نظرثانی شدہ انڈور منصوبے کی منظوری دیتے ہیں؟',
      isRtl: true,
      source: 'verified-local',
    };
  } else if (lang === 'Pashto') {
    narrative = {
      greeting: 'د هوا د بدلون له امله پلان تازه شو',
      summary: `د باران او د راتلونکي ځای د ژر بندېدو وروسته ما ستاسو ${preservedStops.length} بشپړ شوي د سهار تمځایونه خوندي ساتلي او ماسپښین مې د سرپټو او لږ ګرځېدو ځایونو سره بیا جوړ کړ.`,
      recommendationNote: `نوی ټول لګښت ${formatPkr(revisedPlan.finalCost)} دی او ${formatPkr(revisedPlan.budgetRemaining)} بودیجه پاتې ده.`,
      approvalPrompt: 'ایا تاسو دا نوی سرپټی پلان تاییدوئ؟',
      isRtl: true,
      source: 'verified-local',
    };
  } else if (lang === 'Roman Urdu') {
    narrative = {
      greeting: 'Barish alert — afternoon plan update kar diya gaya hai',
      summary: `Barish aur next venue jaldi band hone ke baad maine aap ke ${preservedStops.length} completed morning stops mehfooz rakhe hain aur dopahar sirf indoor, low-walking options se rebuild ki hai.`,
      recommendationNote: `Revised total ${formatPkr(revisedPlan.finalCost)} hai (${costDelta === 0 ? 'no cost change' : `${costDelta > 0 ? '+' : ''}${formatPkr(costDelta)}`}) aur ${formatPkr(revisedPlan.budgetRemaining)} budget bach gaya hai.`,
      approvalPrompt: 'Kya aap is revised indoor plan ko approve karna chahte hain?',
      isRtl: false,
      source: 'verified-local',
    };
  } else {
    narrative = {
      greeting: 'Weather update handled — afternoon rebuilt indoors',
      summary: `Rain started at ${triggerTime} and the next venue closed early. I locked your ${preservedStops.length} completed morning stops and rebuilt the afternoon using only indoor, low-walking options.`,
      recommendationNote: `Revised total is ${formatPkr(revisedPlan.finalCost)} (${costDelta === 0 ? 'unchanged' : `${costDelta > 0 ? '+' : ''}${formatPkr(costDelta)}`}), with ${formatPkr(revisedPlan.budgetRemaining)} remaining in budget.`,
      approvalPrompt: 'Please confirm if you approve this revised indoor afternoon schedule.',
      isRtl: false,
      source: 'verified-local',
    };
  }

  return {
    triggerTime,
    triggerTitle: 'Midday rain & early venue closure',
    triggerDescription:
      'Rain started unexpectedly after lunch and the next scheduled outdoor/early-closing venue shut its gates early. Completed stops remain locked.',
    originalPlan,
    revisedPlan,
    changes,
    rejectedCandidates,
    costDelta,
    budgetRemainingBefore: originalPlan.budgetRemaining,
    budgetRemainingAfter: revisedPlan.budgetRemaining,
    topUpSuggestion,
    trace,
    narrative,
  };
}

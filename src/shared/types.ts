export type Zone = 'Saddar' | 'Old City' | 'City' | 'University Road';
export type WalkingLevel = 'low' | 'medium' | 'high';
export type SettingType = 'indoor' | 'outdoor';
export type FriendlyTag = 'child' | 'grandparent';
export type FoodPreference = 'traditional' | 'chai_light' | 'family_dining' | 'any';
export type MobilityLevel = 'low' | 'medium' | 'high';
export type LanguageCode = 'English' | 'Urdu' | 'Pashto' | 'Roman Urdu';

export interface Place {
  id: string;
  name: string;
  zone: Zone;
  category: 'museum' | 'heritage' | 'bazaar' | 'food' | 'tea' | 'park' | 'viewpoint';
  openTime: string; // "HH:MM"
  closeTime: string; // "HH:MM"
  entryFeePerPerson: number;
  foodCostPerPerson: number;
  walking: WalkingLevel;
  friendlyFor: FriendlyTag[];
  setting: SettingType;
  recommendedDurationMin: number;
  shortNote: string;
  hasPhoto: boolean;
}

export interface Offer {
  id: string;
  placeId: string;
  placeName: string;
  discountPercent: number;
  validDays: 'daily' | 'weekend'; // Sat/Sun vs daily
  validDaysLabel: string;
  minSpend: number;
  expiryDate: string; // "YYYY-MM-DD"
  exclusions: string | null;
  summary: string;
}

export interface TravelEdge {
  from: Zone;
  to: Zone;
  minutes: number;
}

export interface TravelRoute {
  from: Zone;
  to: Zone;
  minutes: number;
  path: Zone[];
  isDirect: boolean;
}

export interface PlannerInput {
  familySize: number;
  budgetPkr: number;
  childrenCount: number;
  grandparentMobility: MobilityLevel;
  foodPreference: FoodPreference;
  startTime: string; // "HH:MM"
  tripDate: string; // "YYYY-MM-DD"
  language: LanguageCode;
}

export interface OfferEvaluation {
  offerId: string;
  placeId: string;
  placeName: string;
  applicable: boolean;
  discountPercent: number;
  discountAmount: number;
  rawSpend: number;
  minSpend: number;
  expiryDate: string;
  exclusions: string | null;
  statusLabel: string;
  reason: string;
}

export interface StopItem {
  order: number;
  place: Place;
  arrivalTime: string;
  departureTime: string;
  durationMin: number;
  travelFromPrev: TravelRoute | null;
  entryCost: number;
  foodRawCost: number;
  discountAmount: number;
  netCost: number;
  offerCheck: OfferEvaluation | null;
  hoursValid: boolean;
  status: 'planned' | 'completed' | 'added' | 'extended' | 'dropped';
  reasonTag: string;
  agentNote: string;
}

export interface RejectionItem {
  placeId: string;
  placeName: string;
  zone: Zone;
  setting: SettingType;
  walking: WalkingLevel;
  category: 'constraint' | 'hours' | 'budget' | 'weather' | 'preference';
  reason: string;
  stage: 'initial' | 'replan';
}

export interface PlanSummary {
  id: 'plan-a' | 'plan-b';
  label: string;
  subtitle: string;
  recommended: boolean;
  stops: StopItem[];
  totalEntryCost: number;
  totalFoodRawCost: number;
  totalRawCost: number;
  totalSavings: number;
  finalCost: number;
  budgetRemaining: number;
  withinBudget: boolean;
  totalTravelMinutes: number;
  transportEstimateLow: number;
  transportEstimateHigh: number;
  budgetAdjusted?: boolean;
  indoorCount: number;
  outdoorCount: number;
  lowWalkingCount: number;
  appliedOffers: OfferEvaluation[];
  skippedOffers: OfferEvaluation[];
  tradeoffs: string[];
  whyRecommended?: string;
}

export interface AgentTraceStep {
  id: string;
  stepNumber: number;
  title: string;
  sourceName: 'Request Parser' | 'Places Catalog' | 'Offers Ledger' | 'Travel & Hours Validator' | 'Constraint Filter' | 'Plan Synthesizer' | 'Disruption Handler';
  status: 'done' | 'warning';
  durationLabel: string;
  summary: string;
  details: string[];
  samplePayload?: Record<string, unknown>;
}

export interface AgentNarrative {
  greeting: string;
  summary: string;
  recommendationNote: string;
  approvalPrompt: string;
  isRtl: boolean;
  source: 'gemini' | 'verified-local';
  modelNote?: string;
}

export interface PlanningResponse {
  input: PlannerInput;
  tripDayLabel: string;
  isWeekend: boolean;
  trace: AgentTraceStep[];
  plans: [PlanSummary, PlanSummary];
  recommendedPlanId: 'plan-a' | 'plan-b' | null;
  noPlanFits: boolean;
  rejections: RejectionItem[];
  offerLedgerChecks: OfferEvaluation[];
  narrative: AgentNarrative;
  geminiError?: string;
}

export interface ReplanChangeEntry {
  kind: 'preserved' | 'dropped' | 'added' | 'adjusted';
  placeName: string;
  beforeTime?: string;
  afterTime?: string;
  costDelta: number;
  reason: string;
}

export interface BudgetTopUpSuggestion {
  placeId: string;
  placeName: string;
  extraPkrNeeded: number;
  suggestedNewBudget: number;
  discountedCost: number;
  note: string;
}

export interface ReplanResult {
  triggerTime: string;
  triggerTitle: string;
  triggerDescription: string;
  originalPlan: PlanSummary;
  revisedPlan: PlanSummary;
  changes: ReplanChangeEntry[];
  rejectedCandidates: RejectionItem[];
  costDelta: number;
  budgetRemainingBefore: number;
  budgetRemainingAfter: number;
  topUpSuggestion: BudgetTopUpSuggestion | null;
  trace: AgentTraceStep[];
  narrative: AgentNarrative;
  geminiError?: string;
}

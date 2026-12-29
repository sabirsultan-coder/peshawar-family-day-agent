import { useEffect, useState } from 'react';
import { CloudRain, RotateCcw } from 'lucide-react';
import { TRIP_DATE_OPTIONS } from '../shared/data';
import { UI_STRINGS } from '../shared/i18n';
import type { FoodPreference, LanguageCode, MobilityLevel, PlannerInput } from '../shared/types';

interface PlannerFormProps {
  value: PlannerInput;
  onChange: (next: PlannerInput) => void;
  onLanguageChange: (lang: LanguageCode) => void;
  onSubmit: (next: PlannerInput) => void;
  onRunTestScenario: () => void;
  onTriggerMiddayChange: () => void;
  hasPlan: boolean;
  isPlanning: boolean;
  isReplanning: boolean;
}

const LANGUAGES: LanguageCode[] = ['English', 'Urdu', 'Pashto', 'Roman Urdu'];
const START_TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '12:00', '13:30', '16:30', '17:30'];

export function PlannerForm({
  value,
  onChange,
  onLanguageChange,
  onSubmit,
  onRunTestScenario,
  onTriggerMiddayChange,
  hasPlan,
  isPlanning,
  isReplanning,
}: PlannerFormProps) {
  const t = UI_STRINGS[value.language];

  // Local text draft so users can freely clear and retype the PKR budget input
  const [budgetDraft, setBudgetDraft] = useState<string>(String(value.budgetPkr));
  useEffect(() => {
    setBudgetDraft(String(value.budgetPkr));
  }, [value.budgetPkr]);

  const update = <K extends keyof PlannerInput>(key: K, fieldVal: PlannerInput[K]) => {
    const next = { ...value, [key]: fieldVal };
    if (key === 'familySize' && next.childrenCount > next.familySize) {
      next.childrenCount = next.familySize;
    }
    onChange(next);
  };

  const handleBudgetInputChange = (raw: string) => {
    // Allow clearing and typing digits freely, capping max at Rs 20,000 to stay synced with slider
    if (raw === '' || /^\d+$/.test(raw)) {
      if (raw === '') {
        setBudgetDraft('');
        return;
      }
      const parsed = Number(raw);
      const capped = parsed > 20000 ? 20000 : parsed;
      setBudgetDraft(String(capped));
      if (capped >= 500) {
        update('budgetPkr', capped);
      }
    }
  };

  const handleBudgetInputBlur = () => {
    const parsed = Number(budgetDraft);
    if (!budgetDraft || Number.isNaN(parsed)) {
      setBudgetDraft(String(value.budgetPkr));
      return;
    }
    const clamped = Math.max(500, Math.min(20000, Math.round(parsed)));
    setBudgetDraft(String(clamped));
    if (clamped !== value.budgetPkr) {
      update('budgetPkr', clamped);
    }
  };

  const sliderValue = Math.min(20000, Math.max(2000, Number(budgetDraft) || value.budgetPkr));

  const foodOptions: Array<{ value: FoodPreference; label: string }> = [
    { value: 'traditional', label: t.form.foodTraditional },
    { value: 'family_dining', label: t.form.foodFamilyDining },
    { value: 'chai_light', label: t.form.foodChaiLight },
    { value: 'any', label: t.form.foodAny },
  ];

  const mobilityOptions: Array<{ value: MobilityLevel; label: string; hint: string }> = [
    { value: 'low', label: t.form.mobilityLow, hint: t.form.mobilityLowHint },
    { value: 'medium', label: t.form.mobilityMedium, hint: t.form.mobilityMediumHint },
    { value: 'high', label: t.form.mobilityHigh, hint: t.form.mobilityHighHint },
  ];

  return (
    <section
      id="planner"
      dir={t.isRtl ? 'rtl' : 'ltr'}
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      aria-label={t.form.heading}
    >
      <div className="flex items-start justify-between gap-3 pb-5 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{t.form.heading}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{t.form.subtext}</p>
        </div>
        <button
          type="button"
          onClick={onRunTestScenario}
          disabled={isPlanning}
          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#0F5C4D] hover:underline whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {t.form.loadDemo}
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          let resolvedBudget = value.budgetPkr;
          const parsed = Number(budgetDraft);
          if (budgetDraft && !Number.isNaN(parsed)) {
            resolvedBudget = Math.max(500, Math.min(20000, Math.round(parsed)));
            setBudgetDraft(String(resolvedBudget));
          }
          const resolvedInput = { ...value, budgetPkr: resolvedBudget };
          if (resolvedBudget !== value.budgetPkr) onChange(resolvedInput);
          onSubmit(resolvedInput);
        }}
        className="mt-5 space-y-5"
      >
        {/* Family Size & Children */}
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="family-size" className="block text-xs font-medium text-slate-700">
              {t.form.familySize}
            </label>
            <input
              id="family-size"
              type="number"
              min={1}
              max={15}
              value={value.familySize}
              onChange={(e) => update('familySize', Math.max(1, Math.min(15, Number(e.target.value) || 1)))}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 tabular-nums focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/20"
            />
          </div>
          <div>
            <label htmlFor="children-count" className="block text-xs font-medium text-slate-700">
              {t.form.children}
            </label>
            <input
              id="children-count"
              type="number"
              min={0}
              max={value.familySize}
              value={value.childrenCount}
              onChange={(e) =>
                update(
                  'childrenCount',
                  Math.max(0, Math.min(value.familySize, Number(e.target.value) || 0)),
                )
              }
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 tabular-nums focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/20"
            />
          </div>
        </div>

        {/* Budget PKR — freely clearable text/numeric input synced with 2000–20000 slider */}
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="budget-pkr" className="text-xs font-medium text-slate-700">
              {t.form.budgetLabel}
            </label>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Rs {(Number(budgetDraft) || value.budgetPkr).toLocaleString('en-PK')}
            </span>
          </div>
          <input
            id="budget-pkr"
            type="text"
            inputMode="numeric"
            value={budgetDraft}
            onChange={(e) => handleBudgetInputChange(e.target.value)}
            onBlur={handleBudgetInputBlur}
            placeholder="8000"
            className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm font-medium text-slate-900 tabular-nums focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/20"
          />
          <input
            type="range"
            min={2000}
            max={20000}
            step={250}
            value={sliderValue}
            onChange={(e) => {
              const nextVal = Number(e.target.value);
              setBudgetDraft(String(nextVal));
              update('budgetPkr', nextVal);
            }}
            aria-label="Budget slider in PKR"
            className="mt-2 h-1.5 w-full cursor-pointer accent-[#0F5C4D]"
          />
          <p className="mt-1 text-[11px] text-slate-500 tabular-nums">{t.form.budgetRangeHint}</p>
        </div>

        {/* Grandparent Mobility */}
        <div>
          <span className="block text-xs font-medium text-slate-700">{t.form.grandparentMobility}</span>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
            {mobilityOptions.map((opt) => {
              const active = value.grandparentMobility === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => update('grandparentMobility', opt.value)}
                  className={`min-h-[42px] rounded-md px-2 py-1.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D] ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="block text-xs font-semibold">{opt.label}</span>
                  <span className="block text-[10px] text-slate-500">{opt.hint}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Food Preference */}
        <div>
          <label htmlFor="food-pref" className="block text-xs font-medium text-slate-700">
            {t.form.foodPreference}
          </label>
          <select
            id="food-pref"
            value={value.foodPreference}
            onChange={(e) => update('foodPreference', e.target.value as FoodPreference)}
            className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/20"
          >
            {foodOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Start Time & Trip Date */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="start-time" className="block text-xs font-medium text-slate-700">
              {t.form.startTime}
            </label>
            <select
              id="start-time"
              value={value.startTime}
              onChange={(e) => update('startTime', e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/20"
            >
              {START_TIMES.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="trip-date" className="block text-xs font-medium text-slate-700">
              {t.form.outingDate}
            </label>
            <select
              id="trip-date"
              value={value.tripDate}
              onChange={(e) => update('tripDate', e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F5C4D] focus:outline-none focus:ring-2 focus:ring-[#0F5C4D]/20"
            >
              {TRIP_DATE_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.shortLabel} · {d.note}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Language — applies immediately */}
        <div>
          <span className="block text-xs font-medium text-slate-700">{t.form.languageLabel}</span>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1">
            {LANGUAGES.map((lang) => {
              const active = value.language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange(lang)}
                  className={`min-h-[40px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D] ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Actions */}
        <div className="space-y-2.5 pt-2">
          <button
            type="submit"
            disabled={isPlanning}
            className="flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#0F5C4D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B463A] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D] focus-visible:ring-offset-2"
          >
            {isPlanning ? t.form.planningButton : t.form.planButton}
          </button>

          <button
            type="button"
            onClick={onTriggerMiddayChange}
            disabled={!hasPlan || isReplanning || isPlanning}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50/70 px-4 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <CloudRain className="h-4 w-4" aria-hidden="true" />
            {isReplanning ? t.form.replanningButton : t.form.rainButton}
          </button>
        </div>
      </form>
    </section>
  );
}

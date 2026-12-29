import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, CloudRain } from 'lucide-react';
import { formatPkr } from '../shared/data';
import { UI_STRINGS } from '../shared/i18n';
import type { LanguageCode, PlanSummary } from '../shared/types';
import { BudgetBar } from './BudgetBar';
import { TimelineCard } from './TimelineCard';

interface PlanComparisonProps {
  plans: [PlanSummary, PlanSummary];
  recommendedPlanId: 'plan-a' | 'plan-b' | null;
  noPlanFits: boolean;
  budgetPkr: number;
  familySize: number;
  language: LanguageCode;
  approvedPlanId: 'plan-a' | 'plan-b' | null;
  onApprove: (planId: 'plan-a' | 'plan-b') => void;
  onSelectForReplan: (planId: 'plan-a' | 'plan-b') => void;
  isReplanning: boolean;
}

export function PlanComparison({
  plans,
  recommendedPlanId,
  noPlanFits,
  budgetPkr,
  familySize,
  language,
  approvedPlanId,
  onApprove,
  onSelectForReplan,
  isReplanning,
}: PlanComparisonProps) {
  const t = UI_STRINGS[language];
  const [selectedTab, setSelectedTab] = useState<'plan-a' | 'plan-b'>(recommendedPlanId ?? 'plan-a');

  useEffect(() => {
    setSelectedTab(recommendedPlanId ?? 'plan-a');
  }, [plans, recommendedPlanId]);

  const activePlan = plans.find((p) => p.id === selectedTab) ?? plans[0];

  return (
    <section id="plans" className="space-y-5" aria-label={t.plans.heading}>
      {noPlanFits && (
        <div
          dir={t.isRtl ? 'rtl' : 'ltr'}
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">{t.plans.noPlanFitsTitle}</p>
            <p className="mt-0.5 text-xs text-red-800">{t.plans.noPlanFitsBody}</p>
          </div>
        </div>
      )}

      {/* Side-by-side numeric comparison matrix */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div
          dir={t.isRtl ? 'rtl' : 'ltr'}
          className="border-b border-slate-100 px-5 py-4 sm:px-6"
        >
          <h2 className="text-lg font-semibold text-slate-900">{t.plans.heading}</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {familySize} · {formatPkr(budgetPkr)} · {t.plans.transportNote}
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {plans.map((plan) => {
            const isSelected = selectedTab === plan.id;
            const isApproved = approvedPlanId === plan.id;
            const canApprove = plan.withinBudget && !noPlanFits;

            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between p-5 transition-colors sm:p-6 ${
                  isSelected ? 'bg-slate-50/70' : 'bg-white'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        !plan.withinBudget
                          ? 'text-red-700'
                          : plan.recommended
                            ? 'text-[#0F5C4D]'
                            : 'text-slate-500'
                      }`}
                    >
                      {!plan.withinBudget
                        ? t.plans.overBudgetOption
                        : plan.recommended
                          ? t.plans.recommended
                          : t.plans.alternative}
                    </span>
                    {isApproved && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5C4D]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.plans.approved}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 text-base font-semibold text-slate-900">{plan.label}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">{plan.subtitle}</p>

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-200/80 pt-4 text-xs tabular-nums">
                    <div>
                      <dt className="text-slate-500">{t.plans.finalCost}</dt>
                      <dd className="mt-0.5 font-mono text-base font-semibold text-slate-900">
                        {formatPkr(plan.finalCost)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">
                        {plan.withinBudget ? t.plans.budgetLeft : t.plans.overBy}
                      </dt>
                      <dd
                        className={`mt-0.5 font-mono text-base font-semibold ${
                          plan.withinBudget ? 'text-[#0F5C4D]' : 'text-red-700'
                        }`}
                      >
                        {plan.withinBudget
                          ? formatPkr(plan.budgetRemaining)
                          : `−${formatPkr(Math.abs(plan.budgetRemaining))}`}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">{t.plans.offersSaved}</dt>
                      <dd className="mt-0.5 font-mono font-medium text-amber-800">
                        {plan.totalSavings > 0 ? `−${formatPkr(plan.totalSavings)}` : 'Rs 0'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">{t.plans.travelStops}</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-800">
                        {plan.stops.length} · {plan.totalTravelMinutes} min
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">{t.plans.indoorOutdoor}</dt>
                      <dd className="mt-0.5 font-medium text-slate-800">
                        {plan.indoorCount} indoor · {plan.outdoorCount} outdoor
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">{t.plans.rawSubtotal}</dt>
                      <dd className="mt-0.5 font-mono font-medium text-slate-700">
                        {formatPkr(plan.totalRawCost)}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-3 text-[11px] text-slate-500 tabular-nums">
                    {t.plans.transportNote}
                    {plan.transportEstimateHigh > 0
                      ? ` (est. ${formatPkr(plan.transportEstimateLow)}–${formatPkr(plan.transportEstimateHigh)})`
                      : ''}
                    .
                  </p>

                  {plan.whyRecommended && (
                    <p className="mt-2.5 text-xs leading-relaxed text-[#0F5C4D]">
                      {plan.whyRecommended}
                    </p>
                  )}

                  {plan.tradeoffs.length > 0 && (
                    <ul className="mt-2.5 space-y-1 text-xs text-slate-600">
                      {plan.tradeoffs.map((tr, i) => (
                        <li key={i}>
                          <span className="text-slate-400 mr-1.5" aria-hidden="true">·</span>
                          {tr}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTab(plan.id)}
                    className={`min-h-[40px] flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {isSelected ? t.plans.viewingTimeline : t.plans.viewTimeline}
                  </button>
                  <button
                    type="button"
                    onClick={() => onApprove(plan.id)}
                    disabled={!canApprove}
                    className={`min-h-[40px] flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 ${
                      isApproved
                        ? 'bg-[#0F5C4D]/10 text-[#0F5C4D]'
                        : 'bg-[#0F5C4D] text-white hover:bg-[#0B463A]'
                    }`}
                  >
                    {!canApprove
                      ? t.plans.overBudgetDisabled
                      : isApproved
                        ? t.plans.finalised
                        : plan.id === 'plan-a'
                          ? t.plans.approvePlanA
                          : t.plans.approvePlanB}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Plan Detailed Timeline */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{activePlan.label}</h3>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {t.plans.rawSubtotal} {formatPkr(activePlan.totalRawCost)} − {t.budgetBar.saved}{' '}
              {formatPkr(activePlan.totalSavings)} ={' '}
              <span className="font-mono font-semibold text-slate-800">
                {formatPkr(activePlan.finalCost)}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {plans.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedTab(p.id)}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedTab === p.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p.id === 'plan-a' ? 'Plan A' : 'Plan B'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <BudgetBar
            label={`${activePlan.id === 'plan-a' ? 'Plan A' : 'Plan B'} — ${t.budgetBar.label}`}
            language={language}
            budgetPkr={budgetPkr}
            entryCost={activePlan.totalEntryCost}
            foodRawCost={activePlan.totalFoodRawCost}
            savings={activePlan.totalSavings}
            finalCost={activePlan.finalCost}
            transportEstimateLow={activePlan.transportEstimateLow}
            transportEstimateHigh={activePlan.transportEstimateHigh}
          />
        </div>

        <div className="mt-6 space-y-2">
          {activePlan.stops.map((stop) => (
            <TimelineCard key={stop.place.id} stop={stop} familySize={familySize} />
          ))}
        </div>

        {/* Human approval bar */}
        <div
          dir={t.isRtl ? 'rtl' : 'ltr'}
          className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <p
            className={`text-sm font-medium ${
              !activePlan.withinBudget ? 'text-red-700' : 'text-slate-700'
            } ${
              language === 'Urdu' ? 'font-rtl-urdu' : language === 'Pashto' ? 'font-rtl-pashto' : ''
            }`}
          >
            {noPlanFits
              ? `${t.plans.noPlanFitsTitle} — ${t.budgetBar.overBudgetBy} ${formatPkr(Math.abs(activePlan.budgetRemaining))}.`
              : !activePlan.withinBudget
                ? `${activePlan.id === 'plan-a' ? 'Plan A' : 'Plan B'} is over budget by ${formatPkr(Math.abs(activePlan.budgetRemaining))}. Select ${recommendedPlanId === 'plan-a' ? 'Plan A' : 'Plan B'} to approve.`
                : approvedPlanId === activePlan.id
                  ? t.plans.finalisedNotice
                  : t.plans.promptLabel}
          </p>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectForReplan(activePlan.id)}
              disabled={isReplanning}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50/70 px-3.5 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 whitespace-nowrap"
            >
              <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
              {t.plans.simulateRain}
            </button>
            <button
              type="button"
              onClick={() => onApprove(activePlan.id)}
              disabled={!activePlan.withinBudget || noPlanFits}
              className="min-h-[42px] rounded-lg bg-[#0F5C4D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B463A] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 whitespace-nowrap"
            >
              {!activePlan.withinBudget || noPlanFits
                ? t.plans.overBudgetDisabled
                : approvedPlanId === activePlan.id
                  ? t.plans.planApproved
                  : t.plans.approveCta}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

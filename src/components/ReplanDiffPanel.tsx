import { ArrowRight, CheckCircle2, CloudRain, Lock, XCircle } from 'lucide-react';
import { formatPkr } from '../shared/data';
import { UI_STRINGS } from '../shared/i18n';
import type { LanguageCode, ReplanResult } from '../shared/types';
import { BudgetBar } from './BudgetBar';
import { TimelineCard } from './TimelineCard';

interface ReplanDiffPanelProps {
  replan: ReplanResult;
  budgetPkr: number;
  familySize: number;
  language: LanguageCode;
  accepted: boolean;
  onAcceptRevised: () => void;
  onAllowTopUp: () => void;
  onDismiss: () => void;
  isReplanning: boolean;
}

export function ReplanDiffPanel({
  replan,
  budgetPkr,
  familySize,
  language,
  accepted,
  onAcceptRevised,
  onAllowTopUp,
  onDismiss,
  isReplanning,
}: ReplanDiffPanelProps) {
  const t = UI_STRINGS[language];
  const effectiveBudget = Math.max(
    budgetPkr,
    replan.revisedPlan.finalCost + Math.max(0, replan.revisedPlan.budgetRemaining),
  );

  return (
    <section
      id="replan"
      className="rounded-xl border border-amber-300 bg-white overflow-hidden"
      aria-label="Midday change rain replan"
    >
      <div className="border-b border-amber-200 bg-amber-50/70 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CloudRain className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {replan.triggerTitle} · {replan.triggerTime}
              </h2>
              <p
                dir={replan.narrative.isRtl ? 'rtl' : 'ltr'}
                className={`mt-1 text-xs leading-relaxed text-slate-700 ${
                  language === 'Urdu'
                    ? 'font-rtl-urdu text-sm'
                    : language === 'Pashto'
                      ? 'font-rtl-pashto text-sm'
                      : ''
                }`}
              >
                {replan.narrative.summary}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[36px] text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            {t.replan.backToOriginal}
          </button>
        </div>

        {/* Before vs After Summary Strip */}
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-amber-200/80 pt-3.5 text-xs tabular-nums sm:grid-cols-4">
          <div>
            <span className="text-slate-600">{t.replan.originalCost}</span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
              {formatPkr(replan.originalPlan.finalCost)}
            </p>
          </div>
          <div>
            <span className="text-slate-600">{t.replan.revisedCost}</span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
              {formatPkr(replan.revisedPlan.finalCost)}
            </p>
          </div>
          <div>
            <span className="text-slate-600">{t.replan.costChange}</span>
            <p
              className={`mt-0.5 font-mono text-sm font-semibold ${
                replan.costDelta < 0
                  ? 'text-[#0F5C4D]'
                  : replan.costDelta > 0
                    ? 'text-amber-800'
                    : 'text-slate-800'
              }`}
            >
              {replan.costDelta === 0
                ? t.replan.noChange
                : `${replan.costDelta > 0 ? '+' : ''}${formatPkr(replan.costDelta)}`}
            </p>
          </div>
          <div>
            <span className="text-slate-600">{t.replan.budgetRemaining}</span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-[#0F5C4D]">
              {formatPkr(replan.budgetRemainingAfter)}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {/* Exact Change Ledger */}
        <div>
          <h3 dir={t.isRtl ? 'rtl' : 'ltr'} className="text-sm font-semibold text-slate-900">
            {t.replan.whatChanged}
          </h3>
          <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200">
            {replan.changes.map((c, idx) => (
              <li
                key={idx}
                className="flex flex-col gap-1.5 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-2.5">
                  {c.kind === 'preserved' && (
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
                  )}
                  {c.kind === 'dropped' && (
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700" aria-hidden="true" />
                  )}
                  {(c.kind === 'added' || c.kind === 'adjusted') && (
                    <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-800" aria-hidden="true" />
                  )}
                  <div>
                    <span className="font-semibold text-slate-900">{c.placeName}</span>
                    <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                    <span
                      className={`font-medium capitalize ${
                        c.kind === 'preserved'
                          ? 'text-[#0F5C4D]'
                          : c.kind === 'dropped'
                            ? 'text-red-700'
                            : 'text-amber-800'
                      }`}
                    >
                      {c.kind}
                    </span>
                    <p className="mt-0.5 text-slate-600">{c.reason}</p>
                  </div>
                </div>

                <div className="shrink-0 pl-6 font-mono text-[11px] text-slate-600 tabular-nums sm:pl-0 sm:text-right">
                  {c.beforeTime && c.afterTime && c.beforeTime !== c.afterTime
                    ? `${c.beforeTime} → ${c.afterTime}`
                    : c.afterTime ?? c.beforeTime}
                  {c.costDelta !== 0 && (
                    <span className="ml-2 font-semibold text-slate-800">
                      ({c.costDelta > 0 ? '+' : ''}
                      {formatPkr(c.costDelta)})
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Optional human top-up suggestion */}
        {replan.topUpSuggestion && (
          <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-700">
              <span className="font-semibold text-slate-900">
                Optional indoor upgrade: {replan.topUpSuggestion.placeName}
              </span>
              <p className="mt-0.5">{replan.topUpSuggestion.note}</p>
            </div>
            <button
              type="button"
              onClick={onAllowTopUp}
              disabled={isReplanning}
              className="min-h-[40px] shrink-0 rounded-lg border border-slate-900 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-900 hover:text-white whitespace-nowrap"
            >
              Add +{formatPkr(replan.topUpSuggestion.extraPkrNeeded)} & include
            </button>
          </div>
        )}

        {/* Revised Budget Bar */}
        <BudgetBar
          label={t.budgetBar.revisedLabel}
          language={language}
          budgetPkr={effectiveBudget}
          entryCost={replan.revisedPlan.totalEntryCost}
          foodRawCost={replan.revisedPlan.totalFoodRawCost}
          savings={replan.revisedPlan.totalSavings}
          finalCost={replan.revisedPlan.finalCost}
          transportEstimateLow={replan.revisedPlan.transportEstimateLow}
          transportEstimateHigh={replan.revisedPlan.transportEstimateHigh}
        />

        {/* Revised Timeline */}
        <div className="space-y-2">
          <h3 dir={t.isRtl ? 'rtl' : 'ltr'} className="text-sm font-semibold text-slate-900">
            {t.replan.revisedTimeline}
          </h3>
          {replan.revisedPlan.stops.map((stop) => (
            <TimelineCard key={`${stop.place.id}-${stop.status}`} stop={stop} familySize={familySize} />
          ))}
        </div>

        {/* Rejected afternoon candidates */}
        <div>
          <h3 dir={t.isRtl ? 'rtl' : 'ltr'} className="text-sm font-semibold text-slate-900">
            {t.replan.rejectedOptions} ({replan.rejectedCandidates.length})
          </h3>
          <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {replan.rejectedCandidates.map((r) => (
              <li key={r.placeId} className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs">
                <div className="font-semibold text-slate-900">{r.placeName}</div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  {r.zone} · {r.setting} · {r.walking} walking
                </div>
                <p className="mt-1 text-slate-600">{r.reason}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Approval gate for revised plan */}
        <div
          dir={t.isRtl ? 'rtl' : 'ltr'}
          className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs font-medium text-slate-700">
            {accepted ? t.replan.revisedApproved : replan.narrative.approvalPrompt}
          </p>
          <button
            type="button"
            onClick={onAcceptRevised}
            disabled={!replan.revisedPlan.withinBudget}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#0F5C4D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B463A] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 whitespace-nowrap shrink-0"
          >
            {accepted && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {!replan.revisedPlan.withinBudget
              ? t.plans.overBudgetDisabled
              : accepted
                ? t.replan.revisedApproved
                : t.replan.approveRevised}
          </button>
        </div>
      </div>
    </section>
  );
}

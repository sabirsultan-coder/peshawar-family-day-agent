import { formatPkr } from '../shared/data';
import { UI_STRINGS } from '../shared/i18n';
import type { LanguageCode } from '../shared/types';

interface BudgetBarProps {
  label?: string;
  language: LanguageCode;
  budgetPkr: number;
  entryCost: number;
  foodRawCost: number;
  savings: number;
  finalCost: number;
  transportEstimateLow?: number;
  transportEstimateHigh?: number;
}

export function BudgetBar({
  label,
  language,
  budgetPkr,
  entryCost,
  foodRawCost,
  savings,
  finalCost,
  transportEstimateLow = 0,
  transportEstimateHigh = 0,
}: BudgetBarProps) {
  const t = UI_STRINGS[language];
  const safeBudget = Math.max(budgetPkr, 1);
  const netFoodCost = Math.max(0, foodRawCost - savings);
  const entryPct = Math.min(100, (entryCost / safeBudget) * 100);
  const foodPct = Math.min(100 - entryPct, (netFoodCost / safeBudget) * 100);
  const savingsPct = Math.min(Math.max(0, 100 - entryPct - foodPct), (savings / safeBudget) * 100);
  const remaining = budgetPkr - finalCost;
  const overBudget = remaining < 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900">
          {label ?? t.budgetBar.label}
        </span>
        <span
          className={`font-mono text-sm font-semibold tabular-nums ${
            overBudget ? 'text-red-700' : 'text-[#0F5C4D]'
          }`}
        >
          {overBudget
            ? `${t.budgetBar.overBudgetBy} ${formatPkr(Math.abs(remaining))}`
            : `${formatPkr(remaining)} ${t.budgetBar.remaining}`}
        </span>
      </div>

      <div
        className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label={`Budget bar: ${formatPkr(finalCost)} used of ${formatPkr(budgetPkr)}`}
      >
        {entryPct > 0 && (
          <div
            className="h-full bg-slate-700 transition-transform duration-200"
            style={{ width: `${entryPct}%` }}
            title={`${t.budgetBar.entry}: ${formatPkr(entryCost)}`}
          />
        )}
        {foodPct > 0 && (
          <div
            className={`h-full transition-transform duration-200 ${
              overBudget ? 'bg-red-600' : 'bg-[#0F5C4D]'
            }`}
            style={{ width: `${foodPct}%` }}
            title={`${t.budgetBar.food}: ${formatPkr(netFoodCost)}`}
          />
        )}
        {savingsPct > 0 && !overBudget && (
          <div
            className="h-full bg-amber-300/90 transition-transform duration-200"
            style={{ width: `${savingsPct}%` }}
            title={`${t.budgetBar.saved}: ${formatPkr(savings)}`}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-700" aria-hidden="true" />
          {t.budgetBar.entry} {formatPkr(entryCost)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`h-2.5 w-2.5 rounded-sm ${overBudget ? 'bg-red-600' : 'bg-[#0F5C4D]'}`}
            aria-hidden="true"
          />
          {t.budgetBar.food} {formatPkr(netFoodCost)}
        </span>
        {savings > 0 && (
          <span className="inline-flex items-center gap-1.5 text-amber-800">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-300" aria-hidden="true" />
            {t.budgetBar.saved} {formatPkr(savings)}
          </span>
        )}
        <span className="ml-auto font-mono text-slate-800">
          {formatPkr(finalCost)} / {formatPkr(budgetPkr)}
        </span>
      </div>

      <p className="text-[11px] text-slate-500 tabular-nums">
        {t.budgetBar.transportExcluded}
        {transportEstimateHigh > 0
          ? ` — est. ${formatPkr(transportEstimateLow)}–${formatPkr(transportEstimateHigh)} local car / ride-hail`
          : ''}
        .
      </p>
    </div>
  );
}

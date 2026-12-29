import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Database, AlertTriangle } from 'lucide-react';
import { UI_STRINGS } from '../shared/i18n';
import type { AgentTraceStep, LanguageCode } from '../shared/types';

interface ReasoningPanelProps {
  title?: string;
  language: LanguageCode;
  steps: AgentTraceStep[];
  narrativeSource?: 'gemini' | 'verified-local';
  geminiError?: string;
  defaultExpanded?: boolean;
}

export function ReasoningPanel({
  title,
  language,
  steps,
  narrativeSource,
  geminiError,
  defaultExpanded = false,
}: ReasoningPanelProps) {
  const t = UI_STRINGS[language];
  const [openStepIds, setOpenStepIds] = useState<Set<string>>(() =>
    defaultExpanded
      ? new Set(steps.map((s) => s.id))
      : new Set([steps[1]?.id, steps[2]?.id].filter(Boolean) as string[]),
  );
  const [allExpanded, setAllExpanded] = useState(defaultExpanded);

  const toggleStep = (id: string) => {
    setOpenStepIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (allExpanded) {
      setOpenStepIds(new Set());
      setAllExpanded(false);
    } else {
      setOpenStepIds(new Set(steps.map((s) => s.id)));
      setAllExpanded(true);
    }
  };

  return (
    <section
      id="reasoning"
      className="rounded-xl border border-slate-200 bg-white"
      aria-label={title ?? t.reasoning.title}
    >
      <div
        dir={t.isRtl ? 'rtl' : 'ltr'}
        className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6"
      >
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title ?? t.reasoning.title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {steps.length} {t.reasoning.stepsMeta}
            {narrativeSource === 'gemini' ? ' · Gemini' : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="min-h-[36px] text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          {allExpanded ? t.reasoning.collapseAll : t.reasoning.inspectAll}
        </button>
      </div>

      {geminiError && (
        <div className="mx-5 mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 sm:mx-6">
          Live narration is temporarily unavailable. Showing verified step-by-step reasoning below.
        </div>
      )}

      <ol className="divide-y divide-slate-100">
        {steps.map((step) => {
          const isOpen = openStepIds.has(step.id);
          const isDataSource =
            step.sourceName === 'Places Catalog' || step.sourceName === 'Offers Ledger';
          return (
            <li key={step.id} className="px-5 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={() => toggleStep(step.id)}
                className="flex w-full items-start justify-between gap-3 text-left min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D] rounded-md"
                aria-expanded={isOpen}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                      step.status === 'warning'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#0F5C4D]/10 text-[#0F5C4D]'
                    }`}
                  >
                    {step.status === 'warning' ? (
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-slate-900">
                        {step.stepNumber}. {step.title}
                      </span>
                      <span className="text-xs text-slate-400" aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                        {isDataSource && <Database className="h-3 w-3 text-[#0F5C4D]" aria-hidden="true" />}
                        {step.sourceName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{step.summary}</p>
                  </div>
                </div>

                <span className="mt-1 shrink-0 text-slate-400">
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
              </button>

              {isOpen && (
                <div className="mt-3 ml-9 space-y-2.5 pb-1">
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {step.details.map((line, i) => (
                      <li key={i} className="leading-relaxed">
                        <span className="text-slate-400 mr-1.5" aria-hidden="true">—</span>
                        {line}
                      </li>
                    ))}
                  </ul>
                  {step.samplePayload && (
                    <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-700">
                      {JSON.stringify(step.samplePayload, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

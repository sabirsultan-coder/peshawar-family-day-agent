import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Copy, Printer, RotateCcw } from 'lucide-react';
import { Header } from './components/Header';
import { PlanComparison } from './components/PlanComparison';
import { PlannerForm } from './components/PlannerForm';
import { ReasoningPanel } from './components/ReasoningPanel';
import { ReplanDiffPanel } from './components/ReplanDiffPanel';
import { SourcesLedger } from './components/SourcesLedger';
import { HERO_IMAGE } from './lib/images';
import { buildLocalNarrative } from './shared/agentEngine';
import { TEST_SCENARIO_INPUT, formatPkr } from './shared/data';
import { UI_STRINGS } from './shared/i18n';
import type { AgentNarrative, LanguageCode, PlannerInput, PlanningResponse, ReplanResult } from './shared/types';

function toFriendlyError(err: unknown, fallback: string): string {
  if (!(err instanceof Error)) return fallback;
  const msg = err.message.toLowerCase();
  if (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('load failed') ||
    msg.includes('fetch')
  ) {
    return fallback;
  }
  return err.message || fallback;
}

export default function App() {
  const [input, setInput] = useState<PlannerInput>(TEST_SCENARIO_INPUT);
  const [result, setResult] = useState<PlanningResponse | null>(null);
  const [replan, setReplan] = useState<ReplanResult | null>(null);
  const [approvedPlanId, setApprovedPlanId] = useState<'plan-a' | 'plan-b' | null>(null);
  const [replanAccepted, setReplanAccepted] = useState(false);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isReplanning, setIsReplanning] = useState(false);
  const [errorState, setErrorState] = useState<{ kind: 'plan' | 'replan'; message: string; planId?: 'plan-a' | 'plan-b' } | null>(null);
  const [copied, setCopied] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const planSeqRef = useRef(0);
  const replanSeqRef = useRef(0);

  const t = UI_STRINGS[input.language];

  const enrichNarrationInBackground = useCallback(
    async (
      mode: 'plan' | 'replan',
      seq: number,
      payload: PlannerInput,
      extra?: { planId?: 'plan-a' | 'plan-b'; allowBudgetTopUp?: boolean },
    ) => {
      try {
        const res = await fetch('/api/agent/narrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode,
            input: payload,
            planId: extra?.planId,
            allowBudgetTopUp: extra?.allowBudgetTopUp,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { narrative?: AgentNarrative | null; status?: string };
        if (!data.narrative) return;
        if (mode === 'plan' && seq === planSeqRef.current) {
          setResult((prev) => (prev ? { ...prev, narrative: data.narrative! } : prev));
        } else if (mode === 'replan' && seq === replanSeqRef.current) {
          setReplan((prev) => (prev ? { ...prev, narrative: data.narrative! } : prev));
        }
      } catch {
        // Optional narrative enhancement — never disrupt verified plan display
      }
    },
    [],
  );

  const runPlan = useCallback(async (payload: PlannerInput) => {
    const seq = ++planSeqRef.current;
    setIsPlanning(true);
    setErrorState(null);
    setReplan(null);
    setReplanAccepted(false);
    setApprovedPlanId(null);
    const localStrings = UI_STRINGS[payload.language];

    try {
      const res = await fetch('/api/agent/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : localStrings.replan.retryPlanError);
      }
      if (seq !== planSeqRef.current) return;
      setResult(data as PlanningResponse);
      // Optionally upgrade narrative in background via server-side Gemini without delaying the plan
      void enrichNarrationInBackground('plan', seq, payload);
    } catch (err) {
      if (seq !== planSeqRef.current) return;
      setErrorState({
        kind: 'plan',
        message: toFriendlyError(err, localStrings.replan.retryPlanError),
      });
    } finally {
      if (seq === planSeqRef.current) {
        setIsPlanning(false);
      }
    }
  }, [enrichNarrationInBackground]);

  // Load the default test scenario (upcoming Saturday) on mount
  useEffect(() => {
    void runPlan(TEST_SCENARIO_INPUT);
  }, [runPlan]);

  // Apply language switch IMMEDIATELY across headings, greetings, form, and narrative without clicking Plan
  const handleLanguageChange = (lang: LanguageCode) => {
    const nextInput = { ...input, language: lang };
    setInput(nextInput);

    if (result) {
      const rec = result.recommendedPlanId
        ? result.plans.find((p) => p.id === result.recommendedPlanId) ?? null
        : null;
      const alt = rec ? result.plans.find((p) => p.id !== rec.id) ?? null : null;
      setResult({
        ...result,
        input: { ...result.input, language: lang },
        narrative: buildLocalNarrative(nextInput, rec, alt),
      });
    }

    if (replan) {
      const ls = UI_STRINGS[lang];
      setReplan({
        ...replan,
        narrative: {
          ...replan.narrative,
          greeting: ls.replan.whatChanged,
          summary:
            lang === 'Urdu'
              ? `بارش اور اگلے مقام کی جلدی بندش کے بعد صبح کے مکمل مقامات محفوظ رکھ کر انڈور دوپہر دوبارہ ترتیب دی گئی ہے۔ نیا خرچ ${formatPkr(replan.revisedPlan.finalCost)} اور باقی بجٹ ${formatPkr(replan.budgetRemainingAfter)} ہے۔`
              : lang === 'Pashto'
                ? `د باران او ژر تړل کېدو وروسته د سهار بشپړ تمځایونه خوندي ساتل شوي او ماسپښین د سرپټو ځایونو سره بیا جوړ شوی دی. نوی لګښت ${formatPkr(replan.revisedPlan.finalCost)} دی.`
                : lang === 'Roman Urdu'
                  ? `Barish aur early closure ke baad completed morning stops mehfooz rakh kar dopahar indoor options se rebuild ki gayi hai. Revised cost ${formatPkr(replan.revisedPlan.finalCost)} hai.`
                  : `Rain started at ${replan.triggerTime} and the next venue closed early. Completed morning stops are locked and the afternoon is rebuilt indoors at ${formatPkr(replan.revisedPlan.finalCost)}.`,
          approvalPrompt: ls.plans.promptLabel,
          isRtl: ls.isRtl,
        },
      });
    }
  };

  // Test Scenario resets ALL fields including English, upcoming Saturday, traditional food, 10:00 start
  const handleRunTestScenario = () => {
    const resetInput: PlannerInput = { ...TEST_SCENARIO_INPUT };
    setInput(resetInput);
    void runPlan(resetInput);
    document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleTriggerMiddayChange = async (
    planId?: 'plan-a' | 'plan-b',
    allowBudgetTopUp = false,
  ) => {
    if (!result) return;
    const seq = ++replanSeqRef.current;
    setIsReplanning(true);
    setErrorState(null);
    setReplanAccepted(false);
    const localStrings = UI_STRINGS[input.language];
    const targetPlanId = planId ?? approvedPlanId ?? result.recommendedPlanId ?? 'plan-a';
    const replanInput = { ...result.input, language: input.language };

    try {
      const res = await fetch('/api/agent/replan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: replanInput,
          planId: targetPlanId,
          allowBudgetTopUp,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : localStrings.replan.retryReplanError);
      }
      if (seq !== replanSeqRef.current) return;
      setReplan(data as ReplanResult);
      void enrichNarrationInBackground('replan', seq, replanInput, {
        planId: targetPlanId,
        allowBudgetTopUp,
      });
      setTimeout(() => {
        document.getElementById('replan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err) {
      if (seq !== replanSeqRef.current) return;
      setErrorState({
        kind: 'replan',
        planId: targetPlanId,
        message: toFriendlyError(err, localStrings.replan.retryReplanError),
      });
    } finally {
      if (seq === replanSeqRef.current) {
        setIsReplanning(false);
      }
    }
  };

  const handleCopySummary = () => {
    const plan =
      replan?.revisedPlan ??
      (approvedPlanId && result ? result.plans.find((p) => p.id === approvedPlanId) : null);
    if (!plan) return;
    const lines = [
      `Peshawar Family Day Itinerary — ${plan.label}`,
      `Date: ${result?.tripDayLabel ?? input.tripDate} | Family: ${input.familySize} (${input.childrenCount} children) | Mobility: ${input.grandparentMobility}`,
      '',
      ...plan.stops.map(
        (s) =>
          `${s.order}. ${s.arrivalTime}–${s.departureTime} ${s.place.name} (${s.place.zone}, ${s.place.setting}) — ${s.netCost === 0 ? 'Free' : formatPkr(s.netCost)}`,
      ),
      '',
      `Venue Total: ${formatPkr(plan.finalCost)} | Savings: ${formatPkr(plan.totalSavings)} | Budget left: ${formatPkr(plan.budgetRemaining)}`,
      `Transport: Excluded from venue total (est. ${formatPkr(plan.transportEstimateLow)}–${formatPkr(plan.transportEstimateHigh)} local car / ride-hail)`,
    ];
    void navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const heroGreeting = result?.narrative.greeting ?? t.hero.greeting;
  const heroSummary = result?.narrative.summary ?? t.hero.subtitle;
  const heroNote = result?.narrative.recommendationNote ?? '';
  const heroIsRtl = t.isRtl;

  const approvedSummary =
    replan && replanAccepted
      ? replan.revisedPlan
      : approvedPlanId && result
        ? result.plans.find((p) => p.id === approvedPlanId) ?? null
        : null;

  return (
    <div id="top" className="min-h-screen bg-[#F8F9FA] text-slate-900">
      <Header
        language={input.language}
        onRunTestScenario={handleRunTestScenario}
        isPlanning={isPlanning}
      />

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        {/* Hero Band */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <p
                  dir={heroIsRtl ? 'rtl' : 'ltr'}
                  className="text-xs font-medium text-[#0F5C4D]"
                >
                  {t.hero.eyebrow}
                </p>

                <h1
                  dir={heroIsRtl ? 'rtl' : 'ltr'}
                  className={`mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl ${
                    input.language === 'Urdu'
                      ? 'font-rtl-urdu leading-[2.0] text-2xl sm:text-[1.75rem]'
                      : input.language === 'Pashto'
                        ? 'font-rtl-pashto leading-[1.8]'
                        : 'leading-tight'
                  }`}
                >
                  {heroGreeting}
                </h1>

                <p
                  dir={heroIsRtl ? 'rtl' : 'ltr'}
                  className={`mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 ${
                    input.language === 'Urdu'
                      ? 'font-rtl-urdu'
                      : input.language === 'Pashto'
                        ? 'font-rtl-pashto'
                        : ''
                  }`}
                >
                  {heroSummary}
                </p>

                {heroNote && (
                  <p
                    dir={heroIsRtl ? 'rtl' : 'ltr'}
                    className={`mt-2.5 max-w-2xl text-sm font-medium ${
                      result?.noPlanFits ? 'text-red-700' : 'text-slate-800'
                    } ${
                      input.language === 'Urdu'
                        ? 'font-rtl-urdu'
                        : input.language === 'Pashto'
                          ? 'font-rtl-pashto'
                          : ''
                    }`}
                  >
                    {heroNote}
                  </p>
                )}
              </div>

              <div
                dir={heroIsRtl ? 'rtl' : 'ltr'}
                className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 tabular-nums"
              >
                <span>{t.hero.venuesCount}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span>{t.hero.offersCount}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span>{t.hero.languagesCount}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span>{t.hero.approvalGate}</span>
              </div>
            </div>

            <div className="relative min-h-[210px] bg-slate-100 lg:col-span-5 lg:min-h-full">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Peshawar Museum red-brick facade and sunlit gardens"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-end bg-gradient-to-br from-[#0F5C4D] to-slate-800 p-6 text-white">
                  <span className="font-display text-xl font-semibold">Peshawar Heritage</span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent p-4">
                <p className="text-xs font-medium text-white">
                  Peshawar Museum, Saddar · Indoor, low walking, family friendly
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Approved Itinerary Confirmation Banner */}
        {approvedSummary && (
          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#0F5C4D]/35 bg-emerald-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {t.plans.finalised}: {approvedSummary.label}
                </p>
                <p className="mt-0.5 text-xs text-slate-700 tabular-nums">
                  {approvedSummary.stops.length} stops · {t.plans.finalCost}{' '}
                  {formatPkr(approvedSummary.finalCost)} · {t.plans.budgetLeft}{' '}
                  {formatPkr(approvedSummary.budgetRemaining)} · {t.plans.transportNote}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 no-print shrink-0">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copied ? t.actions.copied : t.actions.copyItinerary}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                {t.actions.print}
              </button>
            </div>
          </div>
        )}

        {/* Friendly error banner with one-click retry (never raw Failed to fetch) */}
        {errorState && (
          <div
            dir={t.isRtl ? 'rtl' : 'ltr'}
            className="mt-5 flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{errorState.message}</span>
            <button
              type="button"
              onClick={() => {
                if (errorState.kind === 'replan') {
                  void handleTriggerMiddayChange(errorState.planId, false);
                } else {
                  void runPlan(input);
                }
              }}
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-amber-400 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t.replan.retryButton}
            </button>
          </div>
        )}

        {/* Main 2-column responsive workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-20 no-print">
            <PlannerForm
              value={input}
              onChange={setInput}
              onLanguageChange={handleLanguageChange}
              onSubmit={(nextInput) => void runPlan(nextInput)}
              onRunTestScenario={handleRunTestScenario}
              onTriggerMiddayChange={() => void handleTriggerMiddayChange()}
              hasPlan={Boolean(result)}
              isPlanning={isPlanning}
              isReplanning={isReplanning}
            />
          </div>

          <div className="space-y-6 lg:col-span-8">
            {isPlanning && !result && (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                {t.form.planningButton}
              </div>
            )}

            {replan && (
              <ReplanDiffPanel
                replan={replan}
                budgetPkr={result?.input.budgetPkr ?? input.budgetPkr}
                familySize={result?.input.familySize ?? input.familySize}
                language={input.language}
                accepted={replanAccepted}
                onAcceptRevised={() => setReplanAccepted(true)}
                onAllowTopUp={() =>
                  void handleTriggerMiddayChange(replan.originalPlan.id, true)
                }
                onDismiss={() => setReplan(null)}
                isReplanning={isReplanning}
              />
            )}

            {result && (
              <>
                <ReasoningPanel
                  title={replan ? t.reasoning.replanTitle : t.reasoning.title}
                  language={input.language}
                  steps={replan ? replan.trace : result.trace}
                  narrativeSource={replan ? replan.narrative.source : result.narrative.source}
                  geminiError={replan ? replan.geminiError : result.geminiError}
                />

                <PlanComparison
                  plans={result.plans}
                  recommendedPlanId={result.recommendedPlanId}
                  noPlanFits={result.noPlanFits}
                  budgetPkr={result.input.budgetPkr}
                  familySize={result.input.familySize}
                  language={input.language}
                  approvedPlanId={approvedPlanId}
                  onApprove={(id) => {
                    const target = result.plans.find((p) => p.id === id);
                    if (!target || !target.withinBudget || result.noPlanFits) return;
                    setApprovedPlanId(id);
                    setReplan(null);
                    setReplanAccepted(false);
                  }}
                  onSelectForReplan={(id) => void handleTriggerMiddayChange(id, false)}
                  isReplanning={isReplanning}
                />

                <SourcesLedger
                  language={input.language}
                  offerChecks={result.offerLedgerChecks}
                  rejections={replan ? [...result.rejections, ...replan.rejectedCandidates] : result.rejections}
                  tripDate={result.input.tripDate}
                />
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 no-print">
        Peshawar Family Day Agent · GDG BuildSprint Category 4 Local Experiences · Mock venues, offers, and travel times only
      </footer>
    </div>
  );
}

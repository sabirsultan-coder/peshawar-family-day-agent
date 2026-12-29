import { UI_STRINGS } from '../shared/i18n';
import type { LanguageCode } from '../shared/types';

interface HeaderProps {
  language: LanguageCode;
  onRunTestScenario: () => void;
  isPlanning: boolean;
}

export function Header({ language, onRunTestScenario, isPlanning }: HeaderProps) {
  const t = UI_STRINGS[language];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6">
        <a
          href="#top"
          className="font-display text-base font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg"
        >
          Peshawar Family Day Agent
        </a>

        <nav
          dir={t.isRtl ? 'rtl' : 'ltr'}
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
        >
          <a href="#planner" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
            {t.nav.planner}
          </a>
          <a href="#reasoning" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
            {t.nav.reasoning}
          </a>
          <a href="#plans" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
            {t.nav.plans}
          </a>
          <a href="#sources" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
            {t.nav.sources}
          </a>
        </nav>

        <button
          type="button"
          onClick={onRunTestScenario}
          disabled={isPlanning}
          className="min-h-[40px] rounded-lg bg-[#0F5C4D] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B463A] disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D] focus-visible:ring-offset-2 sm:px-4 sm:text-sm"
        >
          {t.nav.testScenario}
        </button>
      </div>
    </header>
  );
}

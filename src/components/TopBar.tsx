import type { NavTab } from '../types/gga';

interface TopBarProps {
  readonly activeTab: NavTab;
  readonly onSelectTab: (tab: NavTab) => void;
  readonly onOpenBudgetPlanner: () => void;
  readonly savedPaperCount: number;
}

const NAV_ITEMS: readonly { readonly id: NavTab; readonly label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'research', label: 'Research' },
  { id: 'models', label: 'Models' },
  { id: 'strategy', label: 'Strategy' },
  { id: 'audit', label: 'Audit' },
];

export function TopBar({ activeTab, onSelectTab, onOpenBudgetPlanner, savedPaperCount }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-[#E2DFD7]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="font-display text-xl font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#1D4ED8] transition-colors"
        >
          GGA Dossier
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const suffix = item.id === 'research' && savedPaperCount > 0 ? ` (${savedPaperCount})` : '';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#1D4ED8] text-[#141413]'
                    : 'border-transparent text-[#57534E] hover:text-[#141413] hover:border-[#CCC8BE]'
                }`}
              >
                {item.label}
                {suffix && (
                  <span className="ml-1 font-mono text-xs tabular-nums text-[#1D4ED8]">
                    {savedPaperCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBudgetPlanner}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Budget Planner
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row — keeps aggregate sticky height well below 15% */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#E2DFD7] px-2 flex items-center justify-between overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`px-3 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-[#1D4ED8] text-[#141413]'
                  : 'border-transparent text-[#57534E]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

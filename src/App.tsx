import { useEffect, useState } from 'react';
import { AuditView } from './components/AuditView';
import { ModelsView } from './components/ModelsView';
import { OverviewView } from './components/OverviewView';
import { ResearchView } from './components/ResearchView';
import { StrategyView } from './components/StrategyView';
import { TopBar } from './components/TopBar';
import { COMPETITION_FACTS } from './data/competition';
import { OPEN_WEIGHT_MODELS } from './data/models';
import { RESEARCH_PAPERS } from './data/papers';
import type { NavTab, Quantization, StackConfiguration } from './types/gga';

const STORAGE_SAVED_PAPERS = 'gga_dossier_saved_papers_v1';
const STORAGE_MILESTONES = 'gga_dossier_milestones_v1';
const STORAGE_CONFIG = 'gga_dossier_stack_config_v1';

const DEFAULT_CONFIG: StackConfiguration = {
  system2Id: 'gemma-4-26b-moe',
  system1Id: 'nitrogen-500m',
  quantization: 'FP8',
  engine: 'sglang',
  historyFrames: 3,
  outputTokens: 48,
  speculativeDecoding: true,
  prefixCaching: true,
};

function readStringSet(key: string): Set<string> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return new Set(parsed);
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
}

function readStackConfig(): StackConfiguration {
  try {
    const raw = window.localStorage.getItem(STORAGE_CONFIG);
    if (!raw) return DEFAULT_CONFIG;
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && 'system2Id' in parsed) {
      return { ...DEFAULT_CONFIG, ...(parsed as Partial<StackConfiguration>) };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_CONFIG;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [savedPaperIds, setSavedPaperIds] = useState<Set<string>>(() =>
    readStringSet(STORAGE_SAVED_PAPERS)
  );
  const [completedMilestones, setCompletedMilestones] = useState<Set<string>>(() =>
    readStringSet(STORAGE_MILESTONES)
  );
  const [stackConfig, setStackConfig] = useState<StackConfiguration>(() => readStackConfig());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED_PAPERS, JSON.stringify([...savedPaperIds]));
    } catch {
      // ignore storage errors
    }
  }, [savedPaperIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_MILESTONES, JSON.stringify([...completedMilestones]));
    } catch {
      // ignore storage errors
    }
  }, [completedMilestones]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CONFIG, JSON.stringify(stackConfig));
    } catch {
      // ignore storage errors
    }
  }, [stackConfig]);

  const handleTogglePaper = (paperId: string) => {
    setSavedPaperIds((prev) => {
      const next = new Set(prev);
      if (next.has(paperId)) {
        next.delete(paperId);
      } else {
        next.add(paperId);
      }
      return next;
    });
  };

  const handleToggleMilestone = (id: string) => {
    setCompletedMilestones((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleAssignSystem2 = (modelId: string, quant: Quantization) => {
    setStackConfig((prev) => ({
      ...prev,
      system2Id: modelId,
      quantization: quant,
    }));
  };

  const handleAssignSystem1 = (modelId: string) => {
    setStackConfig((prev) => ({
      ...prev,
      system1Id: prev.system1Id === modelId ? 'none' : modelId,
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#141413]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenBudgetPlanner={() => {
          setActiveTab('strategy');
          window.setTimeout(() => {
            document.getElementById('budget-simulator')?.scrollIntoView({ behavior: 'smooth' });
          }, 50);
        }}
        savedPaperCount={savedPaperIds.size}
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {activeTab === 'overview' && (
          <OverviewView
            onNavigate={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            paperCount={RESEARCH_PAPERS.length}
            modelCount={OPEN_WEIGHT_MODELS.length}
          />
        )}

        {activeTab === 'research' && (
          <ResearchView
            savedPaperIds={savedPaperIds}
            onToggleSave={handleTogglePaper}
          />
        )}

        {activeTab === 'models' && (
          <ModelsView
            selectedSystem2Id={stackConfig.system2Id}
            selectedSystem1Id={stackConfig.system1Id}
            onAssignSystem2={handleAssignSystem2}
            onAssignSystem1={handleAssignSystem1}
          />
        )}

        {activeTab === 'strategy' && (
          <StrategyView
            config={stackConfig}
            onChangeConfig={setStackConfig}
            completedMilestones={completedMilestones}
            onToggleMilestone={handleToggleMilestone}
            savedPaperIds={savedPaperIds}
          />
        )}

        {activeTab === 'audit' && <AuditView />}
      </main>

      <footer className="border-t border-[#E2DFD7] py-6 px-4 sm:px-6 text-xs text-[#78716C]">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            GGA Dossier · Research playbook for {COMPETITION_FACTS.name} ({COMPETITION_FACTS.host})
          </span>
          <span>
            Hardware estimates assume single {COMPETITION_FACTS.gpuName} ({COMPETITION_FACTS.gpuVramGB} GB)
          </span>
        </div>
      </footer>
    </div>
  );
}

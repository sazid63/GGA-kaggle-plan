export type NavTab = 'overview' | 'research' | 'models' | 'strategy' | 'audit';

export type PaperPillar =
  | 'End-to-End VLA'
  | 'World Models & MCTS'
  | 'Computer-Use & Grounding'
  | 'Continual & Test-Time'
  | 'Latency & RL Training';

export type ImplementationEffort = 'Low' | 'Medium' | 'High';

export interface ResearchPaper {
  readonly id: string;
  readonly indexCode: string;
  readonly title: string;
  readonly authors: string;
  readonly venue: string;
  readonly year: number;
  readonly identifier: string;
  readonly url: string;
  readonly pillar: PaperPillar;
  readonly relevanceScore: 1 | 2 | 3 | 4 | 5;
  readonly effort: ImplementationEffort;
  readonly openSource: string;
  readonly summary: string;
  readonly whyItMattersForGGA: string;
  readonly implementationTakeaway: string;
  readonly tags: readonly string[];
}

export type Quantization = 'BF16' | 'FP8' | 'INT4';

export type ModelRole = 'System-2 Strategist' | 'System-1 Reflex' | 'Dual-Mode';

export interface OpenWeightModel {
  readonly id: string;
  readonly name: string;
  readonly provider: string;
  readonly license: string;
  readonly totalParamsB: number;
  readonly activeParamsB: number;
  readonly visionOverheadGB: number;
  readonly kvPerFrameMB: number;
  readonly contextWindowK: number;
  readonly architecture: 'Dense' | 'MoE' | 'DiT';
  readonly role: ModelRole;
  readonly baseTtftMsBF16: number;
  readonly baseDecodeMsPerTokBF16: number;
  readonly strengths: readonly string[];
  readonly caveats: readonly string[];
  readonly recommendedQuant: Quantization;
  readonly defaultServingNote: string;
}

export type ServingEngine = 'transformers' | 'vllm' | 'sglang';

export type FeasibilityStatus = 'Comfortable' | 'Tight' | 'Exceeds 96 GB';

export interface StackConfiguration {
  readonly system2Id: string;
  readonly system1Id: string | 'none';
  readonly quantization: Quantization;
  readonly engine: ServingEngine;
  readonly historyFrames: number;
  readonly outputTokens: number;
  readonly speculativeDecoding: boolean;
  readonly prefixCaching: boolean;
}

export interface BudgetEstimate {
  readonly totalVramGB: number;
  readonly system2WeightsGB: number;
  readonly system1WeightsGB: number;
  readonly visionBufferGB: number;
  readonly kvCacheGB: number;
  readonly runtimeOverheadGB: number;
  readonly headroomGB: number;
  readonly feasibility: FeasibilityStatus;
  readonly system2LatencyMs: number;
  readonly system1LatencyMs: number;
  readonly effectiveActionCadenceMs: number;
  readonly meets200msBudget: boolean;
  readonly missedTicksPerSecond: number;
  readonly bottlenecks: readonly string[];
}

export interface LeaderboardEntry {
  readonly rank: number;
  readonly competitor: string;
  readonly score: number | null;
  readonly tier: 'Gold Zone' | 'Top Contender';
  readonly note: string;
}

export interface ProtocolField {
  readonly field: string;
  readonly type: string;
  readonly description: string;
}

export interface StrategyBlueprint {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly expectedLatency: string;
  readonly vramFootprint: string;
  readonly estimatedCeiling: string;
  readonly summary: string;
  readonly components: readonly string[];
  readonly tradeoffs: readonly string[];
  readonly recommendedPreset: StackConfiguration;
}

export interface RoadmapMilestone {
  readonly id: string;
  readonly phase: string;
  readonly title: string;
  readonly targetWindow: string;
  readonly impact: 'High' | 'Medium';
  readonly description: string;
  readonly deliverable: string;
}

export type AuditSeverity = 'Critical' | 'High' | 'Medium' | 'Good';

export interface AuditFinding {
  readonly id: string;
  readonly severity: AuditSeverity;
  readonly category: 'Offline Safety' | 'Protocol' | 'Latency' | 'Memory' | 'Resilience' | 'Action Space';
  readonly title: string;
  readonly detail: string;
  readonly recommendation: string;
}

export interface AuditReport {
  readonly readinessLevel: 'Ready for Dry Run' | 'Needs Latency Tuning' | 'Submission Blocked';
  readonly passedChecks: number;
  readonly totalChecks: number;
  readonly detectedModelHint: string;
  readonly detectedEngine: string;
  readonly findings: readonly AuditFinding[];
}

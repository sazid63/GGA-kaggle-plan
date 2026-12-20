import { useState } from 'react';
import { AlertTriangle, CheckCircle2, FileCode2, ShieldAlert } from 'lucide-react';
import { STARTER_BASELINE_CODE } from '../data/competition';
import { auditAgentCode } from '../lib/auditAgent';
import type { AuditReport, AuditSeverity } from '../types/gga';

const SEVERITY_STYLES: Record<AuditSeverity, string> = {
  Critical: 'text-[#991B1B]',
  High: 'text-[#9A3412]',
  Medium: 'text-[#92400E]',
  Good: 'text-[#14532D]',
};

export function AuditView() {
  const [code, setCode] = useState('');
  const [report, setReport] = useState<AuditReport | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleRunAudit = () => {
    if (!code.trim()) {
      setValidationError('Paste your agent.py source code or load the starter baseline first.');
      setReport(null);
      return;
    }
    setValidationError(null);
    setReport(auditAgentCode(code));
  };

  const handleLoadSample = () => {
    setCode(STARTER_BASELINE_CODE);
    setValidationError(null);
    setReport(auditAgentCode(STARTER_BASELINE_CODE));
  };

  return (
    <div className="space-y-10">
      <section className="space-y-3 border-b border-[#E2DFD7] pb-8">
        <p className="text-xs font-medium text-[#57534E]">
          100% local static analysis · Zero network uploads · Safe for private submissions
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#141413]">
          Submission readiness audit
        </h1>
        <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-[68ch]">
          Because no temporary Kaggle token was attached in your message, we could not inspect your
          remote notebook directly. For credential security, keep secret tokens out of web forms
          and paste your latest <span className="font-mono text-[#141413]">agent.py</span> below to
          check offline safety, 200 ms latency risks, protocol usage, and continual memory hygiene.
        </p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Editor panel */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="agent-code-input" className="text-sm font-medium text-[#141413]">
              Paste agent.py source
            </label>
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Load starter baseline</span>
            </button>
          </div>

          <textarea
            id="agent-code-input"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (validationError) setValidationError(null);
            }}
            spellCheck={false}
            rows={18}
            placeholder="Paste your Python Agent class here (e.g. from gga.protocol import NAMED_KEYS)..."
            className="w-full p-4 font-mono text-xs leading-relaxed bg-white border border-[#CCC8BE] rounded-lg text-[#141413] placeholder:text-[#78716C] focus:border-[#1D4ED8] focus:outline-none"
          />

          {validationError && (
            <p role="alert" className="text-xs font-medium text-[#991B1B]">
              {validationError}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRunAudit}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Run static audit
            </button>
            {code && (
              <button
                type="button"
                onClick={() => {
                  setCode('');
                  setReport(null);
                  setValidationError(null);
                }}
                className="px-4 py-2.5 text-sm font-medium text-[#57534E] bg-white border border-[#CCC8BE] rounded-md hover:text-[#141413] transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Report panel */}
        <div className="lg:col-span-6">
          {!report ? (
            <div className="bg-white border border-[#E2DFD7] rounded-lg p-8 space-y-3">
              <h2 className="font-display text-xl font-medium text-[#141413]">
                Ready to inspect 8 critical dimensions
              </h2>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Paste your code on the left or click &ldquo;Load starter baseline&rdquo; to see how
                the public Gemma 4 31B Transformers starter scores against GGA&apos;s real-time
                constraints.
              </p>
              <ul className="pt-2 space-y-1.5 text-xs text-[#57534E] list-disc pl-4">
                <li>Offline network safety &amp; local_files_only hygiene</li>
                <li>Inference engine latency (Transformers vs. SGLang / vLLM)</li>
                <li>Observation usage (obs.image, obs.info, obs.frames, obs.last_action)</li>
                <li>NAMED_KEYS validation &amp; multi-step sequence macros</li>
                <li>Cross-episode memory, exception recovery &amp; stuck-screen detection</li>
              </ul>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="bg-white border border-[#E2DFD7] rounded-lg p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {report.readinessLevel === 'Submission Blocked' ? (
                      <ShieldAlert className="w-5 h-5 text-[#991B1B]" aria-hidden="true" />
                    ) : report.readinessLevel === 'Needs Latency Tuning' ? (
                      <AlertTriangle className="w-5 h-5 text-[#92400E]" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-[#14532D]" aria-hidden="true" />
                    )}
                    <h2 className="font-display text-2xl font-medium text-[#141413]">
                      {report.readinessLevel}
                    </h2>
                  </div>
                  <span className="font-mono text-sm tabular-nums text-[#141413]">
                    {report.passedChecks}/{report.totalChecks} checks passed
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#E2DFD7] text-xs">
                  <div>
                    <span className="text-[#78716C]">Detected model</span>
                    <p className="mt-0.5 font-mono text-[#141413]">{report.detectedModelHint}</p>
                  </div>
                  <div>
                    <span className="text-[#78716C]">Detected engine</span>
                    <p className="mt-0.5 font-mono text-[#141413]">{report.detectedEngine}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#E2DFD7] rounded-lg divide-y divide-[#E2DFD7]">
                {report.findings.map((finding) => (
                  <article key={finding.id} className="p-5 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`font-semibold ${SEVERITY_STYLES[finding.severity]}`}>
                        {finding.severity}
                      </span>
                      <span aria-hidden="true" className="text-[#CCC8BE]">
                        ·
                      </span>
                      <span className="text-[#78716C]">{finding.category}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#141413]">{finding.title}</h3>
                    <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                      {finding.detail}
                    </p>
                    <p className="text-xs text-[#141413] bg-[#F8F7F4] border border-[#E2DFD7] rounded-md p-2.5">
                      <span className="font-medium">Fix:</span> {finding.recommendation}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

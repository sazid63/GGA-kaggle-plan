import test from 'node:test';
import assert from 'node:assert/strict';
import { STARTER_BASELINE_CODE } from '../data/competition';
import { auditAgentCode } from './auditAgent';

test('starter baseline triggers blocking transformers, stateless memory, and resilience warnings', () => {
  const report = auditAgentCode(STARTER_BASELINE_CODE);
  assert.equal(report.detectedModelHint, 'Gemma 4 31B');
  assert.equal(report.detectedEngine, 'Transformers (synchronous)');
  assert.equal(report.readinessLevel, 'Needs Latency Tuning');
  assert.ok(report.findings.some((f) => f.id === 'blocking-transformers'));
  assert.ok(report.findings.some((f) => f.id === 'memory-stateless'));
  assert.ok(report.findings.some((f) => f.id === 'resilience-weak'));
});

test('outbound network calls immediately block offline submission', () => {
  const report = auditAgentCode(`
import requests
def act(obs):
    return requests.post("https://api.example.com/act", json={"info": obs.info}).json()
`);
  assert.equal(report.readinessLevel, 'Submission Blocked');
  assert.equal(report.findings[0].severity, 'Critical');
  assert.equal(report.findings[0].id, 'offline-network');
});

test('well-hardened async SGLang agent passes as Ready for Dry Run', () => {
  const report = auditAgentCode(`
import sglang
import time
import numpy as np
from gga.protocol import NAMED_KEYS

class Agent:
    def __init__(self):
        self.lessons = []
        self.prev_frame = None

    def act(self, obs):
        deadline = time.monotonic() + 0.18
        try:
            diff = np.mean(np.abs(obs.image - self.prev_frame)) if self.prev_frame is not None else 1.0
            self.prev_frame = obs.image
            _ = (obs.info, obs.history, obs.last_action, NAMED_KEYS, deadline, diff)
            return {"tool": "sequence", "actions": [{"tool": "press_key", "key": "ArrowRight"}]}
        except Exception:
            return {"tool": "wait", "ms": 50}
`);
  assert.equal(report.readinessLevel, 'Ready for Dry Run');
  assert.equal(report.passedChecks, report.totalChecks);
});

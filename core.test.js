// Run: node core.test.js
const assert = require('assert');
const { STAGES, buildPipes, pipeProgress, stageCounts, parsePipeList } = require('./core.js');

const rows = [
  { time: '2026-12-02T03:00:00Z', pipe: 'P002', stage: STAGES[0], status: 'Pass' },
  { time: '2026-12-01T01:00:00Z', pipe: 'P001', stage: STAGES[0], status: 'Pass' },
  { time: '2026-12-01T02:00:00Z', pipe: 'P001', stage: STAGES[1], status: 'Pass' },
  { time: '2026-12-01T00:00:00Z', pipe: 'P001', stage: STAGES[0], status: 'Hold' }, // older, must lose
  { time: '2026-12-01T03:00:00Z', pipe: 'P001', stage: 'Mechanical Test', status: 'N/A' },
];
const pipes = buildPipes(rows);
assert.strictEqual(pipes.P001[STAGES[0]].status, 'Pass', 'latest record wins');

const p1 = pipeProgress(pipes.P001);
assert.deepStrictEqual(p1, { done: 2, total: STAGES.length - 1, current: STAGES[2] });
const p2 = pipeProgress(pipes.P002);
assert.deepStrictEqual(p2, { done: 1, total: STAGES.length, current: STAGES[1] });

const sc = stageCounts(pipes);
assert.deepStrictEqual(sc[0], { stage: STAGES[0], pass: 2, hold: 0, total: 2 });
assert.strictEqual(sc.find(c => c.stage === 'Mechanical Test').total, 1, 'N/A excluded');

assert.deepStrictEqual(parsePipeList(' P1, P2\nP3;P1 '), ['P1', 'P2', 'P3']);
console.log('core.test.js: all passed');

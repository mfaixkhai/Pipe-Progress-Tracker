// Shared logic for index.html and core.test.js. Keep STAGES/STATUSES in sync with apps-script/Code.gs.
const STAGES = [
  'Pipe Expansion', 'Stress Relief / PWHT', 'Hydrotest', 'PAUT', 'MPI',
  'Mechanical Test', 'Drift Test', 'Final Dimensional', 'Varnish', 'Marking', 'Delivery',
];
const STATUSES = ['Pass', 'Hold', 'N/A']; // a stage with no record is Pending

// rows: [{time, pipe, stage, status, inspector, remark}] -> {pipeNo: {stage: latestRow}}
function buildPipes(rows) {
  const pipes = {};
  [...rows].sort((a, b) => new Date(a.time) - new Date(b.time))
    .forEach(r => { (pipes[r.pipe] ??= {})[r.stage] = r; });
  return pipes;
}

// N/A stages don't count toward the total
function pipeProgress(stages) {
  let done = 0, total = 0, current = null;
  for (const s of STAGES) {
    const st = stages[s]?.status;
    if (st === 'N/A') continue;
    total++;
    if (st === 'Pass') done++;
    else if (!current) current = s;
  }
  return { done, total, current };
}

function stageCounts(pipes) {
  return STAGES.map(stage => {
    const c = { stage, pass: 0, hold: 0, total: 0 };
    for (const p of Object.values(pipes)) {
      const st = p[stage]?.status;
      if (st === 'N/A') continue;
      c.total++;
      if (st === 'Pass') c.pass++;
      if (st === 'Hold') c.hold++;
    }
    return c;
  });
}

// "P001, P002\nP003" -> ['P001','P002','P003']
const parsePipeList = text => [...new Set(text.split(/[\s,;]+/).map(s => s.trim()).filter(Boolean))];

if (typeof module !== 'undefined') module.exports = { STAGES, STATUSES, buildPipes, pipeProgress, stageCounts, parsePipeList };

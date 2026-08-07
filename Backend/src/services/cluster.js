import { store } from '../store/index.js';
import { CLUSTER_CONFIG, BUFFER_CONFIG, RISK, RISK_LABEL, SERIOUS_SYMPTOMS, SECTORS } from '../constants.js';

const { WINDOW_HOURS, YELLOW_THRESHOLD, RED_THRESHOLD } = CLUSTER_CONFIG;

// Pull all reports inside the recent time window. We cluster on reported_date
// (when the patient says it happened), not created_at.
function recentReports() {
  const cutoff = new Date(Date.now() - WINDOW_HOURS * 3600 * 1000).toISOString();
  return store.reports.recent(cutoff);
}

// The bounded "recent reports buffer" the AI epidemiologist reasons over — most
// recent first, capped so the system scales as report volume grows.
export async function recentBuffer() {
  const cutoff = new Date(Date.now() - BUFFER_CONFIG.HOURS * 3600 * 1000).toISOString();
  const rows = await store.reports.recent(cutoff);
  return rows.slice(0, BUFFER_CONFIG.MAX_REPORTS);
}

// Decide risk level + a human-readable, evidence-backed reason for one group.
function judge(sector, symptom, count) {
  const serious = SERIOUS_SYMPTOMS.has(symptom);

  let risk = RISK.GREEN;
  if (count >= RED_THRESHOLD) risk = RISK.RED;
  else if (count >= YELLOW_THRESHOLD) risk = RISK.YELLOW;

  // A serious symptom clustering even at the yellow threshold gets bumped to red.
  if (serious && count >= RED_THRESHOLD - 1 && risk === RISK.YELLOW) {
    risk = RISK.RED;
  }

  const seriousNote = serious ? ' This is a clinically serious symptom.' : '';
  let reason;
  if (risk === RISK.RED) {
    reason =
      `${count} reports of ${symptom} in ${sector} within the last ${WINDOW_HOURS} hours ` +
      `indicate a likely localized outbreak.${seriousNote} Recommend immediate investigation` +
      (SERIOUS_SYMPTOMS.has(symptom) && /Diarrhea|Vomiting/.test(symptom)
        ? ' of the local water supply and sanitation.'
        : ' by the District Health Office.');
  } else if (risk === RISK.YELLOW) {
    reason =
      `${count} reports of ${symptom} in ${sector} within ${WINDOW_HOURS} hours — ` +
      `above the normal baseline.${seriousNote} Worth monitoring for further spread.`;
  } else {
    reason = `${count} isolated report of ${symptom} in ${sector}. No pattern detected yet.`;
  }

  return { risk, reason };
}

// Core: explode each report into its (sector, symptom) pairs and count distinct
// reports per pair inside the window. This is the "look across all reports together" step.
export async function computeClusters() {
  const reports = await recentReports();
  const groups = new Map(); // key: `${sector}||${symptom}` -> { reportIds:Set, latest, sample }

  for (const r of reports) {
    for (const symptom of r.symptoms) {
      const key = `${r.sector}||${symptom}`;
      if (!groups.has(key)) {
        groups.set(key, { sector: r.sector, symptom, reportIds: new Set(), latest: r.reported_date });
      }
      const g = groups.get(key);
      g.reportIds.add(r.id);
      if (r.reported_date > g.latest) g.latest = r.reported_date;
    }
  }

  const clusters = [];
  for (const g of groups.values()) {
    const count = g.reportIds.size;
    const { risk, reason } = judge(g.sector, g.symptom, count);
    clusters.push({
      id: `${g.sector}||${g.symptom}`.replace(/\s+/g, '-').toLowerCase(),
      sector: g.sector,
      symptom: g.symptom,
      case_count: count,
      window_hours: WINDOW_HOURS,
      risk_level: risk,
      risk_label: RISK_LABEL[risk], // Low / Medium / High
      reason,
      latest_report: g.latest,
    });
  }

  // Most urgent first: red > yellow > green, then by case count.
  const rank = { [RISK.RED]: 3, [RISK.YELLOW]: 2, [RISK.GREEN]: 1 };
  clusters.sort((a, b) => rank[b.risk_level] - rank[a.risk_level] || b.case_count - a.case_count);
  return clusters;
}

// Per-sector rollup for the map view: worst risk level + total recent cases per sector.
export async function computeDashboard() {
  const clusters = await computeClusters();
  const rank = { [RISK.RED]: 3, [RISK.YELLOW]: 2, [RISK.GREEN]: 1 };

  const bySector = {};
  for (const s of SECTORS) {
    bySector[s] = { sector: s, risk_level: RISK.GREEN, risk_label: RISK_LABEL[RISK.GREEN], total_cases: 0, top_symptom: null, clusters: [] };
  }
  for (const c of clusters) {
    const entry = bySector[c.sector];
    if (!entry) continue;
    entry.clusters.push(c);
    entry.total_cases += c.case_count;
    if (rank[c.risk_level] > rank[entry.risk_level]) {
      entry.risk_level = c.risk_level;
      entry.risk_label = RISK_LABEL[c.risk_level];
      entry.top_symptom = c.symptom;
    }
  }

  return {
    sectors: Object.values(bySector),
    flagged_clusters: clusters.filter((c) => c.risk_level !== RISK.GREEN),
    generated_at: new Date().toISOString(),
  };
}

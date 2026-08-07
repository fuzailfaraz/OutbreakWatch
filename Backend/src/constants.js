// Shared enums / reference data — the single source of truth for the FE/BE contract.

// Islamabad sectors we support in the demo. Soan Gardens is intentionally present
// because our baked-in demo cluster (diarrhea → possible water contamination) lives there.
export const SECTORS = [
  'Soan Gardens',
  'Bahria Town',
  'DHA Phase 2',
  'G-11',
  'F-10',
  'I-8',
  'Bani Gala',
];

// Symptom vocabulary. Kept small and controlled so clustering by symptom is reliable.
export const SYMPTOMS = [
  'Diarrhea',
  'Vomiting',
  'Fever',
  'Cough',
  'Body aches',
  'Skin rash',
  'Headache',
  'Abdominal pain',
];

export const REPORT_STATUS = {
  NEW: 'new',
  DIAGNOSED: 'diagnosed',
};

// Two capability groups. The patient is the "reporter" (submits symptom reports);
// the doctor is the "overseer" (sees clusters, dashboard, analysis, diagnoses,
// escalates, and emails alerts to officials).
export const ROLES = {
  PATIENT: 'patient',
  DOCTOR: 'doctor',
};

export const REPORTER_ROLES = [ROLES.PATIENT];
export const OVERSEER_ROLES = [ROLES.DOCTOR];
export const ALL_ROLES = Object.values(ROLES);

export const RISK = {
  GREEN: 'green', // routine / isolated
  YELLOW: 'yellow', // watch
  RED: 'red', // outbreak likely — escalate
};

// Human-facing severity labels required by the brief (Low / Medium / High).
export const RISK_LABEL = {
  [RISK.GREEN]: 'Low',
  [RISK.YELLOW]: 'Medium',
  [RISK.RED]: 'High',
};

// Clustering knobs. Tunable in one place.
export const CLUSTER_CONFIG = {
  WINDOW_HOURS: 72, // look-back window for "recent" cases
  YELLOW_THRESHOLD: 2, // >= this many similar cases => at least yellow
  RED_THRESHOLD: 4, // >= this many => red (outbreak likely)
};

// The "recent reports buffer" the AI epidemiologist reasons over. Bounded so the
// system stays scalable as the number of reports grows (brief: 1000s of LHWs).
export const BUFFER_CONFIG = {
  HOURS: 48,
  MAX_REPORTS: 20,
};

// Symptoms considered clinically serious — nudge severity up even at low counts.
export const SERIOUS_SYMPTOMS = new Set(['Diarrhea', 'Vomiting', 'Fever', 'Skin rash']);

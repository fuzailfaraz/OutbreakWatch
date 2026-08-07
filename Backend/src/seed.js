import 'dotenv/config';
import { nanoid } from 'nanoid';
import { store, initStore, BACKEND } from './store/index.js';
import { REPORT_STATUS, ROLES } from './constants.js';

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();

async function makeUser(name, email, role) {
  const user = { id: nanoid(), name, email, role, token: nanoid(32), created_at: hoursAgo(200) };
  await store.users.create(user);
  return user;
}

async function main() {
  await initStore();
  await store.reset(); // idempotent seeding

  const doctor = await makeUser('Dr. Ayesha Khan', 'doctor@demo.pk', ROLES.DOCTOR);
  const patients = [
    await makeUser('Rukhsana Bibi', 'rukhsana@demo.pk', ROLES.PATIENT),
    await makeUser('Imran Ali', 'imran@demo.pk', ROLES.PATIENT),
    await makeUser('Sana Malik', 'sana@demo.pk', ROLES.PATIENT),
    await makeUser('Bilal Ahmed', 'bilal@demo.pk', ROLES.PATIENT),
  ];

  let p = 0;
  const nextPatient = () => patients[p++ % patients.length];

  async function makeReport({ symptoms, sector, description, description_en, language = 'en', hours, status = REPORT_STATUS.NEW, disease = null, advice = null }) {
    const patient = nextPatient();
    const ts = hoursAgo(hours);
    await store.reports.create({
      id: nanoid(),
      patient_id: patient.id,
      patient_name: patient.name,
      sector,
      symptoms,
      description: description || '',
      description_en: description_en || description || '',
      language,
      reported_date: ts,
      status,
      disease,
      advice,
      ai_questions: null,
      ai_answers: null,
      created_at: ts,
      updated_at: ts,
    });
  }

  // --- THE DEMO CLUSTER: Soan Gardens diarrhea outbreak (RED, water contamination) ---
  await makeReport({ symptoms: ['Diarrhea', 'Vomiting'], sector: 'Soan Gardens', description: 'Watery stools since yesterday', hours: 5 });
  await makeReport({ symptoms: ['Diarrhea'], sector: 'Soan Gardens', description: 'Stomach cramps and loose motions', hours: 12 });
  await makeReport({ symptoms: ['Diarrhea', 'Fever'], sector: 'Soan Gardens', description: 'Fever with diarrhea, whole family sick', hours: 20 });
  await makeReport({ symptoms: ['Diarrhea', 'Abdominal pain'], sector: 'Soan Gardens', description: 'Bad stomach after drinking tap water', hours: 30 });
  // A report captured in Urdu (bilingual support) with its English translation.
  await makeReport({ symptoms: ['Diarrhea', 'Vomiting'], sector: 'Soan Gardens', language: 'ur', description: 'دو دن سے پیٹ خراب اور الٹیاں، نلکے کا پانی پینے کے بعد', description_en: 'Upset stomach and vomiting for two days after drinking tap water', hours: 44 });
  await makeReport({ symptoms: ['Vomiting'], sector: 'Soan Gardens', description: 'Nausea and vomiting', hours: 40 });

  // --- A YELLOW cluster: Fever in Bahria Town ---
  await makeReport({ symptoms: ['Fever', 'Body aches'], sector: 'Bahria Town', description: 'High fever for two days', hours: 8 });
  await makeReport({ symptoms: ['Fever', 'Headache'], sector: 'Bahria Town', description: 'Fever and bad headache', hours: 26 });

  // --- Scattered / isolated reports (GREEN background noise) ---
  await makeReport({ symptoms: ['Cough'], sector: 'G-11', description: 'Dry cough', hours: 15 });
  await makeReport({ symptoms: ['Skin rash'], sector: 'F-10', description: 'Itchy rash on arms', hours: 18 });
  await makeReport({ symptoms: ['Headache'], sector: 'I-8', description: 'Mild headache', hours: 22 });
  await makeReport({ symptoms: ['Cough', 'Fever'], sector: 'DHA Phase 2', description: 'Cough with mild fever', hours: 33 });

  // --- A couple already diagnosed, to show the end state ---
  await makeReport({
    symptoms: ['Diarrhea'], sector: 'Bani Gala', description: 'Loose motions, resolved', hours: 60,
    status: REPORT_STATUS.DIAGNOSED, disease: 'Gastroenteritis', advice: 'ORS, hydration, follow up if fever develops',
  });
  await makeReport({
    symptoms: ['Fever', 'Cough'], sector: 'G-11', description: 'Seasonal flu symptoms', hours: 50,
    status: REPORT_STATUS.DIAGNOSED, disease: 'Influenza', advice: 'Rest, fluids, paracetamol for fever',
  });

  const all = await store.reports.list();
  console.log(`Seed complete on [${BACKEND}] backend.`);
  console.log(`Reports: ${all.length} (${all.filter((r) => r.status === 'new').length} new, ${all.filter((r) => r.status === 'diagnosed').length} diagnosed)`);
  console.log('Doctor login:  doctor@demo.pk (token:', doctor.token, ')');
  console.log('Patient login: rukhsana@demo.pk');
}

main().then(() => process.exit(0)).catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

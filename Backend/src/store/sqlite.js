import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', '..', 'outbreak.json');

let data = {
  users: [],
  reports: [],
  escalations: []
};

function save() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save JSON database:', err);
  }
}

const sqliteStore = {
  name: 'sqlite-json-fallback',

  async init() {
    if (fs.existsSync(DB_PATH)) {
      try {
        const fileContent = fs.readFileSync(DB_PATH, 'utf8');
        data = JSON.parse(fileContent);
        // Ensure arrays exist
        data.users = data.users || [];
        data.reports = data.reports || [];
        data.escalations = data.escalations || [];
        console.log(`Loaded JSON database from ${DB_PATH} successfully.`);
      } catch (err) {
        console.error('Failed to read JSON database, starting fresh:', err);
        save();
      }
    } else {
      save();
    }
  },

  users: {
    async create(u) {
      // Remove any existing user with same email/id to support re-seeding
      data.users = data.users.filter(x => x.id !== u.id && x.email !== u.email);
      data.users.push(u);
      save();
      return u;
    },
    async findByEmail(email) {
      return data.users.find(u => u.email === email) || null;
    },
    async findByToken(token) {
      return data.users.find(u => u.token === token) || null;
    },
  },

  reports: {
    async create(r) {
      const row = {
        description_en: r.description_en ?? r.description ?? '',
        language: r.language ?? 'en',
        ...r,
        symptoms: r.symptoms || [],
        ai_questions: r.ai_questions || null,
        ai_answers: r.ai_answers || null,
      };
      data.reports = data.reports.filter(x => x.id !== row.id);
      data.reports.push(row);
      save();
      return row;
    },
    async findById(id) {
      return data.reports.find(r => r.id === id) || null;
    },
    async list({ patientId, status, sector } = {}) {
      let filtered = [...data.reports];
      if (patientId) filtered = filtered.filter(r => r.patient_id === patientId);
      if (status) filtered = filtered.filter(r => r.status === status);
      if (sector) filtered = filtered.filter(r => r.sector === sector);
      
      // Sort newest first
      filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return filtered;
    },
    async recent(cutoffISO) {
      let filtered = data.reports.filter(r => r.reported_date >= cutoffISO);
      filtered.sort((a, b) => new Date(b.reported_date) - new Date(a.reported_date));
      return filtered;
    },
    async update(id, patch) {
      let reportIndex = data.reports.findIndex(r => r.id === id);
      if (reportIndex !== -1) {
        data.reports[reportIndex] = {
          ...data.reports[reportIndex],
          ...patch,
          updated_at: new Date().toISOString()
        };
        save();
        return data.reports[reportIndex];
      }
      return null;
    },
  },

  escalations: {
    async create(e) {
      const row = { recipient_email: null, email_status: 'not_sent', emailed_at: null, ...e };
      data.escalations = data.escalations.filter(x => x.id !== row.id);
      data.escalations.push(row);
      save();
      return row;
    },
    async findById(id) {
      return data.escalations.find(esc => esc.id === id) || null;
    },
    async update(id, patch) {
      let escIndex = data.escalations.findIndex(esc => esc.id === id);
      if (escIndex !== -1) {
        data.escalations[escIndex] = {
          ...data.escalations[escIndex],
          ...patch
        };
        save();
        return data.escalations[escIndex];
      }
      return null;
    },
    async list() {
      const sorted = [...data.escalations];
      sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return sorted;
    },
  },

  async reset() {
    data.reports = [];
    data.escalations = [];
    data.users = [];
    save();
  },
};

export default sqliteStore;

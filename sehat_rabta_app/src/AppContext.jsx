import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

// Automatically use 10.0.2.2 (Android Emulator loopback) when running inside Capacitor Android WebView
const API_BASE = (window.location.port === '' && (window.location.hostname === 'localhost' || window.location.hostname === ''))
  ? 'http://10.0.2.2:4000/api'
  : 'http://localhost:4000/api';

export function AppProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [reports, setReports] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [clustersData, setClustersData] = useState(null);
  const [escalations, setEscalations] = useState([]);
  
  const [meta, setMeta] = useState({
    sectors: ['Soan Gardens', 'Bahria Town', 'DHA Phase 2', 'G-11', 'F-10', 'I-8', 'Bani Gala'],
    symptoms: ['Diarrhea', 'Vomiting', 'Fever', 'Cough', 'Body aches', 'Skin rash', 'Headache', 'Abdominal pain'],
    roles: ['patient', 'doctor'],
    risk_levels: ['green', 'yellow', 'red'],
    risk_labels: ['Low', 'Medium', 'High']
  });

  // Fetch Meta data on mount
  useEffect(() => {
    fetch(`${API_BASE}/meta`)
      .then(res => res.json())
      .then(data => {
        if (data && data.sectors) {
          setMeta(data);
        }
      })
      .catch(err => console.error('Failed to fetch meta, using fallback:', err));
  }, []);

  // Sync token and user to localStorage
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  // General authenticated fetch helper
  const authFetch = async (endpoint, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  };

  const login = async (email) => {
    const data = await authFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, role) => {
    const data = await authFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, role })
    });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    setToken('');
    setUser(null);
    setReports([]);
    setDashboardData(null);
    setAnalysisData(null);
    setClustersData(null);
    setEscalations([]);
  };

  const fetchReports = async (filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    const endpoint = `/reports${query ? `?${query}` : ''}`;
    const data = await authFetch(endpoint);
    setReports(data);
    return data;
  };

  const fetchReportById = async (id) => {
    return await authFetch(`/reports/${id}`);
  };

  const createReport = async (reportData) => {
    const newReport = await authFetch('/reports', {
      method: 'POST',
      body: JSON.stringify(reportData)
    });
    // Add to local state
    setReports(prev => [newReport, ...prev]);
    return newReport;
  };

  const generateAIQuestions = async (id) => {
    const data = await authFetch(`/reports/${id}/ai-questions`, {
      method: 'POST'
    });
    // Update report inside local state
    setReports(prev => prev.map(r => r.id === id ? { ...r, ai_questions: data.questions } : r));
    return data;
  };

  const submitAIAnswers = async (id, answers) => {
    const updated = await authFetch(`/reports/${id}/ai-answers`, {
      method: 'POST',
      body: JSON.stringify({ answers })
    });
    setReports(prev => prev.map(r => r.id === id ? updated : r));
    return updated;
  };

  const diagnoseReport = async (id, disease, advice) => {
    const updated = await authFetch(`/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ disease, advice })
    });
    setReports(prev => prev.map(r => r.id === id ? updated : r));
    return updated;
  };

  const fetchDashboard = async () => {
    const data = await authFetch('/dashboard');
    setDashboardData(data);
    return data;
  };

  const fetchAnalysis = async () => {
    const data = await authFetch('/analysis');
    setAnalysisData(data);
    return data;
  };

  const fetchClusters = async () => {
    const data = await authFetch('/clusters');
    setClustersData(data);
    return data;
  };

  const escalateCluster = async (clusterId) => {
    const data = await authFetch('/escalations', {
      method: 'POST',
      body: JSON.stringify({ cluster_id: clusterId })
    });
    // Prepend to escalations state
    setEscalations(prev => [data.escalation, ...prev]);
    return data.escalation;
  };

  const sendEscalationEmail = async (escalationId, emailAddress) => {
    const data = await authFetch(`/escalations/${escalationId}/send-email`, {
      method: 'POST',
      body: JSON.stringify({ to: emailAddress })
    });
    // Update local escalation state
    setEscalations(prev => prev.map(esc => esc.id === escalationId ? data.escalation : esc));
    return data;
  };

  const fetchEscalations = async () => {
    const data = await authFetch('/escalations');
    setEscalations(data);
    return data;
  };

  return (
    <AppContext.Provider
      value={{
        token,
        user,
        meta,
        reports,
        dashboardData,
        analysisData,
        clustersData,
        escalations,
        login,
        register,
        logout,
        fetchReports,
        fetchReportById,
        createReport,
        generateAIQuestions,
        submitAIAnswers,
        diagnoseReport,
        fetchDashboard,
        fetchAnalysis,
        fetchClusters,
        escalateCluster,
        sendEscalationEmail,
        fetchEscalations
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

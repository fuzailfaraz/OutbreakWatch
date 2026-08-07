import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from './AppContext';
import logo from './assets/logo.png';

export default function SectorRiskMap() {
  const navigate = useNavigate();
  const { fetchDashboard, dashboardData } = useContext(AppContext);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboard()
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, [fetchDashboard]);

  const getRiskColor = (level) => {
    switch (level) {
      case 'red': return 'bg-[#A0392E] text-white';
      case 'yellow': return 'bg-[#D99B33] text-white';
      case 'green': return 'bg-[#4C8C6B] text-white';
      default: return 'bg-outline text-white';
    }
  };

  const getRiskBg = (level) => {
    switch (level) {
      case 'red': return 'bg-[#A0392E]/10 border-[#A0392E]/30';
      case 'yellow': return 'bg-[#D99B33]/10 border-[#D99B33]/30';
      case 'green': return 'bg-[#4C8C6B]/10 border-[#4C8C6B]/30';
      default: return 'bg-surface border-outline/20';
    }
  };

  const getRiskText = (level) => {
    switch (level) {
      case 'red': return 'text-[#A0392E]';
      case 'yellow': return 'text-[#D99B33]';
      case 'green': return 'text-[#4C8C6B]';
      default: return 'text-outline';
    }
  };

  return (
    <div className="font-body-sm text-on-surface pb-[70px] min-h-screen paper-texture">
      {/* TopAppBar */}
      <header className="bg-surface dark:bg-surface-container-highest shadow-sm flex justify-between items-center px-margin-mobile h-14 w-full z-40 fixed top-0 left-0 bg-surface-bright border-b border-primary-container/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-on-primary font-bold overflow-hidden border border-primary-container/20">
            <img src={logo} className="w-full h-full object-cover" alt="Logo" />
          </div>
          <h1 className="text-headline-md font-headline-md font-bold text-primary-container">Sehat Rabta Map</h1>
        </div>
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="material-symbols-outlined text-primary-container hover:bg-primary-container/5 p-2 rounded-full flex items-center justify-center"
        >
          close
        </button>
      </header>

      {/* Main Content */}
      <main className="pt-[72px] px-margin-mobile flex flex-col gap-stack-lg max-w-4xl mx-auto w-full">
        {/* Interactive Map Visualizer Placeholder */}
        <section className="bg-[#F7F4EC]/95 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm mt-4">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-headline-md font-headline-md text-primary-container">Islamabad Sectors Map</h2>
            <div className="flex gap-2">
              <span className="flex items-center gap-1 text-[10px] font-bold font-label-caps text-[#A0392E]"><span className="w-2.5 h-2.5 rounded-full bg-[#A0392E]"></span> High</span>
              <span className="flex items-center gap-1 text-[10px] font-bold font-label-caps text-[#D99B33]"><span className="w-2.5 h-2.5 rounded-full bg-[#D99B33]"></span> Med</span>
              <span className="flex items-center gap-1 text-[10px] font-bold font-label-caps text-[#4C8C6B]"><span className="w-2.5 h-2.5 rounded-full bg-[#4C8C6B]"></span> Low</span>
            </div>
          </div>
          
          {/* Mock Map Layout */}
          <div className="bg-[#E7E2D6] rounded-lg h-56 relative overflow-hidden border border-primary-container/10 flex items-center justify-center shadow-inner">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#1b3a2e_1px,transparent_1px)] [background-size:16px_16px]"></div>
            
            {/* Sectors blocks positioning */}
            <div className="absolute top-8 left-8 bg-[#4C8C6B] text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
              F-10 (Low)
            </div>
            <div className="absolute top-10 right-16 bg-[#D99B33] text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm animate-pulse">
              Bahria Town (Med)
            </div>
            <div className="absolute top-24 left-32 bg-[#4C8C6B] text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
              G-11 (Low)
            </div>
            <div className="absolute bottom-16 left-12 bg-[#4C8C6B] text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
              I-8 (Low)
            </div>
            <div className="absolute bottom-8 right-24 bg-[#A0392E] text-white text-[10px] font-bold px-2.5 py-1.5 rounded shadow-md animate-bounce">
              Soan Gardens (High)
            </div>
            <div className="absolute bottom-24 right-10 bg-[#4C8C6B] text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
              DHA Phase 2 (Low)
            </div>
            <div className="absolute top-28 right-4 bg-[#4C8C6B] text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
              Bani Gala (Low)
            </div>

            <p className="text-center font-label-caps text-[11px] text-primary-container/50 pointer-events-none mt-16">
              Interactive Grid Visualizer
            </p>
          </div>
        </section>

        {/* Flagged Clusters List */}
        <section className="flex flex-col gap-3">
          <div className="flex justify-between items-end">
            <h2 className="text-headline-md font-headline-md text-primary-container">Flagged Cluster Alerts</h2>
            <span className="font-label-caps text-[10px] text-outline font-bold">Action Required</span>
          </div>

          {isLoading ? (
            <div className="text-center py-8 text-on-surface-variant flex flex-col items-center gap-2">
              <span className="material-symbols-outlined animate-spin text-3xl text-primary-container">progress_activity</span>
              <span>Loading cluster status...</span>
            </div>
          ) : !dashboardData || !dashboardData.flagged_clusters || dashboardData.flagged_clusters.length === 0 ? (
            <div className="text-center py-10 bg-[#F7F4EC]/60 border border-dashed border-primary-container/20 rounded-xl">
              <span className="material-symbols-outlined text-4xl text-[#4C8C6B] mb-2">check_circle</span>
              <p className="font-body-sm text-on-surface-variant">No active flagged clusters (all green).</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {dashboardData.flagged_clusters.map((cluster) => (
                <div 
                  key={cluster.id}
                  onClick={() => navigate(`/doctor/cluster/${cluster.id}`)}
                  className={`border rounded-xl p-4 flex flex-col gap-2 shadow-sm cursor-pointer hover:shadow-md transition-all ${getRiskBg(cluster.risk_level)}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-headline-md text-primary-container font-bold">
                        {cluster.symptom} Cluster
                      </h3>
                      <p className="font-body-sm text-on-surface-variant mt-0.5">
                        Sector: {cluster.sector} • {cluster.case_count} Cases
                      </p>
                    </div>
                    <span className={`${getRiskColor(cluster.risk_level)} px-3 py-1 rounded-full font-label-caps text-[10px] font-bold uppercase`}>
                      {cluster.risk_label}
                    </span>
                  </div>
                  <p className="font-body-sm text-on-surface-variant text-xs line-clamp-2 leading-relaxed mt-1">
                    {cluster.reason}
                  </p>
                  <div className="flex justify-end items-center text-xs font-semibold text-primary-container mt-1 gap-1">
                    <span>Details &amp; Escalation</span>
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Sectors Summary List */}
        <section className="flex flex-col gap-3 pb-8">
          <h2 className="text-headline-md font-headline-md text-primary-container">All Sectors Overview</h2>
          <div className="bg-[#F7F4EC]/90 backdrop-blur-sm border border-primary-container/10 rounded-xl overflow-hidden shadow-sm">
            <div className="divide-y divide-primary-container/10">
              {dashboardData?.sectors?.map((s) => (
                <div key={s.sector} className="p-4 flex items-center justify-between hover:bg-surface-container-low transition-colors">
                  <div className="flex flex-col">
                    <span className="font-body-lg font-semibold text-primary-container">{s.sector}</span>
                    <span className="font-body-sm text-on-surface-variant mt-0.5 text-xs">
                      {s.total_cases} Total Cases • Top: {s.top_symptom || 'None'}
                    </span>
                  </div>
                  <span className={`${getRiskColor(s.risk_level)} px-2.5 py-0.5 rounded-full font-label-caps text-[9px] font-bold uppercase`}>
                    {s.risk_label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="bg-primary-container dark:bg-surface-container-lowest fixed bottom-0 w-full z-50 h-14 shadow-[0_-2px_12px_rgba(0,0,0,0.08)] flex justify-around items-center px-4 pb-safe">
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="flex flex-col items-center justify-center text-on-primary-container/60 hover:bg-white/5 px-2 rounded-lg"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="font-label-caps text-[10px] uppercase tracking-wide mt-0.5">Home</span>
        </button>
        <button 
          onClick={() => navigate('/doctor/risk-map')}
          className="flex flex-col items-center justify-center text-secondary-fixed-dim font-bold scale-110 duration-200"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>query_stats</span>
          <span className="font-label-caps text-[10px] uppercase tracking-wide mt-0.5">Monitor</span>
        </button>
        <button 
          onClick={() => navigate('/doctor/impact-analysis')}
          className="flex flex-col items-center justify-center text-on-primary-container/60 hover:bg-white/5 px-2 rounded-lg"
        >
          <span className="material-symbols-outlined">history_edu</span>
          <span className="font-label-caps text-[10px] uppercase tracking-wide mt-0.5">Logs</span>
        </button>
        <button 
          onClick={() => navigate('/login')}
          className="flex flex-col items-center justify-center text-on-primary-container/60 hover:bg-white/5 px-2 rounded-lg"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="font-label-caps text-[10px] uppercase tracking-wide mt-0.5">Logout</span>
        </button>
      </nav>
    </div>
  );
}

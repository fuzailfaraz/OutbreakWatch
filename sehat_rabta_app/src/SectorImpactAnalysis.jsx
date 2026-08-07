import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from './AppContext';
import logo from './assets/logo.png';

export default function SectorImpactAnalysis() {
  const navigate = useNavigate();
  const { fetchAnalysis, analysisData } = useContext(AppContext);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAnalysis()
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, [fetchAnalysis]);

  const getRiskColor = (risk) => {
    switch (String(risk).toLowerCase()) {
      case 'high':
      case 'red':
        return 'text-[#A0392E]';
      case 'medium':
      case 'yellow':
        return 'text-[#D99B33]';
      case 'low':
      case 'green':
        return 'text-[#4C8C6B]';
      default:
        return 'text-outline';
    }
  };

  const getRiskBg = (risk) => {
    switch (String(risk).toLowerCase()) {
      case 'high':
      case 'red':
        return 'bg-[#A0392E]/10 border-[#A0392E]/20';
      case 'medium':
      case 'yellow':
        return 'bg-[#D99B33]/10 border-[#D99B33]/20';
      case 'low':
      case 'green':
        return 'bg-[#4C8C6B]/10 border-[#4C8C6B]/20';
      default:
        return 'bg-surface border-outline/20';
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
          <h1 className="text-headline-md font-headline-md font-bold text-primary-container">AI Analysis</h1>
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
        {isLoading ? (
          <div className="text-center py-16 text-on-surface-variant flex flex-col items-center gap-2">
            <span className="material-symbols-outlined animate-spin text-3xl text-primary-container">progress_activity</span>
            <span>Running AI Epidemiologist analysis...</span>
          </div>
        ) : !analysisData ? (
          <div className="text-center py-10 bg-[#F7F4EC]/60 border border-dashed border-primary-container/20 rounded-xl mt-4">
            <p className="font-body-sm text-on-surface-variant">Failed to load AI analysis report.</p>
          </div>
        ) : (
          <>
            {/* Overview Card */}
            <section className="bg-[#F7F4EC]/95 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm mt-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className="text-[10px] font-bold text-outline uppercase tracking-wider block">Epidemic Threat Level</span>
                  <h2 className={`text-2xl font-bold mt-1 flex items-center gap-1.5 ${getRiskColor(analysisData.overall_risk)}`}>
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
                    <span>{analysisData.overall_risk} Threat</span>
                  </h2>
                </div>
                <div className="bg-[#EDE8DC] border border-outline-variant/30 text-primary-container font-mono text-[10px] px-3 py-1.5 rounded-lg font-bold">
                  Buffer: {analysisData.buffer_size} Reports
                </div>
              </div>
              <p className="font-body-sm text-on-surface-variant leading-relaxed mt-2 bg-surface p-3 rounded-lg border border-outline-variant/20">
                {analysisData.summary}
              </p>
              <div className="text-[9px] text-outline font-bold mt-3 block uppercase tracking-wider text-right">
                Generated: {new Date(analysisData.generated_at).toLocaleString()} • AI Engine: {analysisData.source}
              </div>
            </section>

            {/* Clusters detailed analysis */}
            <section className="flex flex-col gap-3">
              <h3 className="font-headline-md text-headline-md text-primary-container">Detected Anomalies</h3>
              <div className="flex flex-col gap-4">
                {analysisData.clusters?.map((cluster, idx) => (
                  <div 
                    key={idx}
                    className={`border rounded-xl p-5 flex flex-col gap-3 shadow-sm ${getRiskBg(cluster.risk)}`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-headline-md text-primary-container font-bold">
                          {cluster.sector}
                        </h4>
                        <span className="font-body-sm text-on-surface-variant text-xs mt-0.5 block">
                          Symptom: {cluster.symptom} ({cluster.case_count} cases)
                        </span>
                      </div>
                      <span className={`font-label-caps text-[10px] font-bold uppercase ${getRiskColor(cluster.risk)}`}>
                        {cluster.risk} Severity
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <span className="text-[9px] font-bold text-outline uppercase tracking-wider block">AI Reasoning</span>
                        <p className="font-body-sm text-on-surface-variant text-xs leading-relaxed mt-0.5">
                          {cluster.reasoning}
                        </p>
                      </div>
                      <div className="bg-white/40 p-3 rounded-lg border border-outline-variant/30 mt-2">
                        <span className="text-[9px] font-bold text-primary-container uppercase tracking-wider block">Recommended Action</span>
                        <p className="font-body-sm text-primary-container text-xs leading-relaxed mt-0.5 font-medium">
                          {cluster.action}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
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
          className="flex flex-col items-center justify-center text-on-primary-container/60 hover:bg-white/5 px-2 rounded-lg"
        >
          <span className="material-symbols-outlined">query_stats</span>
          <span className="font-label-caps text-[10px] uppercase tracking-wide mt-0.5">Monitor</span>
        </button>
        <button 
          onClick={() => navigate('/doctor/impact-analysis')}
          className="flex flex-col items-center justify-center text-secondary-fixed-dim font-bold scale-110 duration-200"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>history_edu</span>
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

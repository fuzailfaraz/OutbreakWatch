import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppContext } from './AppContext';

export default function FlaggedCluster() {
  const navigate = useNavigate();
  const { clusterId } = useParams();
  const { fetchClusters, escalateCluster } = useContext(AppContext);
  const [cluster, setCluster] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEscalating, setIsEscalating] = useState(false);

  useEffect(() => {
    fetchClusters()
      .then(data => {
        const found = data.clusters.find(c => c.id === clusterId);
        setCluster(found);
      })
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, [clusterId, fetchClusters]);

  const handleEscalate = async () => {
    setIsEscalating(true);
    try {
      const escalation = await escalateCluster(clusterId);
      alert('Cluster escalated successfully!');
      navigate(`/doctor/escalation-alert/${escalation.id}`);
    } catch (err) {
      console.error(err);
      alert('Failed to escalate cluster: ' + err.message);
    } finally {
      setIsEscalating(false);
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'red': return 'bg-[#A0392E] text-white';
      case 'yellow': return 'bg-[#D99B33] text-white';
      case 'green': return 'bg-[#4C8C6B] text-white';
      default: return 'bg-outline text-white';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center paper-texture">
        <div className="text-center flex flex-col items-center gap-2">
          <span className="material-symbols-outlined animate-spin text-3xl text-primary-container">progress_activity</span>
          <span>Loading cluster details...</span>
        </div>
      </div>
    );
  }

  if (!cluster) {
    return (
      <div className="min-h-screen flex items-center justify-center paper-texture p-6">
        <div className="text-center max-w-sm bg-surface-bright p-6 rounded-xl border border-primary-container/10 shadow-sm flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-[#A0392E]">warning</span>
          <h2 className="font-headline-md text-primary-container">Cluster Not Found</h2>
          <p className="font-body-sm text-on-surface-variant">The requested cluster could not be found or has resolved.</p>
          <button onClick={() => navigate('/doctor/risk-map')} className="w-full bg-primary-container text-white py-3 rounded-lg font-label-caps">
            Back to Map
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="font-body-sm text-body-sm text-on-surface antialiased pb-24 paper-texture min-h-screen">
      {/* TopAppBar */}
      <header className="bg-surface-bright border-b border-primary-container/10 shadow-sm flex justify-between items-center px-margin-mobile h-14 w-full sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button 
            aria-label="Go back" 
            className="p-2 -ml-2 text-primary-container rounded-full hover:bg-primary-container/5 transition-colors flex items-center justify-center" 
            onClick={() => navigate(-1)}
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-headline-lg-mobile font-headline-lg-mobile font-bold text-primary-container">Cluster Detail</h1>
        </div>
      </header>

      <main className="px-margin-mobile pt-stack-lg max-w-md mx-auto flex flex-col gap-6">
        {/* Core Info */}
        <section className="bg-[#F7F4EC]/95 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm flex flex-col gap-3">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-outline uppercase tracking-wider block">Outbreak Zone</span>
              <h2 className="text-headline-md font-headline-md text-primary-container font-bold mt-0.5">
                {cluster.sector}
              </h2>
            </div>
            <span className={`${getRiskColor(cluster.risk_level)} px-3 py-1 rounded-full font-label-caps text-[10px] font-bold uppercase`}>
              {cluster.risk_label}
            </span>
          </div>

          <div className="h-px bg-outline-variant/30 w-full my-1"></div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[9px] font-bold text-outline uppercase tracking-wider block">Symptom</span>
              <span className="text-body-lg font-semibold text-primary-container">{cluster.symptom}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-outline uppercase tracking-wider block">Recent Cases</span>
              <span className="text-body-lg font-semibold text-primary-container">{cluster.case_count} Cases</span>
            </div>
          </div>
        </section>

        {/* Reason / Threat Analysis */}
        <section className="bg-[#F7F4EC]/95 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm">
          <h3 className="text-body-lg font-bold text-primary-container flex items-center gap-1.5 mb-2">
            <span className="material-symbols-outlined text-secondary-fixed-dim">analytics</span>
            <span>Threat Analysis</span>
          </h3>
          <p className="font-body-sm text-on-surface-variant leading-relaxed">
            {cluster.reason}
          </p>
        </section>

        {/* Recommended Actions */}
        <section className="bg-[#F7F4EC]/95 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm">
          <h3 className="text-body-lg font-bold text-primary-container flex items-center gap-1.5 mb-2">
            <span className="material-symbols-outlined text-[#4C8C6B]">checklist</span>
            <span>Recommended Response</span>
          </h3>
          <ul className="list-disc list-inside space-y-1.5 text-on-surface-variant font-body-sm">
            <li>Initiate immediate inspection of food vendors and water supply.</li>
            <li>Mobilize Lady Health Workers (LHWs) for door-to-door checkups.</li>
            <li>Escalate alert report to District Health Officer (DHO) Islamabad.</li>
          </ul>
        </section>

        {/* Action Button */}
        <div className="fixed bottom-0 left-0 w-full bg-[#EDE8DC] border-t border-primary-container/10 p-4 pb-safe shadow-[0_-4px_16px_rgba(0,0,0,0.05)] z-50">
          <div className="max-w-md mx-auto">
            <button 
              onClick={handleEscalate}
              disabled={isEscalating}
              className="w-full bg-[#A0392E] text-white font-headline-md text-headline-md py-4 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md hover:bg-[#832e25]"
            >
              {isEscalating ? (
                <>
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  <span>Generating Alert Report...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">campaign</span>
                  <span>Escalate to Health Authority</span>
                </>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

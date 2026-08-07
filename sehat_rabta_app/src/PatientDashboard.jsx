import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from './AppContext';

export default function PatientDashboard() {
  const navigate = useNavigate();
  const { user, reports, fetchReports, logout } = useContext(AppContext);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    // Fetch reports for the logged in patient
    fetchReports({ patientId: user.id })
      .finally(() => setIsLoading(false));
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusBadge = (report) => {
    if (report.status === 'diagnosed') {
      return (
        <span className="bg-[#4C8C6B] text-white px-3 py-1 rounded-full font-label-caps text-[10px] font-bold uppercase tracking-wider">
          Diagnosed
        </span>
      );
    }
    
    if (report.ai_questions && (!report.ai_answers || report.ai_answers.length === 0)) {
      return (
        <span className="bg-[#D99B33] text-white px-3 py-1 rounded-full font-label-caps text-[10px] font-bold uppercase tracking-wider animate-pulse">
          Needs Action
        </span>
      );
    }

    return (
      <span className="bg-outline text-white px-3 py-1 rounded-full font-label-caps text-[10px] font-bold uppercase tracking-wider">
        Pending Review
      </span>
    );
  };

  const handleReportClick = (report) => {
    if (report.status === 'diagnosed') {
      navigate(`/patient/diagnosis-advice/${report.id}`);
    } else if (report.ai_questions && (!report.ai_answers || report.ai_answers.length === 0)) {
      navigate(`/patient/followup-chat/${report.id}`);
    }
  };

  return (
    <div className="font-body-sm text-body-sm text-on-surface antialiased min-h-screen pb-24 md:pb-0 paper-texture">
      {/* Top App Bar (Web) */}
      <header className="hidden md:flex justify-between items-center px-margin-mobile h-14 w-full bg-surface border-b border-primary-container/10 shadow-sm top-0 z-40 sticky">
        <div className="flex items-center gap-4">
          <span className="text-headline-md font-headline-md font-bold text-primary-container">Sehat Rabta</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-1 text-primary-container font-semibold hover:underline text-body-sm"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Logout</span>
          </button>
        </div>
      </header>
      
      <main className="max-w-3xl mx-auto px-margin-mobile pt-stack-lg flex flex-col gap-stack-lg">
        {/* Greeting Card */}
        <section className="bg-primary-container text-on-primary rounded-xl p-6 shadow-md relative overflow-hidden">
          <div className="absolute -top-10 -right-10 opacity-10">
            <span className="material-symbols-outlined text-[120px]">health_and_safety</span>
          </div>
          <div className="relative z-10 flex flex-col gap-stack-sm">
            <p className="font-body-sm text-primary-fixed-dim uppercase tracking-widest text-xs font-semibold">Today • {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-white">Assalam-o-Alaikum, {user?.name || 'Guest'}</h1>
            <p className="font-body-sm text-inverse-primary/80 mt-1">Your sector is currently monitoring low activity. Stay vigilant.</p>
          </div>
        </section>
        
        {/* CTA Action */}
        <section>
          <button 
            onClick={() => navigate('/patient/report')}
            className="w-full bg-primary-container text-surface-bright rounded-xl p-8 flex flex-col items-center justify-center gap-stack-sm shadow-[0_6px_12px_rgba(27,58,46,0.15)] border-l-4 border-secondary-container transition-transform active:scale-95 group hover:shadow-lg"
          >
            <div className="bg-secondary-container text-on-secondary-container p-3 rounded-full mb-2 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>add</span>
            </div>
            <h2 className="font-headline-md text-headline-md text-white">Report Symptoms</h2>
            <p className="font-body-sm text-primary-fixed-dim text-center">Help the AI track anomalies in your area.</p>
          </button>
        </section>
        
        {/* Recent Reports List */}
        <section className="flex flex-col gap-stack-md pb-stack-lg">
          <div className="flex justify-between items-end mb-2">
            <h3 className="font-headline-md text-headline-md text-primary-container">My Reports</h3>
            <span className="font-label-caps text-label-caps text-outline uppercase">Active Sessions</span>
          </div>

          {isLoading ? (
            <div className="text-center py-8 text-on-surface-variant flex flex-col items-center gap-2">
              <span className="material-symbols-outlined animate-spin text-3xl text-primary-container">progress_activity</span>
              <span>Loading your reports...</span>
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-10 bg-[#F7F4EC]/60 border border-dashed border-primary-container/20 rounded-xl">
              <span className="material-symbols-outlined text-4xl text-primary-container/30 mb-2">description</span>
              <p className="font-body-sm text-on-surface-variant">You have not submitted any reports yet.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {reports.map((report) => (
                <div 
                  key={report.id}
                  onClick={() => handleReportClick(report)}
                  className={`bg-[#F7F4EC]/85 backdrop-blur-md border border-primary-container/10 rounded-lg p-4 flex justify-between items-center hover:bg-surface-container-low transition-all shadow-sm ${
                    (report.status === 'diagnosed' || (report.ai_questions && (!report.ai_answers || report.ai_answers.length === 0)))
                      ? 'cursor-pointer hover:shadow-md border-l-4 border-l-secondary-fixed-dim'
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="bg-surface-variant/50 p-2 rounded-full text-on-surface-variant shrink-0 mt-1">
                      <span className="material-symbols-outlined">description</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-body-lg text-body-lg font-semibold text-tertiary">
                        {report.symptoms.join(', ')}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Submitted in {report.sector} on {new Date(report.reported_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                      </span>
                      {report.disease && (
                        <span className="font-body-sm text-primary-container font-semibold mt-1">
                          Diagnosis: {report.disease}
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    {getStatusBadge(report)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
      
      {/* Bottom Navigation Bar (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-safe bg-primary-container h-14 shadow-[0_-2px_12px_rgba(0,0,0,0.08)] z-50">
        <button 
          onClick={() => navigate('/patient/dashboard')}
          className="flex flex-col items-center justify-center text-secondary-fixed-dim font-bold scale-110 active:scale-90 duration-200"
        >
          <span className="material-symbols-outlined mb-1" style={{fontVariationSettings: "'FILL' 1"}}>home</span>
          <span className="font-label-caps text-label-caps uppercase text-[10px]">Home</span>
        </button>
        <button 
          onClick={() => navigate('/patient/report')}
          className="flex flex-col items-center justify-center text-on-primary-container/60 hover:bg-white/5 active:scale-90 duration-200 px-2 rounded-lg"
        >
          <span className="material-symbols-outlined mb-1">add_circle</span>
          <span className="font-label-caps text-label-caps uppercase text-[10px]">Report</span>
        </button>
        <button 
          onClick={handleLogout}
          className="flex flex-col items-center justify-center text-on-primary-container/60 hover:bg-white/5 active:scale-90 duration-200 px-2 rounded-lg"
        >
          <span className="material-symbols-outlined mb-1">logout</span>
          <span className="font-label-caps text-label-caps uppercase text-[10px]">Logout</span>
        </button>
      </nav>
    </div>
  );
}

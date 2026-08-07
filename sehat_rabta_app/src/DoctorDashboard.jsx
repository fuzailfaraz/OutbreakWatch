import React, { useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from './AppContext';
import logo from './assets/logo.png';

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const { reports } = useContext(AppContext);

  const getStatusColor = (status) => {
    switch (status) {
      case 'New': return 'bg-[#4C8C6B] text-white';
      case 'In Review': return 'bg-[#D99B33] text-white';
      case 'Diagnosed': return 'bg-[#1B3A2E] text-white opacity-70';
      default: return 'bg-outline text-white';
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
          <h1 className="text-headline-md font-headline-md font-bold text-primary-container">Sehat Rabta</h1>
        </div>
        <button className="relative hover:bg-primary-container/5 transition-colors p-2 rounded-full flex items-center justify-center">
          <span className="material-symbols-outlined text-primary-container">notifications</span>
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-error rounded-full border-2 border-surface"></span>
        </button>
      </header>

      {/* Main Content Canvas */}
      <main className="pt-[72px] px-margin-mobile flex flex-col gap-stack-lg max-w-4xl mx-auto w-full">
        {/* Summary Stat Cards */}
        <section className="grid grid-cols-3 gap-3 mt-4">
          {/* Card 1 */}
          <div className="bg-[#F7F4EC]/90 backdrop-blur-sm rounded-xl p-3 flex flex-col items-start gap-1 shadow-sm border border-primary-container/10 border-l-4 border-l-secondary-fixed-dim">
            <div className="flex items-center gap-1 text-primary-container mb-1">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>description</span>
              <span className="font-label-caps text-[9px] uppercase tracking-wider opacity-85">New Reports</span>
            </div>
            <div className="font-headline-lg-mobile text-headline-lg-mobile text-primary-container">
              {reports.filter(r => r.status === 'New').length + 39}
            </div>
          </div>
          {/* Card 2 */}
          <div className="bg-[#F7F4EC]/90 backdrop-blur-sm rounded-xl p-3 flex flex-col items-start gap-1 shadow-sm border border-primary-container/10 border-l-4 border-l-[#A0392E]">
            <div className="flex items-center gap-1 text-primary-container mb-1">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>hub</span>
              <span className="font-label-caps text-[9px] uppercase tracking-wider opacity-85">Active Clusters</span>
            </div>
            <div className="font-headline-lg-mobile text-headline-lg-mobile text-primary-container">3</div>
          </div>
          {/* Card 3 */}
          <div className="bg-[#F7F4EC]/90 backdrop-blur-sm rounded-xl p-3 flex flex-col items-start gap-1 shadow-sm border border-primary-container/10 border-l-4 border-l-primary-container">
            <div className="flex items-center gap-1 text-primary-container mb-1">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
              <span className="font-label-caps text-[9px] uppercase tracking-wider opacity-85">Alerts Sent</span>
            </div>
            <div className="font-headline-lg-mobile text-headline-lg-mobile text-primary-container">18</div>
          </div>
        </section>

        {/* Scrollable Case List */}
        <section className="flex flex-col gap-stack-md">
          <h2 class="font-headline-md text-headline-md text-primary-container">Recent Cases</h2>
          <div className="flex flex-col gap-3">
            {reports.map((report) => (
              <div 
                key={report.id}
                onClick={() => navigate(`/doctor/case-review/${report.id}`)}
                className="bg-[#F7F4EC]/90 backdrop-blur-sm rounded-xl p-4 flex items-center justify-between shadow-sm border border-primary-container/10 cursor-pointer hover:bg-surface-container-low transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-container/10 text-primary-container flex items-center justify-center font-bold">
                    {report.initials}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-body-sm font-semibold text-primary-container">
                      {report.symptomsText || report.symptoms.join(', ')}
                    </span>
                    <span className="font-label-caps text-[10px] text-outline mt-0.5">
                      Sector {report.sector} • {report.time}
                    </span>
                  </div>
                </div>
                <div className={`${getStatusColor(report.status)} px-3 py-1 rounded-full font-label-caps text-[10px] uppercase font-bold tracking-wider`}>
                  {report.status}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="bg-primary-container dark:bg-surface-container-lowest fixed bottom-0 w-full z-50 h-14 shadow-[0_-2px_12px_rgba(0,0,0,0.08)] flex justify-around items-center px-4 pb-safe">
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="flex flex-col items-center justify-center text-secondary-fixed-dim font-bold scale-110 duration-200"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>home</span>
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

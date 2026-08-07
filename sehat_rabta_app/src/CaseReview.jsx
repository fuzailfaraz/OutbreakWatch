import React, { useContext, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppContext } from './AppContext';

export default function CaseReview() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { reports, addMessageToReport } = useContext(AppContext);
  const [typedMessage, setTypedMessage] = useState('');

  const report = reports.find(r => r.id === id) || reports[0];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;
    addMessageToReport(report.id, 'doctor', typedMessage.trim());
    setTypedMessage('');
  };

  const handleSuggestionClick = (suggestionText) => {
    addMessageToReport(report.id, 'doctor', suggestionText);
  };

  const getRiskLabel = (report) => {
    if (report.riskLevel) return `${report.riskLevel} RISK`;
    if (report.symptoms.includes('Fever') && report.symptoms.includes('Cough')) return 'MODERATE RISK';
    return 'LOW RISK';
  };

  const getRiskColor = (report) => {
    const risk = getRiskLabel(report);
    if (risk.includes('HIGH')) return 'bg-[#A0392E] text-white';
    if (risk.includes('MODERATE')) return 'bg-[#D99B33] text-white';
    return 'bg-[#4C8C6B] text-white';
  };

  return (
    <div className="antialiased text-on-background min-h-screen flex flex-col font-body-lg paper-texture">
      {/* TopAppBar */}
      <header className="bg-surface dark:bg-surface-container-highest shadow-sm sticky top-0 z-50">
        <div className="flex justify-between items-center px-margin-mobile h-14 w-full bg-surface-bright dark:bg-surface-container border-b border-primary-container/10">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => navigate('/doctor/dashboard')}
              className="material-symbols-outlined text-primary-container dark:text-primary-fixed-dim hover:bg-primary-container/5 p-1 rounded-full flex items-center justify-center"
            >
              arrow_back
            </button>
            <span className="text-headline-lg-mobile font-headline-lg-mobile font-bold text-primary-container dark:text-primary-fixed-dim">
              Case #{report?.id || 'P-4921'}
            </span>
          </div>
          <button className="material-symbols-outlined text-primary-container dark:text-primary-fixed-dim hover:bg-primary-container/5 transition-colors p-1 rounded-full">
            more_vert
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 pb-[90px] px-margin-mobile pt-4 flex flex-col gap-6 max-w-3xl mx-auto w-full">
        {/* Patient Info Card */}
        <section className="bg-[#F7F4EC]/95 backdrop-blur-sm rounded-xl p-5 shadow-sm border border-primary-container/10">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-headline-md font-headline-md text-primary-container">{report?.name || 'Ali Khan'}</h2>
              <p className="text-body-sm font-body-sm text-on-surface-variant mt-0.5">
                {report?.age || '34'} y/o • Sector {report?.sector || 'G-11'}, Islamabad
              </p>
            </div>
            <span className={`${getRiskColor(report)} px-3 py-1 rounded-full font-label-caps text-[10px] uppercase font-bold tracking-wider`}>
              {getRiskLabel(report)}
            </span>
          </div>
          <div className="space-y-3 border-t border-outline-variant/30 pt-3">
            <div>
              <span className="text-label-caps text-[10px] font-bold text-outline block mb-1 uppercase tracking-wider">Reported Symptoms</span>
              <div className="flex flex-wrap gap-1.5">
                {(report?.symptoms || []).map((symptom) => (
                  <span key={symptom} className="bg-surface-container-high text-on-surface px-3 py-1 rounded-full text-body-sm font-body-sm border border-outline-variant/50">
                    {symptom}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-label-caps text-[10px] text-outline mt-2 block font-semibold">
              Reported: {report?.date || 'Oct 24, 2023'}
            </p>
          </div>
        </section>

        {/* AI Suggested Questions (only show if status is not diagnosed) */}
        {report?.status !== 'Diagnosed' && (
          <section className="bg-[#F7F4EC]/95 backdrop-blur-sm rounded-xl p-5 shadow-sm border-l-4 border-[#C9A227] border border-primary-container/10 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-[#C9A227]" style={{ fontVariationSettings: "'FILL' 1" }}>
                temp_preferences_custom
              </span>
              <h3 className="text-body-lg font-bold text-primary-container">AI Follow-up Suggestions</h3>
            </div>
            <div className="space-y-2">
              <button 
                onClick={() => handleSuggestionClick('How long have you been experiencing the fever?')}
                className="w-full text-left bg-surface hover:bg-primary-container/5 rounded-lg p-3 border border-outline-variant/50 hover:border-primary-container transition-all flex justify-between items-center group"
              >
                <span className="text-body-sm font-body-sm text-on-surface">How long have you been experiencing the fever?</span>
                <span className="material-symbols-outlined text-outline group-hover:text-primary-container transition-colors">send</span>
              </button>
              <button 
                onClick={() => handleSuggestionClick('Is the cough producing any mucus?')}
                className="w-full text-left bg-surface hover:bg-primary-container/5 rounded-lg p-3 border border-outline-variant/50 hover:border-primary-container transition-all flex justify-between items-center group"
              >
                <span className="text-body-sm font-body-sm text-on-surface">Is the cough producing any mucus?</span>
                <span className="material-symbols-outlined text-outline group-hover:text-primary-container transition-colors">send</span>
              </button>
            </div>
          </section>
        )}

        {/* Chat Thread */}
        <section className="flex-1 flex flex-col gap-4">
          <div className="text-center my-2">
            <span className="text-label-caps text-[10px] font-bold text-outline bg-surface-container-high px-3 py-1 rounded-full uppercase tracking-wider">
              Message History
            </span>
          </div>

          <div className="space-y-3 flex-1">
            {(report?.messages || []).map((message, idx) => {
              const isDoctor = message.sender === 'doctor';
              return (
                <div key={idx} className={`flex ${isDoctor ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl max-w-[80%] shadow-sm ${
                    isDoctor 
                      ? 'bg-primary-container text-on-primary rounded-tr-sm' 
                      : 'bg-surface-container text-on-surface rounded-tl-sm border border-outline-variant/20'
                  }`}>
                    <p className="text-body-sm font-body-sm">{message.text}</p>
                    <span className={`text-[9px] block text-right mt-1 font-semibold ${isDoctor ? 'text-primary-fixed-dim' : 'text-outline'}`}>
                      {message.time}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Sticky Bottom Action */}
      <footer className="fixed bottom-0 w-full bg-surface-bright border-t border-outline-variant/20 p-4 shadow-[0_-4px_16px_rgba(0,0,0,0.05)] z-40 pb-safe">
        <div className="max-w-3xl mx-auto flex gap-3">
          <form onSubmit={handleSendMessage} className="flex-1 relative flex">
            <input 
              className="w-full bg-[#F7F4EC] border border-outline-variant/50 focus:border-primary-container focus:ring-1 focus:ring-primary-container outline-none rounded-full py-3.5 pl-5 pr-12 text-body-sm text-on-surface" 
              placeholder="Type a message..." 
              type="text"
              value={typedMessage}
              onChange={(e) => setTypedMessage(e.target.value)}
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined">send</span>
            </button>
          </form>
          {report?.status !== 'Diagnosed' && (
            <button 
              onClick={() => navigate(`/doctor/diagnosis-form/${report.id}`)}
              className="bg-[#1B3A2E] text-surface-bright px-5 py-3.5 rounded-full font-headline-md text-body-lg font-semibold flex items-center gap-2 hover:bg-[#152e24] transition-colors whitespace-nowrap shadow-md"
            >
              <span className="material-symbols-outlined text-[20px]">assignment_add</span>
              <span>Mark Diagnosis</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

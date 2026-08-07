import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function ReportSubmitted() {
  const navigate = useNavigate();
  const location = useLocation();
  const report = location.state?.report || {
    id: 'PAK-AI-8923',
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    sector: 'G-11, Islamabad',
    symptoms: ['Fever', 'Cough']
  };

  return (
    <div className="bg-[#EDE8DC] text-on-background font-body-lg min-h-screen flex flex-col items-center justify-center p-margin-mobile paper-texture">
      <main className="w-full max-w-md mx-auto flex flex-col items-center">
        {/* Success Icon */}
        <div className="mb-stack-lg">
          <div className="w-24 h-24 bg-primary-fixed rounded-full flex items-center justify-center shadow-md border border-primary-container/10">
            <span className="material-symbols-outlined text-primary-container text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
          </div>
        </div>
        
        {/* Heading & Text */}
        <div className="text-center mb-stack-lg">
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary-container mb-stack-sm">Report Received</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-sm mx-auto leading-relaxed">
            Thank you for submitting your health report to Sehat Rabta. A medical officer will review your symptoms shortly and may contact you for follow-up questions to ensure your safety.
          </p>
        </div>
        
        {/* Summary Card */}
        <div className="w-full bg-[#F7F4EC]/95 backdrop-blur-sm rounded-xl shadow-[0_4px_10px_rgba(0,0,0,0.05)] border border-primary-container/10 p-gutter-card mb-stack-lg flex flex-col gap-3">
          <h2 className="font-label-caps text-label-caps text-on-surface-variant uppercase border-b border-outline-variant/30 pb-2 mb-1">
            Submission Summary
          </h2>
          <div className="flex justify-between items-start">
            <span className="font-body-sm text-body-sm text-on-surface-variant">Date:</span>
            <span className="font-body-sm text-body-sm font-semibold text-primary-container">{report.date}</span>
          </div>
          <div className="flex justify-between items-start">
            <span className="font-body-sm text-body-sm text-on-surface-variant">Sector:</span>
            <span className="font-body-sm text-body-sm font-semibold text-primary-container">{report.sector}</span>
          </div>
          <div className="flex justify-between items-start">
            <span className="font-body-sm text-body-sm text-on-surface-variant">Symptoms:</span>
            <div className="flex flex-wrap gap-1.5 justify-end max-w-[70%]">
              {report.symptoms.map(sym => (
                <span key={sym} className="bg-error-container/20 text-error font-label-caps text-[10px] px-2.5 py-0.5 rounded-full border border-error/10">
                  {sym}
                </span>
              ))}
            </div>
          </div>
          <div className="flex justify-between items-center mt-2 pt-3 border-t border-outline-variant/30">
            <span className="font-body-sm text-body-sm text-on-surface-variant">Reference ID:</span>
            <span className="font-body-sm text-body-sm font-mono text-outline font-bold">{report.id}</span>
          </div>
        </div>
        
        {/* Action Button */}
        <button 
          onClick={() => navigate('/patient/dashboard')}
          className="w-full bg-primary-container text-surface-bright font-headline-md text-headline-md py-4 rounded-lg shadow-md hover:bg-primary transition-colors flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined">home</span>
          <span>Back to Dashboard</span>
        </button>
      </main>
    </div>
  );
}

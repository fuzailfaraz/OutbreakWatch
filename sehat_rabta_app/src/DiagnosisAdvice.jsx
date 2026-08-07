import React, { useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppContext } from './AppContext';

export default function DiagnosisAdvice() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { reports } = useContext(AppContext);

  // Find the report, or default to the diagnosed one (RZ)
  const report = reports.find(r => r.id === id) || reports.find(r => r.status === 'Diagnosed') || reports[2];

  return (
    <div className="bg-background text-on-background min-h-screen font-body-lg antialiased flex flex-col paper-texture">
      {/* TopAppBar */}
      <header className="bg-surface dark:bg-surface-container-highest shadow-sm bg-surface-bright dark:bg-surface-container border-b border-primary-container/10 sticky top-0 z-50 flex justify-between items-center px-margin-mobile h-14 w-full">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2 -ml-2 text-primary-container rounded-full hover:bg-primary-container/5 transition-colors flex items-center justify-center"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <span className="text-headline-md font-headline-md font-bold text-primary-container dark:text-primary-fixed-dim tracking-tight">Sehat Rabta</span>
        </div>
        <div className="hover:bg-primary-container/5 transition-colors p-2 rounded-full cursor-pointer flex items-center justify-center text-primary-container font-bold">
          <span className="material-symbols-outlined">notifications</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-margin-mobile py-stack-lg flex flex-col gap-stack-lg max-w-lg w-full mx-auto">
        {/* Page Header */}
        <div className="flex flex-col gap-1">
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary">Final Diagnosis</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5 mt-0.5">
            <span className="material-symbols-outlined text-[16px] text-outline">patient_list</span>
            <span>Patient ID: #{report?.id || 'PS-882-991'}</span>
          </p>
        </div>

        {/* Diagnosis Overview Card */}
        <section className="bg-surface-container-low rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-primary-container/10 p-gutter-card flex flex-col gap-stack-md relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-container opacity-80"></div>
          <div className="flex justify-between items-start gap-4">
            <h2 className="font-headline-md text-headline-md text-primary-container leading-tight">
              {report?.diagnosisName || 'Suspected Viral Fever'}
            </h2>
            <div className="bg-secondary-fixed-dim text-on-secondary-fixed font-label-caps text-[10px] px-3 py-1 rounded-full whitespace-nowrap shadow-sm font-bold">
              {report?.riskLevel || 'MEDIUM RISK'}
            </div>
          </div>
          <div className="h-px bg-outline-variant/40 w-full"></div>
          <div className="flex flex-col gap-2.5 font-body-sm text-body-sm text-on-surface-variant">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-outline">calendar_today</span>
              <span>Diagnosed: {report?.date || 'October 26, 2023'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-outline">stethoscope</span>
              <span>Attending: Dr. Ahmad (Sector G-11 Admin)</span>
            </div>
          </div>
        </section>

        {/* Medical Advice Card */}
        <section className="bg-surface-container-low rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-primary-container/10 p-gutter-card flex flex-col gap-4 relative">
          <h3 className="font-headline-md text-headline-md text-primary-container flex items-center gap-2 border-b border-outline-variant/20 pb-2">
            <span className="material-symbols-outlined text-secondary-fixed-dim" style={{ fontVariationSettings: "'FILL' 1" }}>
              health_and_safety
            </span>
            <span>Medical Advice</span>
          </h3>
          <ul className="flex flex-col gap-5">
            <li className="flex items-start gap-3">
              <div className="bg-primary-container/10 p-1.5 rounded-full mt-0.5 text-primary-container">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>bed</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body-lg text-body-lg text-on-surface font-semibold">Strict Rest</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Isolate in a well-ventilated room. Minimize physical exertion to allow immune system response.
                </span>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="bg-primary-container/10 p-1.5 rounded-full mt-0.5 text-primary-container">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>water_drop</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body-lg text-body-lg text-on-surface font-semibold">Aggressive Hydration</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Maintain constant fluid intake. ORS solution is recommended over plain water.
                </span>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="bg-primary-container/10 p-1.5 rounded-full mt-0.5 text-primary-container">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>device_thermostat</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body-lg text-body-lg text-on-surface font-semibold">Monitor Temperature</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  {report?.advice || 'Log vitals every 4 hours. If temperature exceeds 102°F consistently, notify sector emergency via the app.'}
                </span>
              </div>
            </li>
          </ul>
        </section>

        <div className="flex-1"></div>

        {/* Muted Disclaimer */}
        <div className="flex flex-col items-center gap-2 mt-stack-md">
          <span className="material-symbols-outlined text-outline text-[24px]">verified_user</span>
          <p className="font-body-sm text-body-sm text-outline text-center px-4 max-w-sm">
            This diagnosis is verified by Sehat Rabta medical authorities. Strict adherence is mandated for community safety.
          </p>
        </div>

        {/* Call to Action */}
        <div className="pb-stack-lg pt-stack-sm">
          <button 
            onClick={() => navigate('/patient/dashboard')}
            className="w-full border-[1.5px] border-primary-container text-primary-container bg-transparent hover:bg-primary-container/5 rounded-full py-3.5 font-label-caps text-label-caps flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.98] font-bold"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>BACK TO DASHBOARD</span>
          </button>
        </div>
      </main>
    </div>
  );
}

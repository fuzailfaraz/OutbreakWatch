import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppContext } from './AppContext';

export default function DiagnosisForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { fetchReportById, diagnoseReport, generateAIQuestions } = useContext(AppContext);
  const [report, setReport] = useState(null);
  const [disease, setDisease] = useState('');
  const [advice, setAdvice] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    fetchReportById(id)
      .then(data => {
        setReport(data);
        setDisease(data.disease || '');
        setAdvice(data.advice || '');
      })
      .catch(err => console.error('Failed to load report:', err))
      .finally(() => setIsLoading(false));
  }, [id, fetchReportById]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!disease.trim()) {
      alert('Please enter a diagnosis disease.');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await diagnoseReport(id, disease.trim(), advice.trim());
      alert('Diagnosis submitted successfully!');
      navigate('/doctor/dashboard');
    } catch (err) {
      console.error(err);
      alert('Failed to submit diagnosis: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateAIQuestions = async () => {
    setIsAiLoading(true);
    try {
      await generateAIQuestions(id);
      alert('Follow-up questions generated successfully!');
      // Reload report
      const updated = await fetchReportById(id);
      setReport(updated);
    } catch (err) {
      console.error(err);
      alert('Failed to generate questions: ' + err.message);
    } finally {
      setIsAiLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center paper-texture">
        <div className="text-center flex flex-col items-center gap-2">
          <span className="material-symbols-outlined animate-spin text-3xl text-primary-container">progress_activity</span>
          <span>Loading case details...</span>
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
          <h1 className="text-headline-lg-mobile font-headline-lg-mobile font-bold text-primary-container">Finalize Diagnosis</h1>
        </div>
      </header>

      <main className="px-margin-mobile pt-stack-lg max-w-md mx-auto">
        <section className="bg-[#F7F4EC]/95 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm mb-6">
          <h2 className="text-headline-md font-headline-md text-primary-container mb-2">Case Summary</h2>
          <div className="space-y-1 text-on-surface-variant font-body-sm">
            <p><strong className="text-primary-container">Patient:</strong> {report?.patient_name || 'Ali Khan'}</p>
            <p><strong className="text-primary-container">Sector:</strong> {report?.sector || 'G-11'}</p>
            <p><strong className="text-primary-container">Symptoms:</strong> {report?.symptoms?.join(', ')}</p>
            {report?.description && (
              <p><strong className="text-primary-container">Note:</strong> "{report?.description}"</p>
            )}
            {report?.ai_answers && (
              <div className="mt-3 pt-3 border-t border-outline-variant/30">
                <span className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1">AI Follow-up Answers</span>
                <ul className="space-y-1 text-xs">
                  {report.ai_questions?.map((q, idx) => (
                    <li key={idx} className="bg-surface p-2 rounded border border-outline-variant/30">
                      <p className="font-semibold text-primary-container">Q: {q}</p>
                      <p className="text-on-surface mt-0.5">A: {report.ai_answers[idx] || 'No response'}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Generate AI Questions option if not already generated */}
        {(!report?.ai_questions || report.ai_questions.length === 0) && report?.status !== 'diagnosed' && (
          <section className="bg-[#F7F4EC]/95 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm mb-6 flex flex-col gap-3">
            <div>
              <h3 className="font-headline-md text-primary-container flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#C9A227]">temp_preferences_custom</span>
                <span>Need more information?</span>
              </h3>
              <p className="font-body-sm text-on-surface-variant mt-1">
                You can ask the AI epidemiologist to formulate customized questions for this patient to answer.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateAIQuestions}
              disabled={isAiLoading}
              className="w-full bg-[#1B3A2E] text-white py-2.5 rounded-lg font-label-caps text-xs flex items-center justify-center gap-2 hover:bg-primary transition-colors border border-primary-container/10"
            >
              {isAiLoading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                  <span>Generating Questions...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">psychology</span>
                  <span>Generate Follow-Up Questions</span>
                </>
              )}
            </button>
          </section>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-[#F7F4EC]/90 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm">
            <div className="mb-4">
              <label className="block text-label-caps font-label-caps text-on-surface-variant mb-2 uppercase tracking-wider" htmlFor="disease">
                Disease Diagnosis
              </label>
              <input 
                className="w-full bg-[#F7F4EC] border border-primary-container/20 rounded-lg p-3 text-body-lg font-body-lg text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container outline-none transition-all placeholder:text-primary-container/30" 
                id="disease" 
                placeholder="e.g. Gastroenteritis, Suspected Dengue"
                value={disease}
                onChange={(e) => setDisease(e.target.value)}
                required
              />
            </div>
            
            <div>
              <label className="block text-label-caps font-label-caps text-on-surface-variant mb-2 uppercase tracking-wider" htmlFor="advice">
                Clinical Advice / Prescription
              </label>
              <textarea 
                className="w-full bg-[#F7F4EC] border border-primary-container/20 rounded-lg p-3 text-body-lg font-body-lg text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container outline-none transition-all placeholder:text-primary-container/30" 
                id="advice" 
                placeholder="Prescribe ORS, paracetamol, isolate for 3 days..." 
                rows="5"
                value={advice}
                onChange={(e) => setAdvice(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Sticky Bottom Action */}
          <div className="fixed bottom-0 left-0 w-full bg-[#EDE8DC] border-t border-primary-container/10 p-4 pb-safe shadow-[0_-4px_16px_rgba(0,0,0,0.05)] z-50">
            <div className="max-w-md mx-auto">
              <button 
                className="w-full bg-primary-container text-[#F7F4EC] font-headline-md text-headline-md py-4 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md hover:bg-primary"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="material-symbols-outlined animate-spin">progress_activity</span>
                    <span>Submitting Diagnosis...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">assignment_turned_in</span>
                    <span>Submit &amp; Close Case</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppContext } from './AppContext';

export default function FollowUpChat() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { fetchReportById, submitAIAnswers } = useContext(AppContext);
  const [report, setReport] = useState(null);
  const [answers, setAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchReportById(id)
      .then(data => {
        setReport(data);
        // Initialize answers dict
        const initial = {};
        if (data.ai_questions) {
          data.ai_questions.forEach((q, idx) => {
            initial[idx] = '';
          });
        }
        setAnswers(initial);
      })
      .catch(err => console.error('Failed to load report:', err))
      .finally(() => setIsLoading(false));
  }, [id, fetchReportById]);

  const handleInputChange = (idx, value) => {
    setAnswers(prev => ({
      ...prev,
      [idx]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Convert answers map to array matching ai_questions order
    const answersArray = (report.ai_questions || []).map((_, idx) => answers[idx] || 'No answer');
    
    setIsSubmitting(true);
    try {
      await submitAIAnswers(id, answersArray);
      alert('Answers submitted successfully!');
      navigate('/patient/dashboard');
    } catch (err) {
      console.error(err);
      alert('Failed to submit answers: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center paper-texture">
        <div className="text-center flex flex-col items-center gap-2">
          <span className="material-symbols-outlined animate-spin text-3xl text-primary-container">progress_activity</span>
          <span>Loading questions...</span>
        </div>
      </div>
    );
  }

  if (!report || !report.ai_questions || report.ai_questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center paper-texture p-6">
        <div className="text-center max-w-sm bg-surface-bright p-6 rounded-xl border border-primary-container/10 shadow-sm flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-[#D99B33]">warning</span>
          <h2 className="font-headline-md text-primary-container">No Questions Pending</h2>
          <p className="font-body-sm text-on-surface-variant">There are no follow-up questions currently generated for this report.</p>
          <button onClick={() => navigate('/patient/dashboard')} className="w-full bg-primary-container text-white py-3 rounded-lg font-label-caps">
            Back to Dashboard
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
          <h1 className="text-headline-lg-mobile font-headline-lg-mobile font-bold text-primary-container">AI Follow-up</h1>
        </div>
      </header>

      <main className="px-margin-mobile pt-stack-lg max-w-md mx-auto">
        <div className="bg-[#F7F4EC]/95 backdrop-blur-md rounded-xl p-5 border-l-4 border-l-secondary-fixed-dim border border-primary-container/10 shadow-sm mb-6 flex gap-3">
          <span className="material-symbols-outlined text-secondary-fixed-dim text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            temp_preferences_custom
          </span>
          <div>
            <h2 className="font-headline-md text-primary-container leading-tight">Additional Information Needed</h2>
            <p className="font-body-sm text-on-surface-variant mt-1">
              To assist medical officials, please answer these AI-generated questions regarding your reported symptoms.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {report.ai_questions.map((question, idx) => (
            <div key={idx} className="bg-[#F7F4EC]/90 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm">
              <label className="block font-body-lg font-semibold text-primary-container mb-3" htmlFor={`question-${idx}`}>
                {question}
              </label>
              <textarea 
                className="w-full bg-[#F7F4EC] border border-primary-container/20 rounded-lg p-3 text-body-lg font-body-lg text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container outline-none transition-all placeholder:text-primary-container/30" 
                id={`question-${idx}`}
                placeholder="Type your response here..." 
                rows="3"
                value={answers[idx] || ''}
                onChange={(e) => handleInputChange(idx, e.target.value)}
                required
              />
            </div>
          ))}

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
                    <span>Submitting Answers...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">send</span>
                    <span>Submit Answers</span>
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

import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppContext } from './AppContext';

export default function EscalationAlert() {
  const navigate = useNavigate();
  const { escalationId } = useParams();
  const { fetchEscalations, sendEscalationEmail, escalations } = useContext(AppContext);
  const [escalation, setEscalation] = useState(null);
  const [recipient, setRecipient] = useState('dho.islamabad@health.gov.pk');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    fetchEscalations()
      .then(data => {
        const found = data.find(e => e.id === escalationId);
        setEscalation(found);
      })
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, [escalationId, fetchEscalations]);

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!recipient.trim()) {
      alert('Please enter a recipient email.');
      return;
    }

    setIsSending(true);
    try {
      const res = await sendEscalationEmail(escalationId, recipient.trim());
      alert('Official email alert sent! Status: ' + res.delivery.from + ' -> ' + res.delivery.to + ' (' + res.escalation.email_status + ')');
      // Reload escalation state
      const refreshed = await fetchEscalations();
      const found = refreshed.find(e => e.id === escalationId);
      setEscalation(found);
    } catch (err) {
      console.error(err);
      alert('Failed to send email: ' + err.message);
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center paper-texture">
        <div className="text-center flex flex-col items-center gap-2">
          <span className="material-symbols-outlined animate-spin text-3xl text-primary-container">progress_activity</span>
          <span>Loading alert report...</span>
        </div>
      </div>
    );
  }

  if (!escalation) {
    return (
      <div className="min-h-screen flex items-center justify-center paper-texture p-6">
        <div className="text-center max-w-sm bg-surface-bright p-6 rounded-xl border border-primary-container/10 shadow-sm flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-[#A0392E]">warning</span>
          <h2 className="font-headline-md text-primary-container">Alert Report Not Found</h2>
          <p className="font-body-sm text-on-surface-variant">The requested escalation record could not be located.</p>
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
            onClick={() => navigate('/doctor/risk-map')}
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-headline-lg-mobile font-headline-lg-mobile font-bold text-primary-container">Official Alert</h1>
        </div>
      </header>

      <main className="px-margin-mobile pt-stack-lg max-w-md mx-auto flex flex-col gap-6">
        {/* Status banner */}
        <section className={`rounded-xl p-4 border flex gap-3 ${
          escalation.email_status === 'sent' || escalation.email_status === 'simulated'
            ? 'bg-[#4C8C6B]/15 border-[#4C8C6B]/30'
            : 'bg-[#D99B33]/15 border-[#D99B33]/30'
        }`}>
          <span className={`material-symbols-outlined text-2xl ${
            escalation.email_status === 'sent' || escalation.email_status === 'simulated'
              ? 'text-[#4C8C6B]'
              : 'text-[#D99B33]'
          }`}>
            {escalation.email_status === 'sent' || escalation.email_status === 'simulated' ? 'check_circle' : 'pending'}
          </span>
          <div>
            <h2 className="font-headline-md text-primary-container leading-tight">
              Report Status: {escalation.email_status === 'sent' || escalation.email_status === 'simulated' ? 'ALERT TRANSMITTED' : 'PENDING DISPATCH'}
            </h2>
            {escalation.recipient_email && (
              <p className="font-body-sm text-on-surface-variant mt-1 text-xs">
                Sent to: {escalation.recipient_email} at {new Date(escalation.emailed_at).toLocaleString()}
              </p>
            )}
          </div>
        </section>

        {/* Email Recipient Input Form (only if not sent/simulated yet) */}
        {!(escalation.email_status === 'sent' || escalation.email_status === 'simulated') && (
          <form onSubmit={handleSendEmail} className="bg-[#F7F4EC]/95 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm flex flex-col gap-4">
            <div>
              <label className="block text-label-caps font-label-caps text-on-surface-variant mb-2 uppercase tracking-wider" htmlFor="recipient">
                Official Email Recipient
              </label>
              <input 
                className="w-full bg-[#F7F4EC] border border-primary-container/20 rounded-lg p-3 text-body-lg font-body-lg text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container outline-none transition-all" 
                id="recipient" 
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
                type="email"
              />
            </div>
            <button 
              type="submit"
              disabled={isSending}
              className="w-full bg-primary-container text-white py-3 rounded-lg font-label-caps flex items-center justify-center gap-2 hover:bg-primary transition-colors"
            >
              {isSending ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                  <span>Sending email...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">mail</span>
                  <span>Send Official Alert</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Generated Report Body Preview */}
        <section className="bg-[#F7F4EC]/95 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm flex flex-col gap-2">
          <h3 className="text-body-lg font-bold text-primary-container flex items-center gap-1.5 border-b border-outline-variant/30 pb-2">
            <span className="material-symbols-outlined text-[#A0392E]">text_snippet</span>
            <span>Alert Report Content</span>
          </h3>
          <pre className="font-mono text-xs text-on-surface-variant whitespace-pre-wrap leading-relaxed bg-[#EDE8DC] p-3 rounded border border-outline-variant/20 max-h-96 overflow-y-auto">
            {escalation.report_body}
          </pre>
        </section>
      </main>
    </div>
  );
}

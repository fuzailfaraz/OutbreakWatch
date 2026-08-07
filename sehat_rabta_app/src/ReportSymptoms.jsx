import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from './AppContext';

export default function ReportSymptoms() {
  const navigate = useNavigate();
  const { addReport } = useContext(AppContext);
  
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [details, setDetails] = useState('');
  const [sector, setSector] = useState('');
  const [onsetDate, setOnsetDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    setOnsetDate(today);
  }, []);

  const symptomsList = ['Fever', 'Cough', 'Diarrhea', 'Body Ache', 'Vomiting'];

  const toggleSymptom = (symptom) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(prev => prev.filter(s => s !== symptom));
    } else {
      setSelectedSymptoms(prev => [...prev, symptom]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedSymptoms.length === 0) {
      alert('Please select at least one symptom.');
      return;
    }
    if (!sector) {
      alert('Please select your sector.');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call and add to context
    setTimeout(() => {
      const newReport = addReport({
        name: 'Ahmed', // Mock current patient
        symptoms: selectedSymptoms,
        sector: sector,
        notes: details,
        age: '29'
      });
      
      setIsSubmitting(false);
      navigate('/patient/report-submitted', { state: { report: newReport } });
    }, 1200);
  };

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
          <h1 className="text-headline-lg-mobile font-headline-lg-mobile font-bold text-primary-container">Report Symptoms</h1>
        </div>
      </header>

      <main className="px-margin-mobile pt-stack-lg max-w-md mx-auto">
        <p className="text-body-lg font-body-lg text-on-surface-variant mb-stack-lg">
          Please detail your current symptoms. This information is confidential and helps health workers spot outbreak patterns early.
        </p>
        
        <form onSubmit={handleSubmit}>
          {/* Step 1: Symptoms */}
          <div className="bg-[#F7F4EC]/90 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm mb-6">
            <div className="flex items-center mb-stack-md">
              <div className="w-6 h-6 flex items-center justify-center rounded-full bg-primary-container text-[#F7F4EC] font-bold text-xs mr-3 shrink-0">
                1
              </div>
              <h2 className="text-headline-md font-headline-md text-primary-container">Symptom Description</h2>
            </div>
            
            <div className="mb-stack-md">
              <label className="block text-label-caps font-label-caps text-on-surface-variant mb-stack-sm uppercase">Common Symptoms</label>
              <div className="flex flex-wrap gap-2">
                {symptomsList.map((symptom) => {
                  const isSelected = selectedSymptoms.includes(symptom);
                  return (
                    <button
                      key={symptom}
                      type="button"
                      onClick={() => toggleSymptom(symptom)}
                      className={`px-3 py-1.5 rounded-full border text-body-sm font-body-sm transition-all duration-200 ${
                        isSelected
                          ? 'bg-primary-container text-surface-bright border-primary-container'
                          : 'border-primary-container/20 text-primary-container bg-transparent hover:bg-primary-container/5'
                      }`}
                    >
                      {symptom}
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div>
              <label className="block text-label-caps font-label-caps text-on-surface-variant mb-stack-sm uppercase" htmlFor="symptomDetails">Additional Details</label>
              <textarea 
                className="w-full bg-[#F7F4EC] border border-primary-container/20 rounded-lg p-3 text-body-lg font-body-lg text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container outline-none transition-all placeholder:text-primary-container/40" 
                id="symptomDetails" 
                placeholder="Please describe how you are feeling..." 
                rows="4"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
            </div>
          </div>

          {/* Step 2: Location */}
          <div className="bg-[#F7F4EC]/90 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm mb-6">
            <div className="flex items-center mb-stack-md">
              <div className="w-6 h-6 flex items-center justify-center rounded-full bg-primary-container text-[#F7F4EC] font-bold text-xs mr-3 shrink-0">
                2
              </div>
              <h2 className="text-headline-md font-headline-md text-primary-container">Location</h2>
            </div>
            <p className="text-body-sm font-body-sm text-on-surface-variant mb-stack-md">Select your primary sector in Islamabad.</p>
            <div className="relative">
              <select 
                className="w-full bg-[#F7F4EC] border border-primary-container/20 rounded-lg p-3 pr-10 text-body-lg font-body-lg text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container outline-none transition-all appearance-none" 
                id="sectorSelect"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                required
              >
                <option value="" disabled>Select Sector...</option>
                <option value="F-8">Sector F-8</option>
                <option value="G-9">Sector G-9</option>
                <option value="G-11">Sector G-11</option>
                <option value="I-8">Sector I-8</option>
                <option value="Soan Gardens">Soan Gardens</option>
                <option value="Other">Other</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-primary-container">
                <span className="material-symbols-outlined">expand_more</span>
              </div>
            </div>
          </div>

          {/* Step 3: Date */}
          <div className="bg-[#F7F4EC]/90 backdrop-blur-md rounded-xl p-5 border border-primary-container/10 shadow-sm mb-6">
            <div className="flex items-center mb-stack-md">
              <div className="w-6 h-6 flex items-center justify-center rounded-full bg-primary-container text-[#F7F4EC] font-bold text-xs mr-3 shrink-0">
                3
              </div>
              <h2 className="text-headline-md font-headline-md text-primary-container">Date of Onset</h2>
            </div>
            <p className="text-body-sm font-body-sm text-on-surface-variant mb-stack-md">When did you first notice these symptoms?</p>
            <input 
              className="w-full bg-[#F7F4EC] border border-primary-container/20 rounded-lg p-3 text-body-lg font-body-lg text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container outline-none transition-all" 
              id="onsetSelect" 
              type="date"
              value={onsetDate}
              onChange={(e) => setOnsetDate(e.target.value)}
              required
            />
          </div>

          {/* Spacer for fixed bottom button */}
          <div className="h-10"></div>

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
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">send</span>
                    <span>Submit Report</span>
                  </>
                )}
              </button>
              <p className="text-center text-[10px] text-on-surface-variant mt-2 opacity-80 flex items-center justify-center gap-1">
                <span className="material-symbols-outlined text-[12px] align-middle">security</span>
                <span>Data is encrypted and used for epidemic monitoring.</span>
              </p>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

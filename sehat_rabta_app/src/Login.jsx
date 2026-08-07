import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from './AppContext';
import logo from './assets/logo.png';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AppContext);
  const [role, setRole] = useState('patient');
  const [email, setEmail] = useState('rukhsana@demo.pk');
  const [password, setPassword] = useState('demo123');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Update email default when role toggles
  useEffect(() => {
    if (role === 'patient') {
      setEmail('rukhsana@demo.pk');
    } else {
      setEmail('doctor@demo.pk');
    }
  }, [role]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const loggedUser = await login(email);
      // Double check role alignment
      if (loggedUser.role !== role) {
        // Warning but let it go or force change role
        setRole(loggedUser.role);
      }
      
      if (loggedUser.role === 'doctor') {
        navigate('/doctor/dashboard');
      } else {
        navigate('/patient/dashboard');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden font-body-lg text-on-surface paper-texture">
      {/* Watermark Logo */}
      <div className="absolute -top-5 -right-5 text-[180px] text-primary-container/[0.03] pointer-events-none select-none z-0 transform rotate-[15deg]">
        <img src={logo} alt="" className="opacity-10 grayscale w-60" />
      </div>
      
      <main className="w-full max-w-md px-margin-mobile relative z-10">
        {/* Header */}
        <div className="text-center mb-stack-lg flex flex-col items-center">
          <div className="w-20 h-20 mb-4 rounded-full overflow-hidden shadow-lg border border-primary-container/20">
            <img src={logo} alt="Sehat Rabta Logo" className="w-full h-full object-cover" />
          </div>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-primary-container mb-stack-sm">
            Sehat Rabta
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            National Epidemic Monitoring System
          </p>
        </div>
        
        {/* Role Toggle */}
        <div className="flex bg-surface-container-high p-1 rounded-full mb-stack-lg shadow-sm border border-primary-container/5 relative z-10">
          <button 
            onClick={() => setRole('patient')}
            className={`flex-1 py-3 text-center rounded-full font-label-caps text-label-caps transition-all duration-200 ${
              role === 'patient' 
                ? 'bg-primary-container text-surface shadow-md' 
                : 'text-primary-container hover:bg-primary-container/5'
            }`}
          >
            Patient
          </button>
          <button 
            onClick={() => setRole('doctor')}
            className={`flex-1 py-3 text-center rounded-full font-label-caps text-label-caps transition-all duration-200 ${
              role === 'doctor' 
                ? 'bg-primary-container text-surface shadow-md' 
                : 'text-primary-container hover:bg-primary-container/5'
            }`}
          >
            Doctor
          </button>
        </div>
        
        {/* Login Form Container */}
        <div className="bg-[#F7F4EC]/85 backdrop-blur-md border border-primary-container/10 p-6 md:p-8 rounded-xl shadow-[0_6px_12px_rgba(0,0,0,0.08)] relative z-10">
          {errorMsg && (
            <div className="bg-error-container/20 border border-error/20 text-error text-body-sm rounded-lg p-3 mb-4 text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="space-y-stack-md">
              {/* Email Input */}
              <div>
                <label className="block font-label-caps text-label-caps text-on-surface-variant mb-stack-sm ml-1" htmlFor="email">
                  Email Address
                </label>
                <div className="bg-[#F7F4EC] border border-primary-container/10 focus-within:border-primary-container focus-within:border-2 rounded-lg flex items-center px-4 py-3 transition-colors duration-200">
                  <span className="material-symbols-outlined text-primary-container/40 mr-3">mail</span>
                  <input 
                    className="w-full bg-transparent border-none focus:outline-none focus:ring-0 font-body-lg text-body-lg text-on-surface placeholder-primary-container/40" 
                    id="email" 
                    placeholder={role === 'patient' ? "rukhsana@demo.pk" : "doctor@demo.pk"} 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                    type="email"
                  />
                </div>
              </div>
              
              {/* Password Input */}
              <div>
                <label className="block font-label-caps text-label-caps text-on-surface-variant mb-stack-sm ml-1" htmlFor="password">
                  Password
                </label>
                <div className="bg-[#F7F4EC] border border-primary-container/10 focus-within:border-primary-container focus-within:border-2 rounded-lg flex items-center px-4 py-3 transition-colors duration-200">
                  <span className="material-symbols-outlined text-primary-container/40 mr-3">lock</span>
                  <input 
                    className="w-full bg-transparent border-none focus:outline-none focus:ring-0 font-body-lg text-body-lg text-on-surface placeholder-primary-container/40" 
                    id="password" 
                    placeholder="demo123" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                    type="password"
                  />
                  <button className="material-symbols-outlined text-primary-container/40 hover:text-primary-container focus:outline-none" type="button">
                    visibility_off
                  </button>
                </div>
              </div>
              
              <div className="flex justify-end pt-2">
                <a className="font-body-sm text-body-sm text-primary-container hover:underline font-semibold" href="#forgot">
                  Forgot password?
                </a>
              </div>
            </div>
            
            {/* Action Button */}
            <button 
              className="w-full bg-primary-container text-[#F7F4EC] mt-stack-lg py-4 rounded-lg font-label-caps text-label-caps shadow-md hover:bg-primary transition-colors duration-200 flex items-center justify-center gap-2" 
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Log In</span>
                  <span className="material-symbols-outlined text-[18px]">login</span>
                </>
              )}
            </button>
          </form>
          
          <div className="mt-stack-lg text-center border-t border-primary-container/10 pt-stack-md">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Don't have an account? 
              <a className="font-label-caps text-label-caps text-primary-container hover:underline ml-1 font-bold" href="#create">
                Create Account
              </a>
            </p>
          </div>
        </div>
        
        {/* Footer Info */}
        <div className="mt-stack-lg text-center opacity-60">
          <p className="font-label-caps text-label-caps text-on-surface-variant">
            Official Government Utility
          </p>
        </div>
      </main>
    </div>
  );
}

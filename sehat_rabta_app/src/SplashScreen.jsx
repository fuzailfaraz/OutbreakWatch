import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from './assets/logo.png';

export default function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 3500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="paper-texture min-h-screen flex flex-col items-center justify-center p-margin-mobile relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-primary-container blur-[100px]"></div>
        <div className="absolute -bottom-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-[#C9A227] blur-[120px]"></div>
      </div>
      
      {/* Main Content Container */}
      <main className="relative z-10 flex flex-col items-center text-center max-w-sm w-full mx-auto">
        {/* Logo Mark */}
        <div className="mb-stack-lg relative animate-fade-up">
          <div className="w-40 h-40 rounded-full bg-surface-bright shadow-[0_4px_24px_rgba(27,58,46,0.15)] flex items-center justify-center border border-primary-container/10 relative z-10 overflow-hidden" style={{animation: 'pulseGlow 3s infinite'}}>
            <img src={logo} alt="Sehat Rabta Logo" className="w-full h-full object-cover" />
          </div>
          {/* Subtle ring around logo */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-[#C9A227]/20 -z-10"></div>
        </div>
        
        {/* App Name */}
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary-container mb-stack-sm tracking-tight animate-fade-up delay-100">
          Sehat Rabta
        </h1>
        
        {/* Tagline */}
        <p className="font-body-sm text-body-sm text-primary-container/70 mb-stack-lg animate-fade-up delay-200 uppercase tracking-widest font-semibold">
          See the Pattern. Save the Sector.
        </p>
        
        {/* Gold Accent Line */}
        <div className="w-12 h-1 bg-[#C9A227] rounded-full animate-fade-up delay-300 mx-auto"></div>
      </main>
      
      {/* Bottom utility/loading indicator */}
      <div className="absolute bottom-12 left-0 w-full flex justify-center animate-fade-up delay-300">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-primary-container/30 animate-[ping_1.5s_infinite]"></div>
          <div className="w-2 h-2 rounded-full bg-primary-container/30 animate-[ping_1.5s_0.2s_infinite]"></div>
          <div className="w-2 h-2 rounded-full bg-primary-container/30 animate-[ping_1.5s_0.4s_infinite]"></div>
        </div>
      </div>
    </div>
  );
}

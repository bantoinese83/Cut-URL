'use client';

import { useEffect } from 'react';

export default function AnimatedBackground() {
  useEffect(() => {
    // Initialize UnicornStudio background
    if (typeof window !== 'undefined') {
      // Check if script already exists
      const existingScript = document.querySelector('script[src*="unicornstudio.js"]');
      if (existingScript) {
        return;
      }

      // Load UnicornStudio script
      const script = document.createElement('script');
      script.src =
        'https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v1.4.29/dist/unicornStudio.umd.js';
      script.async = true;
      script.onload = () => {
        // Wait a bit for the script to fully initialize
        setTimeout(() => {
          if (window.UnicornStudio && typeof window.UnicornStudio.init === 'function') {
            try {
              window.UnicornStudio.init();
            } catch (error) {
              if (process.env.NODE_ENV === 'development') {
                console.error('Failed to initialize UnicornStudio:', error);
              }
            }
          }
        }, 200);
      };
      script.onerror = () => {
        if (process.env.NODE_ENV === 'development') {
          console.warn('Failed to load UnicornStudio script - using fallback background');
        }
      };
      document.head.appendChild(script);
    }
  }, []);

  return (
    <>
      {/* Base dark background */}
      <div className="fixed inset-0 bg-[#050505] -z-30"></div>

      {/* UnicornStudio animated background container */}
      <div
        className="fixed inset-0 -z-20"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)',
        }}
      >
        <div
          className="aura-background-component w-full h-full opacity-50 brightness-75"
          data-alpha-mask="80"
        >
          <div className="aura-background-component w-full h-full absolute inset-0">
            <div
              data-us-project="inzENTvhzS9plyop7Z6g"
              className="absolute inset-0 w-full h-full"
            ></div>
          </div>
        </div>
      </div>

      {/* Enhanced fallback animated gradient - always visible and more prominent */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        {/* Main animated gradient orbs - more visible and brighter */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 blur-[120px] w-[1200px] h-[500px] bg-gradient-to-b from-orange-500/60 via-amber-500/50 to-transparent rounded-full animate-pulse"></div>
        <div
          className="absolute bottom-0 right-1/4 blur-[140px] w-[900px] h-[400px] bg-gradient-to-t from-purple-500/50 via-pink-500/45 to-transparent rounded-full animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
        <div
          className="absolute top-1/4 left-1/4 blur-[100px] w-[800px] h-[600px] bg-gradient-to-r from-blue-500/45 via-cyan-500/40 to-transparent rounded-full animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>
        <div
          className="absolute top-1/2 right-1/3 blur-[110px] w-[700px] h-[500px] bg-gradient-to-br from-orange-400/40 via-red-500/35 to-transparent rounded-full animate-pulse"
          style={{ animationDelay: '0.5s' }}
        ></div>

        {/* Additional floating gradient orbs */}
        <div
          className="absolute bottom-1/4 left-1/3 blur-[130px] w-[600px] h-[400px] bg-gradient-to-tl from-amber-400/45 via-yellow-500/40 to-transparent rounded-full animate-pulse"
          style={{ animationDelay: '1.5s' }}
        ></div>

        {/* Extra bright accent gradients */}
        <div
          className="absolute top-1/3 right-1/4 blur-[150px] w-[500px] h-[450px] bg-gradient-to-bl from-orange-300/35 via-amber-400/30 to-transparent rounded-full animate-pulse"
          style={{ animationDelay: '0.8s' }}
        ></div>

        {/* Moving particles effect - more visible */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/3 w-3 h-3 bg-orange-400/60 rounded-full blur-sm animate-float-slow"></div>
          <div className="absolute top-1/2 right-1/3 w-4 h-4 bg-amber-400/50 rounded-full blur-sm animate-float-medium delay-500"></div>
          <div className="absolute bottom-1/3 left-1/2 w-3 h-3 bg-purple-400/60 rounded-full blur-sm animate-float-fast delay-1000"></div>
          <div className="absolute top-3/4 right-1/4 w-3.5 h-3.5 bg-pink-400/50 rounded-full blur-sm animate-float-slow delay-1500"></div>
          <div className="absolute top-1/3 right-1/2 w-2.5 h-2.5 bg-cyan-400/55 rounded-full blur-sm animate-float-medium delay-2000"></div>
          <div className="absolute bottom-1/2 left-1/4 w-3 h-3 bg-orange-300/50 rounded-full blur-sm animate-float-fast delay-2500"></div>
        </div>

        {/* Animated mesh gradient overlay for extra depth */}
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(circle at 20% 30%, rgba(249, 115, 22, 0.2) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(251, 191, 36, 0.2) 0%, transparent 50%), radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.15) 0%, transparent 50%)',
          }}
        ></div>
      </div>
    </>
  );
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    UnicornStudio?: {
      isInitialized?: boolean;
      init?: () => void;
    };
  }
}

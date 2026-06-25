import React from 'react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <main className="max-w-4xl w-full text-center space-y-8">
        <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">
          Moataz Digital Platform
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Enterprise-grade AI-powered modular monolith architecture. 
          Scalable, secure, and ready for production.
        </p>
        <div className="flex gap-4 justify-center">
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors">
            Get Started
          </button>
          <button className="px-6 py-3 bg-white text-slate-900 border border-slate-200 rounded-lg font-semibold hover:bg-slate-50 transition-colors">
            View Documentation
          </button>
        </div>
      </main>
      <footer className="mt-16 text-slate-400 text-sm">
        &copy; 2026 Moataz Digital Platform. All rights reserved.
      </footer>
    </div>
  );
}

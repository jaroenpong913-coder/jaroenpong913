import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { RequesterView } from './components/RequesterView';
import { AdminView } from './components/AdminView';

type View = 'REQUESTER' | 'ADMIN';

const App: React.FC = () => {
  // Initialize view based on URL hash
  const getInitialView = (): View => {
    const hash = window.location.hash;
    if (hash === '#admin') return 'ADMIN';
    return 'REQUESTER';
  };

  const [currentView, setCurrentView] = useState<View>(getInitialView);

  // Sync state with URL hash changes (e.g. back button)
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentView(getInitialView());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Update URL hash when changing view
  const changeView = (view: View) => {
    window.location.hash = view === 'ADMIN' ? '#admin' : '#requester';
    // State update will happen via the useEffect hashchange listener or we can set it directly for immediate feedback
    setCurrentView(view); 
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Header />
      
      {/* Navigation Tabs (Simulated Router) */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => changeView('REQUESTER')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                currentView === 'REQUESTER'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              หน้าผู้แจ้งซ่อม (Requester)
            </button>
            <button
              onClick={() => changeView('ADMIN')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                currentView === 'ADMIN'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              หน้าสำหรับช่าง/แอดมิน (Admin)
            </button>
          </div>
        </div>
      </div>

      <main className="pb-12">
        {currentView === 'REQUESTER' ? <RequesterView /> : <AdminView />}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} ฝ่ายซ่อมบำรุง. Powered by React & Tailwind.
        </div>
      </footer>
    </div>
  );
};

export default App;
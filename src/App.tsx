import React, { useState, useEffect } from 'react';
import { 
  Home, 
  PlusCircle, 
  ClipboardList, 
  MapPin, 
  Trash2, 
  X,
  Languages,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  LogOut,
  CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Language, 
  WasteReport, 
  TRANSLATIONS, 
  User,
  Status
} from './types';

// Components
import Auth from './components/Auth';
import HomeView from './components/HomeView';
import ReportForm from './components/ReportForm';
import ReportList from './components/ReportList';
import MapView from './components/MapView';

const REPORTS_KEY = 'reports';
const USERS_KEY = 'taka_users';
const SESSION_KEY = 'taka_session';

export default function App() {
  const [lang, setLang] = useState<Language>('sw');
  const [activeTab, setActiveTab] = useState<'home' | 'report' | 'list' | 'admin' | 'auth'>('home');
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [selectedReport, setSelectedReport] = useState<WasteReport | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const t = TRANSLATIONS[lang];

  // Initialize Session and Load Data
  useEffect(() => {
    // 1. Load session from localStorage (still useful for persistence across reloads)
    const savedSession = localStorage.getItem(SESSION_KEY);
    if (savedSession) {
      try {
        setUser(JSON.parse(savedSession));
      } catch (e) {
        localStorage.removeItem(SESSION_KEY);
      }
    }

    // 2. Load reports from server
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await fetch('/api/reports');
      if (response.ok) {
        const data = await response.json();
        setReports(data);
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    }
  };

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
    setActiveTab('home');
    showToast(`${t.welcome} ${newUser.username}`, 'success');
    fetchReports(); // Refresh reports after login
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
    setActiveTab('home');
  };

  const addReport = async (data: any) => {
    if (!user) return;
    const newReport: WasteReport = {
      ...data,
      id: Date.now().toString(),
      user: user.username,
      timestamp: Date.now(),
      status: 'pending'
    };
    
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReport)
      });

      if (response.ok) {
        setReports(prev => [newReport, ...prev]);
        setRefreshKey(prev => prev + 1);
        showToast(t.success, 'success');
        setActiveTab('list');
      } else {
        showToast('Failed to submit report', 'error');
      }
    } catch (error) {
      showToast('Network error', 'error');
    }
  };

  const deleteReport = async (report: WasteReport) => {
    const reportId = report.id;
    const confirmMsg = lang === 'sw' ? 'Je, una uhakika unataka kufuta ripoti hii?' : 'Are you sure you want to delete this report?';

    if (!window.confirm(confirmMsg)) {
      return;
    }

    try {
      const response = await fetch(`/api/reports/${reportId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setReports(prevReports => prevReports.filter(r => r.id !== reportId));
        setRefreshKey(prev => prev + 1);
        setSelectedReport(null);
        showToast(lang === 'sw' ? 'Imefutwa!' : 'Deleted!', 'success');
      } else {
        showToast('Failed to delete', 'error');
      }
    } catch (error) {
      showToast('Network error', 'error');
    }
  };

  const updateStatus = async (id: string, status: Status) => {
    try {
      const response = await fetch(`/api/reports/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        setReports(prev => prev.map(r => r.id === id ? { ...r, status } : r));
        setRefreshKey(prev => prev + 1);
        setSelectedReport(prev => prev ? { ...prev, status } : null);
        showToast(lang === 'sw' ? 'Hali imesasishwa!' : 'Status updated!', 'success');
      } else {
        showToast('Failed to update', 'error');
      }
    } catch (error) {
      showToast('Network error', 'error');
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const toggleLang = () => setLang(prev => prev === 'sw' ? 'en' : 'sw');

  const myReports = reports.filter(r => r.user === user?.username);

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto bg-slate-50 shadow-xl relative overflow-hidden">
      {/* Header */}
      <header className="bg-emerald-600 text-white p-4 pt-6 sticky top-0 z-30 shadow-md">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-display font-bold tracking-tight">{t.title}</h1>
            <p className="text-xs text-emerald-100 opacity-90">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={toggleLang}
              className="p-2 bg-emerald-700/50 rounded-full hover:bg-emerald-700 transition-colors flex items-center gap-1 text-xs font-medium"
            >
              <Languages size={16} />
              {lang === 'sw' ? 'EN' : 'SW'}
            </button>
            {user && (
              <button 
                onClick={handleLogout}
                className="p-2 bg-red-700/50 rounded-full hover:bg-red-700 transition-colors"
                title={t.logout}
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 p-4">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <HomeView 
              lang={lang} 
              user={user} 
              onReportClick={() => setActiveTab('report')}
              onAuthClick={() => setActiveTab('auth')}
            />
          )}

          {activeTab === 'auth' && (
            <Auth 
              lang={lang} 
              onLogin={handleLogin} 
            />
          )}

          {activeTab === 'report' && (
            <motion.div 
              key="report"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {!user ? (
                <div className="p-8 text-center space-y-4">
                  <AlertCircle size={48} className="mx-auto text-amber-500" />
                  <p className="text-slate-600 font-medium">{lang === 'sw' ? 'Tafadhali ingia kwanza ili kuripoti.' : 'Please login first to report.'}</p>
                  <button onClick={() => setActiveTab('auth')} className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold">{t.login}</button>
                </div>
              ) : user.role === 'admin' ? (
                <div className="p-8 text-center space-y-4">
                  <ShieldAlert size={48} className="mx-auto text-red-500" />
                  <p className="text-slate-600 font-medium">{lang === 'sw' ? 'Wasimamizi hawawezi kutuma ripoti.' : 'Admins cannot submit reports.'}</p>
                  <button onClick={() => setActiveTab('admin')} className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold">{t.admin}</button>
                </div>
              ) : (
                <ReportForm 
                  lang={lang} 
                  user={user.username}
                  onSubmit={addReport} 
                />
              )}
            </motion.div>
          )}

          {activeTab === 'list' && (
            <motion.div 
              key="list"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <h2 className="text-xl font-display font-bold text-slate-800">{t.myReports}</h2>
              
              {!user ? (
                <div className="p-8 text-center space-y-4">
                  <ClipboardList size={48} className="mx-auto text-slate-300" />
                  <p className="text-slate-400 text-sm">{t.noReports}</p>
                  <button onClick={() => setActiveTab('auth')} className="text-emerald-600 font-bold">{t.login}</button>
                </div>
              ) : (
                <>
                  <MapView reports={myReports} lang={lang} onMarkerClick={setSelectedReport} />
                  <ReportList 
                    reports={myReports} 
                    lang={lang} 
                    onReportClick={setSelectedReport} 
                  />
                  {myReports.length === 0 && (
                    <div className="bg-slate-100 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center space-y-4">
                      <p className="text-slate-400 text-sm">{t.noReports}</p>
                      <button onClick={() => setActiveTab('report')} className="text-emerald-600 font-bold">{t.reportNow}</button>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}

          {activeTab === 'admin' && user?.role === 'admin' && (
            <motion.div 
              key="admin"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <h2 className="text-xl font-display font-bold text-slate-800 flex items-center gap-2">
                <ShieldAlert className="text-red-500" size={24} />
                {t.admin}
              </h2>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">{t.total}</p>
                  <p className="text-xl font-display font-bold text-slate-800">{reports.length}</p>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">{t.pending}</p>
                  <p className="text-xl font-display font-bold text-amber-500">{reports.filter(r => r.status === 'pending').length}</p>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">{t.collected}</p>
                  <p className="text-xl font-display font-bold text-emerald-500">{reports.filter(r => r.status === 'collected').length}</p>
                </div>
              </div>

              <MapView reports={reports} lang={lang} onMarkerClick={setSelectedReport} />
              <ReportList 
                reports={reports} 
                lang={lang} 
                isAdmin 
                onReportClick={setSelectedReport} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-slate-200 fixed bottom-0 left-0 right-0 max-w-md mx-auto z-40 safe-bottom">
        <div className="flex justify-around items-center h-16">
          <NavButton 
            active={activeTab === 'home'} 
            onClick={() => setActiveTab('home')}
            icon={<Home size={20} />}
            label={t.home}
          />
          {user?.role !== 'admin' && (
            <NavButton 
              active={activeTab === 'report'} 
              onClick={() => setActiveTab('report')}
              icon={<PlusCircle size={20} />}
              label={t.report}
            />
          )}
          <NavButton 
            active={activeTab === 'list'} 
            onClick={() => setActiveTab('list')}
            icon={<ClipboardList size={20} />}
            label={lang === 'sw' ? 'Ripoti' : 'Reports'}
          />
          {user?.role === 'admin' && (
            <NavButton 
              active={activeTab === 'admin'} 
              onClick={() => setActiveTab('admin')}
              icon={<ShieldAlert size={20} />}
              label={t.admin}
            />
          )}
        </div>
      </nav>

      {/* Modal Details */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white w-full max-w-md rounded-t-3xl p-6 space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-display font-bold text-slate-800">{t.details}</h2>
                  <p className="text-xs text-slate-400">{new Date(selectedReport.timestamp).toLocaleString()}</p>
                </div>
                <button onClick={() => setSelectedReport(null)} className="p-2 bg-slate-100 rounded-full text-slate-500"><X size={20} /></button>
              </div>

              {selectedReport.photo && (
                <div className="rounded-2xl overflow-hidden aspect-video bg-slate-100">
                  <img src={selectedReport.photo} alt="Waste" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{t.location}</p>
                  <p className="text-sm font-semibold flex items-center gap-1"><MapPin size={14} className="text-emerald-500" />{selectedReport.location}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{t.wasteType}</p>
                  <p className="text-sm font-semibold">{t.types[selectedReport.wasteType]}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{t.status}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${selectedReport.status === 'collected' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {selectedReport.status === 'collected' ? t.collected : t.pending}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">User</p>
                  <p className="text-sm font-semibold">{selectedReport.user}</p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{t.description}</p>
                <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">{selectedReport.description}</p>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                {user?.role === 'admin' && selectedReport.status === 'pending' && (
                  <button 
                    onClick={() => updateStatus(selectedReport.id, 'collected')}
                    className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={20} />
                    {t.markCollected}
                  </button>
                )}
                {(user?.role === 'admin' || (user?.username === selectedReport.user && selectedReport.status === 'pending')) && (
                  <button 
                    onClick={() => deleteReport(selectedReport)}
                    className="w-full py-4 bg-red-50 text-red-600 border border-red-100 rounded-2xl font-bold flex items-center justify-center gap-2"
                  >
                    <Trash2 size={20} />
                    {t.deleteReport}
                  </button>
                )}
                <button onClick={() => setSelectedReport(null)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold">{t.close}</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-20 left-4 right-4 max-w-sm mx-auto z-50 p-4 rounded-2xl shadow-xl flex items-center gap-3 border ${
              toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <p className="text-sm font-medium">{toast.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-colors ${active ? 'text-emerald-600' : 'text-slate-400'}`}>
      <div className={`p-1 rounded-lg ${active ? 'bg-emerald-50' : ''}`}>{icon}</div>
      <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
    </button>
  );
}

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Menu,
  X,
  Home,
  History,
  Bell,
  MessageSquare,
  LogOut,
  ChevronRight,
  GraduationCap
} from 'lucide-react';
import About from './pages/About';
import HistoryPage from './pages/HistoryPage';
import Notifications from './pages/Notifications';
import AskQuery from './pages/AskQuery';
import PredictionForm from './pages/PredictionForm';

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const { logout, currentUser } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  const menuItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'about', label: 'About', icon: GraduationCap },
    { id: 'history', label: 'History', icon: History },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'query', label: 'Ask Query', icon: MessageSquare },
  ];

  // Latest colleges state (populated from backend or localStorage)
  const [latestColleges, setLatestColleges] = useState<Array<{ name: string; info?: string; image?: string }>>([]);

  // Load colleges from backend with localStorage fallback
  const loadLatestColleges = async () => {
    try {
      const res = await fetch('/api/colleges');
      if (!res.ok) throw new Error('Failed to fetch colleges');
      const data = await res.json();
      if (data && data.colleges) {
        const backendMapped = data.colleges.map((c: any) => {
          const defaultImage = 'https://images.pexels.com/photos/1454360/pexels-photo-1454360.jpeg?auto=compress&cs=tinysrgb&w=400';
          let img = c.imageUrl || c.image || defaultImage;
          // ensure we have an absolute http(s) URL; otherwise use default
          try {
            if (typeof img !== 'string' || !/^https?:\/\//i.test(img.trim())) img = defaultImage;
          } catch (e) {
            img = defaultImage;
          }
          return {
            name: c.name || c.college_name || 'Unknown College',
            info: c.description || c.info || `Updated ${c.created_at ? new Date(c.created_at).toLocaleDateString() : ''}`,
            image: img,
          };
        });

        // merge with imported_colleges from localStorage (if any)
        let imported: Array<any> = [];
        try {
          const j = localStorage.getItem('imported_colleges');
          imported = j ? JSON.parse(j) : [];
        } catch (e) {
          imported = [];
        }

        const importedMapped = imported.map((c: any) => ({
          name: c.name || c.college_name || 'Unknown College',
          info: c.description || c.info || c.location || '',
          image: (typeof c.imageUrl === 'string' && /^https?:\/\//i.test(c.imageUrl.trim())) ? c.imageUrl : (c.image || ''),
        }));

        // dedupe by name, prefer backend data but keep imported if backend lacks image/info
        const combinedMap: Record<string, any> = {};
        [...backendMapped, ...importedMapped].forEach((c) => {
          const key = (c.name || '').trim();
          if (!key) return;
          if (!combinedMap[key]) combinedMap[key] = c;
          else {
            // prefer existing (backendMapped earlier), but fill missing fields
            const existing = combinedMap[key];
            if ((!existing.image || existing.image === '') && c.image) existing.image = c.image;
            if ((!existing.info || existing.info === '') && c.info) existing.info = c.info;
          }
        });

        const mapped = Object.values(combinedMap);
        setLatestColleges(mapped.slice(0, 10));
        localStorage.setItem('colleges', JSON.stringify(mapped));
        return;
      }
    } catch (e) {
      // fallback to localStorage
      const stored = localStorage.getItem('colleges');
      if (stored) {
        setLatestColleges(JSON.parse(stored).slice(0, 10));
        return;
      }
    }

    // default empty
    setLatestColleges([]);
  };

  const renderContent = () => {
    if (currentPage === 'prediction') {
      return <PredictionForm onBack={() => setCurrentPage('home')} />;
    }

    switch (currentPage) {
      case 'about':
        return <About />;
      case 'history':
        return <HistoryPage />;
      case 'notifications':
        return <Notifications />;
      case 'query':
        return <AskQuery />;
      default:
        return (
          <div className="space-y-8">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="relative h-64 bg-gradient-to-r from-blue-600 to-teal-500">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white p-6">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">Welcome to Rankora</h1>
                    <p className="text-lg md:text-xl opacity-90">Your EMCET Rank Prediction Partner</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <Bell className="w-6 h-6 mr-2 text-blue-600" />
                Latest Updates
              </h2>
              <div className="overflow-hidden">
                <div className="animate-scroll flex gap-6">
                  {[...latestColleges, ...latestColleges].map((college, index) => (
                    <div
                      key={index}
                      className="flex-shrink-0 w-80 bg-gradient-to-br from-blue-50 to-teal-50 rounded-lg p-4 border border-blue-200"
                    >
                      <img
                        src={college.image}
                        alt={college.name}
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.pexels.com/photos/1454360/pexels-photo-1454360.jpeg?auto=compress&cs=tinysrgb&w=400'; }}
                        className="w-full h-40 object-cover rounded-lg mb-3"
                      />
                      <h3 className="font-semibold text-gray-800 mb-2">{college.name}</h3>
                      <p className="text-sm text-gray-600">{college.info}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl shadow-lg p-8 text-white">
              <h2 className="text-3xl font-bold mb-4">Rankora</h2>
              <p className="text-lg mb-6 opacity-90">
                Get accurate predictions for EMCET college admissions based on your rank, category, and preferences.
                Our advanced algorithm analyzes previous years' data and current trends to provide you with the best possible predictions.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white bg-opacity-20 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Accurate Predictions</h3>
                  <p className="text-sm opacity-90">Based on historical data and trends</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Multiple Branches</h3>
                  <p className="text-sm opacity-90">Compare across different engineering branches</p>
                </div>
                <div className="bg-white bg-opacity-20 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Real-time Updates</h3>
                  <p className="text-sm opacity-90">Stay informed about new seat additions</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">EMCET Rank Prediction</h2>
              <p className="text-gray-600 mb-6">
                Our intelligent system helps you predict your chances of admission to various engineering colleges
                based on your EMCET rank, category, gender, and preferred branches.
              </p>
              <button
                onClick={() => setCurrentPage('prediction')}
                className="bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white font-semibold px-8 py-4 rounded-lg transition duration-200 transform hover:scale-105 flex items-center gap-2 shadow-lg"
              >
                Get Prediction
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        );
    }
  };

  // Load colleges on mount and listen for updates
  useState(() => {
    loadLatestColleges();
    const handler = () => loadLatestColleges();
    window.addEventListener('collegesUpdated', handler as EventListener);
    return () => window.removeEventListener('collegesUpdated', handler as EventListener);
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <div className="flex items-center ml-2">
                <GraduationCap className="w-8 h-8 text-blue-600" />
                <span className="ml-2 text-xl font-bold text-gray-800">Rankora</span>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-4">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`flex items-center px-4 py-2 rounded-lg transition ${
                    currentPage === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <item.icon className="w-5 h-5 mr-2" />
                  {item.label}
                </button>
              ))}
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 transition"
              >
                <LogOut className="w-5 h-5 mr-2" />
                Logout
              </button>
            </div>

            <div className="md:hidden flex items-center">
              <span className="text-sm text-gray-600">{currentUser?.email}</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        <aside
          className={`fixed md:sticky top-16 left-0 h-[calc(100vh-4rem)] bg-white shadow-lg transition-transform duration-300 ease-in-out z-30 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } md:translate-x-0 w-64`}
        >
          <div className="p-4 space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition ${
                  currentPage === item.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </button>
          </div>
        </aside>

        <main className="flex-1 p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

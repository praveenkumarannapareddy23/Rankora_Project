import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Settings,
  Building2,
  Plus,
  MessageSquare,
  Bell,
  LogOut,
  Users,
  TrendingUp
} from 'lucide-react';
import AddCollege from './admin/AddCollege';
import AddSeats from './admin/AddSeats';
import ManageCutoffs from './admin/ManageCutoffs';
import SendNotification from './admin/SendNotification';
import ViewQueries from './admin/ViewQueries';
import AdminDashboard from './admin/AdminDashboard';

export default function AdminPanel() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'add-college', label: 'Add College', icon: Building2 },
    { id: 'add-seats', label: 'Add Seats', icon: Plus },
    { id: 'cutoffs', label: 'Manage Cutoffs', icon: Settings },
    { id: 'notification', label: 'Send Notification', icon: Bell },
    { id: 'queries', label: 'View Queries', icon: MessageSquare },
  ];

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'add-college':
        return <AddCollege />;
      case 'add-seats':
        return <AddSeats />;
      case 'cutoffs':
        return <ManageCutoffs />;
      case 'notification':
        return <SendNotification />;
      case 'queries':
        return <ViewQueries />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gradient-to-r from-gray-800 to-gray-900 shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Settings className="w-8 h-8 text-white" />
              <span className="ml-2 text-xl font-bold text-white">Admin Panel</span>
            </div>
            <div className="flex items-center space-x-4">
              <Users className="w-5 h-5 text-white" />
              <span className="text-white">Administrator</span>
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition"
              >
                <LogOut className="w-5 h-5 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        <aside className="w-64 bg-white shadow-lg min-h-[calc(100vh-4rem)] sticky top-16">
          <div className="p-4 space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition ${
                  currentPage === item.id
                    ? 'bg-gray-800 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </button>
            ))}
          </div>
        </aside>

        <main className="flex-1 p-8">
          <div className="max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}

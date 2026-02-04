import { useState, useEffect } from 'react';
import { Building2, Users, MessageSquare, Bell } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalColleges: 0,
    totalQueries: 0,
    pendingQueries: 0,
    totalNotifications: 0
  });

  useEffect(() => {
    const colleges = localStorage.getItem('admin_colleges');
    const allQueries: any[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('queries_')) {
        const queries = JSON.parse(localStorage.getItem(key) || '[]');
        allQueries.push(...queries);
      }
    }

    const notifications = localStorage.getItem('notifications');

    setStats({
      totalColleges: colleges ? JSON.parse(colleges).length : 0,
      totalQueries: allQueries.length,
      pendingQueries: allQueries.filter(q => q.status === 'pending').length,
      totalNotifications: notifications ? JSON.parse(notifications).length : 3
    });
  }, []);

  const statCards = [
    {
      title: 'Total Colleges',
      value: stats.totalColleges,
      icon: Building2,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    {
      title: 'Total Queries',
      value: stats.totalQueries,
      icon: MessageSquare,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
    {
      title: 'Pending Queries',
      value: stats.pendingQueries,
      icon: Users,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600'
    },
    {
      title: 'Notifications Sent',
      value: stats.totalNotifications,
      icon: Bell,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Welcome to the Rankora Admin Panel</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition"
          >
            <div className={`h-2 bg-gradient-to-r ${stat.color}`}></div>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.bgColor} rounded-full p-3`}>
                  <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
                </div>
              </div>
              <p className="text-gray-600 font-medium">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
            <Building2 className="w-8 h-8 text-blue-600 mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Manage Colleges</h3>
            <p className="text-gray-600 text-sm">Add new colleges and manage existing college information</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
            <MessageSquare className="w-8 h-8 text-green-600 mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Handle Queries</h3>
            <p className="text-gray-600 text-sm">Respond to student queries and provide support</p>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6 border border-orange-200">
            <Bell className="w-8 h-8 text-orange-600 mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Send Notifications</h3>
            <p className="text-gray-600 text-sm">Notify students about seat updates and important announcements</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
            <Users className="w-8 h-8 text-purple-600 mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Manage Cutoffs</h3>
            <p className="text-gray-600 text-sm">Update cutoff ranks and seat availability</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl shadow-lg p-8 text-white">
        <h2 className="text-2xl font-bold mb-4">System Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white bg-opacity-10 rounded-lg p-4">
            <p className="text-sm opacity-80 mb-1">System Status</p>
            <p className="text-xl font-bold">Online</p>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4">
            <p className="text-sm opacity-80 mb-1">Last Updated</p>
            <p className="text-xl font-bold">{new Date().toLocaleDateString()}</p>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4">
            <p className="text-sm opacity-80 mb-1">Active Users</p>
            <p className="text-xl font-bold">Live</p>
          </div>
        </div>
      </div>
    </div>
  );
}

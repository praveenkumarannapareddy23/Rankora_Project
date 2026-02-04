import { useState, useEffect } from 'react';
import { Bell, AlertCircle, Info, CheckCircle } from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  created_at: string;
}

interface College {
  id?: string;
  name: string;
  location?: string;
  imageUrl?: string;
  description?: string;
  created_at?: string;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNotifications = () => {
  // Prefer fetching from backend
  fetch('/api/notifications')
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch');
          return res.json();
        })
        .then((data) => {
          if (data && data.notifications) {
            setNotifications(data.notifications);
            localStorage.setItem('notifications', JSON.stringify(data.notifications));
          }
        })
        .catch(() => {
          // fallback to local storage
          const storedNotifications = localStorage.getItem('notifications');
          if (storedNotifications) {
            setNotifications(JSON.parse(storedNotifications));
          } else {
            const defaultNotifications: Notification[] = [
              {
                id: '1',
                title: 'New Seats Added',
                message: 'JNTUH has added 50 new seats in Computer Science and Engineering',
                type: 'seat_update',
                created_at: new Date().toISOString()
              },
              {
                id: '2',
                title: 'Cutoff Update',
                message: 'Osmania University has released updated cutoff ranks for 2024',
                type: 'general',
                created_at: new Date(Date.now() - 86400000).toISOString()
              },
              {
                id: '3',
                title: 'Special Quota Announcement',
                message: 'Special quota seats available for SC/ST candidates in top colleges',
                type: 'seat_update',
                created_at: new Date(Date.now() - 172800000).toISOString()
              }
            ];
            localStorage.setItem('notifications', JSON.stringify(defaultNotifications));
            setNotifications(defaultNotifications);
          }
        });
      setLoading(false);
    };

        // load latest colleges (prefer backend)
        const loadColleges = () => {
          fetch('/api/colleges')
            .then((res) => {
              if (!res.ok) throw new Error('Failed to fetch colleges');
              return res.json();
            })
            .then((data) => {
              if (data && data.colleges) {
                setColleges(data.colleges.slice(0, 10));
                localStorage.setItem('colleges', JSON.stringify(data.colleges));
              }
            })
            .catch(() => {
              const stored = localStorage.getItem('colleges');
              if (stored) setColleges(JSON.parse(stored));
            });
        };

        loadColleges();

    loadNotifications();

    const handler = () => {
      const storedNotifications = localStorage.getItem('notifications');
      if (storedNotifications) setNotifications(JSON.parse(storedNotifications));
      // also refresh colleges
      const storedColleges = localStorage.getItem('colleges');
      if (storedColleges) setColleges(JSON.parse(storedColleges));
      // attempt backend refresh
  fetch('/api/colleges')
        .then((r) => r.ok && r.json())
        .then((d) => d && d.colleges && setColleges(d.colleges.slice(0,10)))
        .catch(() => {});
    };
    window.addEventListener('notificationsUpdated', handler as EventListener);

    const collegesHandler = (ev: Event) => {
      // try refresh from backend then fallback to storage
  fetch('/api/colleges')
        .then((res) => res.ok ? res.json() : Promise.reject())
        .then((data) => { if (data && data.colleges) setColleges(data.colleges.slice(0,10)); })
        .catch(() => {
          const stored = localStorage.getItem('colleges');
          if (stored) setColleges(JSON.parse(stored));
        });
    };
    window.addEventListener('collegesUpdated', collegesHandler as EventListener);

    const interval = setInterval(() => {
      const storedNotifications = localStorage.getItem('notifications');
      if (storedNotifications) {
        setNotifications(JSON.parse(storedNotifications));
      }
    }, 5000);

    return () => {
      clearInterval(interval);
      window.removeEventListener('notificationsUpdated', handler as EventListener);
      window.removeEventListener('collegesUpdated', collegesHandler as EventListener);
    };
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'seat_update':
        return <Bell className="w-6 h-6 text-blue-600" />;
      case 'warning':
        return <AlertCircle className="w-6 h-6 text-yellow-600" />;
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      default:
        return <Info className="w-6 h-6 text-gray-600" />;
    }
  };

  const getColorClass = (type: string) => {
    switch (type) {
      case 'seat_update':
        return 'from-blue-50 to-blue-100 border-blue-200';
      case 'warning':
        return 'from-yellow-50 to-yellow-100 border-yellow-200';
      case 'success':
        return 'from-green-50 to-green-100 border-green-200';
      default:
        return 'from-gray-50 to-gray-100 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center mb-6">
          <Bell className="w-8 h-8 text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">Notifications</h1>
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No notifications yet</p>
            <p className="text-gray-500 mt-2">We'll notify you about important updates</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`bg-gradient-to-r ${getColorClass(notification.type)} rounded-lg p-6 border transition hover:shadow-md`}
              >
                <div className="flex items-start">
                  <div className="flex-shrink-0 mr-4">
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      {notification.title}
                    </h3>
                    <p className="text-gray-600 mb-3">{notification.message}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(notification.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">
            <Info className="w-4 h-4 inline mr-2" />
            Notifications are updated in real-time. You'll receive alerts for new seat additions, cutoff updates, and important announcements.
          </p>
        </div>
      </div>
    </div>
  );
}

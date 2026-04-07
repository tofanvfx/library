import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, ChevronDown, X } from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import useUIStore from '../../stores/uiStore';
import { notificationsAPI, requestsAPI } from '../../api';
import toast from 'react-hot-toast';

export default function TopNavbar() {
  const { user, token } = useAuthStore();
  const { toggleSidebar } = useUIStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef(null);
  const userMenuRef = useRef(null);
  const isAdmin = user?.role === 'admin';

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  // Fetch notifications
  useEffect(() => {
    if (!token) return;
    const fetchNotifications = async () => {
      try {
        const res = await notificationsAPI.getAll();
        setNotifications(res.data);
      } catch (err) {
        // silent fail
      }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [token]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/category?search=${encodeURIComponent(search.trim())}`);
    }
  };

  const handleMarkRead = async () => {
    try {
      await notificationsAPI.markRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      // silent
    }
  };

  const handleApprove = async (requestId) => {
    try {
      await requestsAPI.approve(requestId);
      toast.success('Request approved!');
      setNotifications((prev) => prev.filter((n) => n.request_id !== requestId || n.type !== 'new_request'));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to approve');
    }
  };

  const handleReject = async (requestId) => {
    try {
      await requestsAPI.reject(requestId);
      toast.success('Request rejected');
      setNotifications((prev) => prev.filter((n) => n.request_id !== requestId || n.type !== 'new_request'));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to reject');
    }
  };

  return (
    <header className="h-16 min-h-[64px] bg-white border-b border-gray-100 flex items-center px-4 lg:px-6 gap-4">
      {/* Hamburger (mobile) */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-md mx-auto">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your favourite books"
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm
                       focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
                       transition-all placeholder:text-gray-400"
          />
        </div>
      </form>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {token ? (
          <>
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs) handleMarkRead(); }}
                className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 min-w-[18px] h-[18px] bg-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification dropdown */}
              {showNotifs && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-lg border border-gray-100 z-50 animate-fade-in overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-medium text-sm">Notifications</h3>
                    <button onClick={() => setShowNotifs(false)}>
                      <X className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-sm text-gray-400 text-center py-8">No notifications</p>
                    ) : (
                      notifications.slice(0, 20).map((notif) => (
                        <div
                          key={notif.id}
                          className={`px-4 py-3 border-b border-gray-50 ${
                            !notif.is_read ? 'bg-blue-50/40' : ''
                          }`}
                        >
                          <p className="text-sm text-gray-700">{notif.message}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(notif.created_at).toLocaleDateString()}
                          </p>
                          {/* Admin inline actions for new requests */}
                          {isAdmin && notif.type === 'new_request' && notif.request_id && (
                            <div className="flex gap-2 mt-2">
                              <button
                                onClick={() => handleApprove(notif.request_id)}
                                className="px-3 py-1 bg-success text-white text-xs rounded-md font-medium hover:opacity-90"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleReject(notif.request_id)}
                                className="px-3 py-1 bg-danger text-white text-xs rounded-md font-medium hover:opacity-90"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User avatar + menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-2 py-1.5 transition-colors"
              >
                <img
                  src={user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`}
                  alt={user?.full_name}
                  className="w-8 h-8 rounded-full bg-gray-200"
                />
                <span className="text-sm font-medium text-gray-700 hidden sm:block">
                  {user?.full_name}
                </span>
                <ChevronDown className="w-4 h-4 text-gray-400 hidden sm:block" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-12 w-48 bg-white rounded-xl shadow-lg border border-gray-100 z-50 animate-fade-in py-1">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium">{user?.full_name}</p>
                    <p className="text-xs text-gray-400">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => { navigate('/settings'); setShowUserMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-gray-600"
                  >
                    Settings
                  </button>
                  <button
                    onClick={() => { useAuthStore.getState().logout(); navigate('/'); setShowUserMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-red-500"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => navigate('/login')}
              className="btn-outline text-xs px-3 py-1.5"
            >
              Login
            </button>
            <button
              onClick={() => navigate('/login?tab=register')}
              className="btn-primary text-xs px-3 py-1.5"
            >
              Register
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

import { useState, useEffect, useRef } from 'react';
import { Bell, Clock, AlertCircle, MapPin, Loader } from 'lucide-react';
import { notificationAPI } from '../../services/api';
import { Link } from 'react-router-dom';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await notificationAPI.getRecent();
      if (res.success) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'COMPLAINT': return <AlertCircle className="w-4 h-4 text-red-600" />;
      case 'OUTPASS': return <MapPin className="w-4 h-4 text-purple-600" />;
      default: return <Bell className="w-4 h-4 text-blue-600" />;
    }
  };

  const getTimeAgo = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-lg transition-colors ${isOpen ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
      >
        <Bell className="w-[18px] h-[18px]" />
        {notifications.length > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-[320px] bg-white border border-gray-200 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.12)] z-[100] flex flex-col overflow-hidden animate-zoom-in">
          <div className="flex justify-between items-center p-4 border-b border-gray-100">
            <span className="text-[14px] font-bold text-gray-900">Notifications</span>
            <button className="text-[11px] text-purple-600 hover:underline">Mark all as read</button>
          </div>

          <div className="max-h-[360px] overflow-y-auto scrollbar-none">
            {isLoading && notifications.length === 0 ? (
              <div className="p-8 flex justify-center">
                <Loader className="w-5 h-5 animate-spin text-purple-600" />
              </div>
            ) : notifications.length > 0 ? (
              notifications.map((notif) => (
                <Link
                  key={notif._id}
                  to={notif.link}
                  onClick={() => setIsOpen(false)}
                  className="p-[12px_16px] border-b border-gray-100 flex gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${notif.type === 'COMPLAINT' ? 'bg-red-50' : 'bg-purple-50'}`}>
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] text-gray-800 font-bold leading-tight truncate">{notif.title}</div>
                    <div className="text-[12px] text-gray-500 mt-0.5 break-words">{notif.message}</div>
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1.5 uppercase font-bold tracking-wider">
                      <Clock className="w-3 h-3" />
                      {getTimeAgo(notif.time)}
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-10 text-center">
                <p className="text-[13px] text-gray-400">All caught up!</p>
              </div>
            )}
          </div>

          <div className="p-3 text-center border-t border-gray-100">
            <button className="text-[12px] text-purple-600 font-bold hover:underline">
              View Earlier Notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;

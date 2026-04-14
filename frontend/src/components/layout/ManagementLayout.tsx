import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  MapPin,
  Users,
  TrendingUp,
  Download,
  Settings,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import NotificationBell from '../common/NotificationBell';

const ManagementLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // ─── Auth Guard ───────────────────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (!token || !user) { navigate('/auth/management', { replace: true }); return; }
    try {
      const parsed = JSON.parse(user);
      if (parsed.role !== 'MANAGEMENT') navigate('/auth/management', { replace: true });
    } catch { navigate('/auth/management', { replace: true }); }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/', { replace: true });
  };

  const adminName = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}').name || 'Admin'; } catch { return 'Admin'; } })();
  const adminDepartment = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}').department || 'Management'; } catch { return 'Management'; } })();

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/management/dashboard' },
    { name: 'Complaints', icon: FileText, path: '/management/complaints' },
    { name: 'Outpass Overview', icon: MapPin, path: '/management/outpass' },
    { name: 'Users', icon: Users, path: '/management/users' },
    { name: 'Analytics', icon: TrendingUp, path: '/management/analytics' },
    { name: 'Reports', icon: Download, path: '/management/reports' },
    { name: 'Settings', icon: Settings, path: '/management/settings' },
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-screen w-[280px] bg-white border-r border-gray-200 flex flex-col z-50
        transition-transform duration-300 ease-in-out
        md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand Header */}
        <div className="p-6 pb-5 flex items-center justify-between md:justify-start mt-2">
          <div className="flex flex-col">
            <h1 className="text-gray-900 font-extrabold text-[22px] tracking-tight">SmartHostel</h1>
            <p className="text-gray-400 text-[13px] font-medium mt-0.5">Management Portal</p>
          </div>
          <button className="md:hidden text-gray-400 hover:text-gray-900" onClick={toggleSidebar}>
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation Menu */}
        <div className="flex-grow overflow-y-auto px-4 py-2 mt-4 scrollbar-none">
          <div className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path === '/management/dashboard' && location.pathname === '/management');
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={`
                    flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200
                    ${isActive 
                      ? 'bg-gray-100 text-gray-900 font-bold border-l-[3px] border-gray-900 rounded-l-none' 
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <item.icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="text-[14px] flex-grow">{item.name}</span>
                  {(item as any).badge && (
                    <span className={`
                      text-[10px] rounded-full px-2 py-0.5 font-bold min-w-[20px] text-center
                      ${item.name.includes('Complaints') ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-700'}
                    `}>
                      {(item as any).badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Logout (Bottom) */}
        <div className="mt-auto px-4 pb-8 border-t border-gray-100 pt-4">
          {!isLoggingOut ? (
            <button 
              onClick={() => setIsLoggingOut(true)}
              className="flex items-center gap-4 px-4 py-3 w-full text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-colors"
            >
              <LogOut className="w-[18px] h-[18px] shrink-0" />
              <span className="text-[14px] font-medium">Logout</span>
            </button>
          ) : (
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <p className="text-gray-700 text-sm mb-3 font-medium">Are you sure?</p>
              <div className="flex gap-2">
                <button 
                  onClick={handleLogout}
                  className="flex-1 bg-red-100 text-red-600 text-xs font-bold py-2 rounded-lg hover:bg-red-200 transition-colors"
                >
                  Yes
                </button>
                <button 
                  onClick={() => setIsLoggingOut(false)}
                  className="flex-1 bg-white border border-gray-300 text-gray-700 text-xs font-bold py-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  No
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 w-full md:ml-[280px] flex flex-col min-h-screen">
        {/* Top Header Navigation (Desktop/Mobile) */}
        <div className="bg-white border-b border-gray-200 h-[72px] px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4 flex-1">
            <button onClick={toggleSidebar} className="md:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg shrink-0">
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden md:flex relative w-full max-w-md">
              <input 
                type="text" 
                placeholder="Search..." 
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gray-400 transition-colors"
              />
              <svg className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          
          <div className="flex items-center gap-6 shrink-0">
            <NotificationBell />
            
            <div className="flex items-center gap-3 border-l border-gray-200 pl-6 cursor-pointer">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-[13px] font-bold text-gray-900 leading-tight">{adminName}</span>
                <span className="text-[11px] text-gray-500">{adminDepartment || 'Management'}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
        
        <Outlet />
      </main>
    </div>
  );
};

export default ManagementLayout;

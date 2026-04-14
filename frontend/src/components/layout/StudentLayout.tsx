import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { BarChart, Plus, FileText, MapPin, User, LogOut } from 'lucide-react';
import NotificationBell from '../common/NotificationBell';

const StudentLayout = () => {
  const navigate = useNavigate();

  // ─── Auth Guard ───────────────────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (!token || !user) {
      navigate('/auth/student', { replace: true });
      return;
    }
    try {
      const parsed = JSON.parse(user);
      if (parsed.role !== 'STUDENT') navigate('/auth/student', { replace: true });
    } catch {
      navigate('/auth/student', { replace: true });
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/', { replace: true });
  };

  const userName = (() => {
    try { return JSON.parse(localStorage.getItem('user') || '{}').name || 'Student'; } catch { return 'Student'; }
  })();

  const navItems = [
    { label: 'Dashboard', icon: BarChart, path: '/student/dashboard' },
    { label: 'Raise Complaint', icon: Plus, path: '/student/raise-complaint' },
    { label: 'My Complaints', icon: FileText, path: '/student/my-complaints' },
    { label: 'Apply Outpass', icon: Plus, path: '/student/apply-outpass' },
    { label: 'My Outpasses', icon: MapPin, path: '/student/my-outpasses' },
    { label: 'Profile', icon: User, path: '/student/profile' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar - Fixed */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col fixed h-full z-20 shadow-sm">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">SmartHostel</h2>
          <p className="text-slate-500 font-medium tracking-wide text-sm mt-1 uppercase tracking-tighter">Student Portal</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl font-bold text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 ml-72 flex flex-col">
        {/* Top Header */}
        <header className="h-[72px] bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
          <div className="flex-1"></div>
          <div className="flex items-center gap-6">
            <NotificationBell />
            <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-[13px] font-bold text-slate-900 leading-none">{userName}</p>
                <p className="text-[11px] text-slate-400 font-medium mt-1 uppercase">Student</p>
              </div>
              <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold border border-slate-200 text-sm">
                {userName.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        <main className="p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle, MapPin, Phone, Loader } from 'lucide-react';
import { complaintsAPI, outpassAPI, settingsAPI } from '../../services/api';

const StudentDashboard = () => {
  const [stats, setStats] = useState({ total: 0, pending: 0, resolved: 0, outpasses: 0 });
  const [recentComplaints, setRecentComplaints] = useState<any[]>([]);
  const [emergencyContact, setEmergencyContact] = useState('+91 108');
  const [isLoading, setIsLoading] = useState(true);
  const studentName = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}').name || 'Student'; } catch { return 'Student'; } })();

  useEffect(() => {
    const fetchAll = async () => {
      setIsLoading(true);
      try {
        const [cRes, oRes, sRes] = await Promise.all([
          complaintsAPI.getMy(),
          outpassAPI.getMy(),
          settingsAPI.get('emergency-ambulance'),
        ]);
        const complaints = cRes.data || [];
        const outpasses = oRes.data || [];
        setStats({
          total: complaints.length,
          pending: complaints.filter((c: any) => c.status === 'PENDING').length,
          resolved: complaints.filter((c: any) => c.status === 'RESOLVED').length,
          outpasses: outpasses.length,
        });
        setRecentComplaints(complaints.slice(0, 3));
        if (sRes.success && sRes.value) {
          setEmergencyContact(sRes.value);
        }
      } catch { /* silently fail */ }
      finally { setIsLoading(false); }
    };
    fetchAll();
  }, []);

  const getStatusColor = (s: string) => {
    switch (s?.toUpperCase()) {
      case 'RESOLVED': return 'bg-green-100 text-green-700 border-green-200';
      case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getPriorityColor = (p: string) => {
    switch (p?.toUpperCase()) {
      case 'EMERGENCY': return 'bg-red-100 text-red-700 border-red-200';
      case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'MEDIUM': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const fmt = (s: string) => s?.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) || '';

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in relative">

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 font-outfit">Dashboard</h1>
          <p className="text-slate-600 mt-1">Welcome back, <span className="font-semibold text-slate-800">{studentName}</span>!</p>
        </div>

        {/* SOS Emergency Button */}
        <a
          href={`tel:${emergencyContact.replace(/[^0-9+]/g, '')}`}
          className="group relative flex items-center gap-4 bg-red-600 hover:bg-red-700 text-white px-6 py-4 rounded-2xl shadow-lg shadow-red-600/30 transition-all hover:-translate-y-1 active:scale-95 overflow-hidden"
        >
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center animate-pulse">
            <Phone className="w-6 h-6 fill-current" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-80">Emergency</div>
            <div className="text-lg font-extrabold leading-none">Ambulance SOS</div>
            <div className="text-[10px] font-medium opacity-70 mt-1">{emergencyContact}</div>
          </div>
        </a>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-slate-400" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard icon={FileText} iconColor="text-blue-600" bgColor="bg-blue-100" label="Total Complaints" value={stats.total.toString()} />
            <StatCard icon={Clock} iconColor="text-yellow-600" bgColor="bg-yellow-100" label="Pending Complaints" value={stats.pending.toString()} showBadge={stats.pending > 0} />
            <StatCard icon={CheckCircle} iconColor="text-green-600" bgColor="bg-green-100" label="Resolved Complaints" value={stats.resolved.toString()} />
            <StatCard icon={MapPin} iconColor="text-purple-600" bgColor="bg-purple-100" label="My Outpasses" value={stats.outpasses.toString()} />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">Recent Complaints</h2>
              <Link to="/student/my-complaints" className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors">View All &rarr;</Link>
            </div>
            {recentComplaints.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <p>No complaints yet. <Link to="/student/new-complaint" className="text-blue-600 underline">Raise one</Link>.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-600">
                      <th className="py-4 px-6 font-semibold">Title</th>
                      <th className="py-4 px-6 font-semibold">Category</th>
                      <th className="py-4 px-6 font-semibold">Priority</th>
                      <th className="py-4 px-6 font-semibold">Status</th>
                      <th className="py-4 px-6 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {recentComplaints.map(c => (
                      <tr key={c._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="py-4 px-6 text-slate-700 font-medium truncate max-w-[200px]">{c.title}</td>
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-slate-100 text-slate-700 border-slate-200">{fmt(c.category)}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getPriorityColor(c.priority)}`}>{fmt(c.priority)}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(c.status)}`}>{fmt(c.status)}</span>
                        </td>
                        <td className="py-4 px-6 text-slate-500">{c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

const StatCard = ({ icon: Icon, iconColor, bgColor, label, value, subtitle, showBadge }: any) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
    {showBadge && <div className="absolute top-4 right-4 w-3 h-3 bg-red-500 rounded-full animate-pulse border-2 border-white" />}
    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${bgColor}`}>
      <Icon className={`w-6 h-6 ${iconColor}`} />
    </div>
    <div className="text-slate-500 text-sm font-medium mb-1">{label}</div>
    <div className="text-3xl font-bold text-slate-900">{value}</div>
    {subtitle && <div className="text-xs text-slate-500 mt-2 font-medium">{subtitle}</div>}
  </div>
);

export default StudentDashboard;

import { useEffect, useState } from 'react';
import { FileText, Clock, CheckCircle, MapPin, Loader, RefreshCw } from 'lucide-react';
import { outpassAPI, complaintsAPI } from '../../services/api';

const WardenDashboard = () => {
  const [stats, setStats] = useState({ pending: 0, inProgress: 0, resolved: 0, outpasses: 0 });
  const [recentComplaints, setRecentComplaints] = useState<any[]>([]);
  const [recentOutpasses, setRecentOutpasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const wardenName = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}').name || 'Warden'; } catch { return 'Warden'; } })();

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [cRes, oRes] = await Promise.all([
        complaintsAPI.getWardenComplaints(),
        outpassAPI.getPending(),
      ]);
      const complaints = cRes.data || [];
      const outpasses = oRes.data || [];
      setStats({
        pending: complaints.filter((c: any) => c.status === 'PENDING').length,
        inProgress: complaints.filter((c: any) => c.status === 'IN_PROGRESS').length,
        resolved: complaints.filter((c: any) => c.status === 'RESOLVED').length,
        outpasses: outpasses.length,
      });
      setRecentComplaints(complaints.slice(0, 3));
      setRecentOutpasses(outpasses.slice(0, 3));
    } catch {
      // silently fail
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-1">Welcome back, <span className="font-semibold text-slate-800">{wardenName}</span>!</p>
        </div>
        <button onClick={fetchAll} disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium disabled:opacity-50">
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-slate-400" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard icon={FileText} iconColor="text-blue-600" bgColor="bg-blue-100" label="New Complaints" value={stats.pending.toString()} subtitle="Pending" showBadge={stats.pending > 0} />
            <StatCard icon={Clock} iconColor="text-yellow-600" bgColor="bg-yellow-100" label="In Progress" value={stats.inProgress.toString()} />
            <StatCard icon={CheckCircle} iconColor="text-green-600" bgColor="bg-green-100" label="Resolved" value={stats.resolved.toString()} subtitle="Total" />
            <StatCard icon={MapPin} iconColor="text-purple-600" bgColor="bg-purple-100" label="Pending Outpasses" value={stats.outpasses.toString()} showBadge={stats.outpasses > 0} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Complaints */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Recent Complaints</h2>
                <span className="text-xs text-slate-500">{recentComplaints.length} shown</span>
              </div>
              <div className="divide-y divide-slate-100">
                {recentComplaints.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-sm">No complaints</div>
                ) : recentComplaints.map(c => (
                  <div key={c._id} className="p-4 flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${c.status === 'PENDING' ? 'bg-red-400' : c.status === 'IN_PROGRESS' ? 'bg-yellow-400' : 'bg-green-400'}`} />
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate">{c.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {c.studentId?.userId?.name || 'Unknown'} • {c.status?.replace('_', ' ')} • {c.priority}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pending Outpasses */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Pending Outpasses</h2>
                <span className="text-xs text-slate-500">{recentOutpasses.length} shown</span>
              </div>
              <div className="divide-y divide-slate-100">
                {recentOutpasses.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-sm">No pending outpasses</div>
                ) : recentOutpasses.map(o => (
                  <div key={o._id} className="p-4 flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full mt-2 bg-blue-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate">{o.studentId?.userId?.name || 'Unknown'}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {o.purpose} • {o.destination} • {o.outDate ? new Date(o.outDate).toLocaleDateString('en-IN') : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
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

export default WardenDashboard;

import { useState, useEffect, useCallback } from 'react';
import { Filter, Check, Clock, RefreshCw, Loader, AlertCircle } from 'lucide-react';
import { complaintsAPI } from '../../services/api';

const WardenComplaints = () => {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchComplaints = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await complaintsAPI.getWardenComplaints();
      if (res.success) {
        setComplaints(res.data || []);
      } else {
        setError(res.message || 'Failed to load complaints');
      }
    } catch {
      setError('Cannot connect to server');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
    const interval = setInterval(fetchComplaints, 30000);
    return () => clearInterval(interval);
  }, [fetchComplaints]);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const res = await complaintsAPI.updateStatus(id, status);
      if (res.success) {
        setComplaints(prev => prev.map(c => c._id === id ? { ...c, status } : c));
      } else {
        alert(res.message || 'Failed to update status');
      }
    } catch {
      alert('Cannot connect to server');
    }
  };

  const filtered = statusFilter === 'All'
    ? complaints
    : complaints.filter(c => c.status === statusFilter);

  const getPriorityColor = (p: string) => {
    switch (p?.toUpperCase()) {
      case 'EMERGENCY': return 'bg-red-100 text-red-700 border-red-200';
      case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'MEDIUM': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusColor = (s: string) => {
    switch (s?.toUpperCase()) {
      case 'RESOLVED': return 'bg-green-100 text-green-700 border-green-200';
      case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const formatStatus = (s: string) => {
    if (!s) return 'Pending';
    return s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Complaints Management</h1>
          <p className="text-slate-600 mt-1">Review and update student complaints</p>
        </div>
        <button onClick={fetchComplaints}
          className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 text-slate-600 font-medium mr-2">
            <Filter className="w-5 h-5" /> Filters:
          </div>
          <select
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
          <span className="ml-auto text-sm text-slate-500">{filtered.length} complaint{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {isLoading ? (
          <div className="py-16 flex flex-col items-center text-slate-400">
            <Loader className="w-8 h-8 animate-spin mb-3" />
            <p>Loading complaints...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-8 h-8 mx-auto text-red-400 mb-2" />
            <p className="text-red-500 font-medium">{error}</p>
            <button onClick={fetchComplaints} className="mt-3 text-sm text-blue-600 underline">Retry</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-600">
                  <th className="py-4 px-6 font-semibold">Student</th>
                  <th className="py-4 px-6 font-semibold">Title</th>
                  <th className="py-4 px-6 font-semibold">Room</th>
                  <th className="py-4 px-6 font-semibold">Priority</th>
                  <th className="py-4 px-6 font-semibold">Status</th>
                  <th className="py-4 px-6 font-semibold">Date</th>
                  <th className="py-4 px-6 font-semibold">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">No complaints found.</td>
                  </tr>
                ) : (
                  filtered.map(c => (
                    <tr key={c._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-medium text-slate-800">{c.studentId?.userId?.name || 'Unknown'}</div>
                        <div className="text-slate-500 text-xs">{c.studentId?.userId?.email || ''}</div>
                      </td>
                      <td className="py-4 px-6 text-slate-700 font-medium truncate max-w-[200px]">{c.title}</td>
                      <td className="py-4 px-6 text-slate-500">{c.roomNumber || c.studentId?.roomNumber || 'N/A'}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getPriorityColor(c.priority)}`}>
                          {formatStatus(c.priority)}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(c.status)}`}>
                          {formatStatus(c.status)}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-500">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : ''}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2">
                          {c.status !== 'RESOLVED' && (
                            <button
                              onClick={() => handleUpdateStatus(c._id, 'RESOLVED')}
                              className="flex items-center px-2 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded border border-green-200 hover:bg-green-100 transition-colors"
                            >
                              <Check className="w-3 h-3 mr-1" /> Resolve
                            </button>
                          )}
                          {c.status === 'PENDING' && (
                            <button
                              onClick={() => handleUpdateStatus(c._id, 'IN_PROGRESS')}
                              className="flex items-center px-2 py-1 bg-yellow-50 text-yellow-700 text-xs font-semibold rounded border border-yellow-200 hover:bg-yellow-100 transition-colors"
                            >
                              <Clock className="w-3 h-3 mr-1" /> Progress
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default WardenComplaints;

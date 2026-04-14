import { useState, useEffect, useCallback } from 'react';
import { Filter, QrCode, X, MapPin, Clock, Calendar, Loader, RefreshCw, AlertCircle } from 'lucide-react';
import { outpassAPI } from '../../services/api';

const MyOutpasses = () => {
  const [outpasses, setOutpasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOutpass, setSelectedOutpass] = useState<any | null>(null);

  const fetchOutpasses = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await outpassAPI.getMy();
      if (res.success) {
        setOutpasses(res.data || []);
      } else {
        setError(res.message || 'Failed to load outpasses');
      }
    } catch {
      setError('Cannot connect to server');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchOutpasses(); }, [fetchOutpasses]);

  const filtered = statusFilter === 'All'
    ? outpasses
    : outpasses.filter(o => o.status === statusFilter);

  const getStatusColor = (s: string) => {
    switch (s?.toUpperCase()) {
      case 'APPROVED': return 'bg-green-100 text-green-700 border-green-200';
      case 'PENDING': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'REJECTED': return 'bg-red-100 text-red-700 border-red-200';
      case 'COMPLETED': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in relative">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Outpasses</h1>
          <p className="text-slate-600 mt-1">Track your hostel leave requests</p>
        </div>
        <button onClick={fetchOutpasses}
          className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 text-slate-600 font-medium mr-2">
            <Filter className="w-5 h-5" /> Filter:
          </div>
          <select className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <span className="ml-auto text-sm text-slate-500">{filtered.length} outpass{filtered.length !== 1 ? 'es' : ''}</span>
        </div>

        {isLoading ? (
          <div className="py-16 flex flex-col items-center text-slate-400">
            <Loader className="w-8 h-8 animate-spin mb-3" />
            <p>Loading your outpasses...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-8 h-8 mx-auto text-red-400 mb-2" />
            <p className="text-red-500 font-medium">{error}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-600">
                  <th className="py-4 px-6 font-semibold">Purpose</th>
                  <th className="py-4 px-6 font-semibold">Destination</th>
                  <th className="py-4 px-6 font-semibold">Date</th>
                  <th className="py-4 px-6 font-semibold">Time</th>
                  <th className="py-4 px-6 font-semibold">Status</th>
                  <th className="py-4 px-6 font-semibold">Gate Pass</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-500">No outpasses found. <a href="/student/apply-outpass" className="text-blue-600 underline">Apply for one</a>.</td>
                  </tr>
                ) : (
                  filtered.map((o) => (
                    <tr key={o._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6 text-slate-700 font-medium truncate max-w-[200px]">{o.purpose}</td>
                      <td className="py-4 px-6 text-slate-600">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />{o.destination}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {o.outDate ? new Date(o.outDate).toLocaleDateString('en-IN') : ''}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />{o.outTime} – {o.inTime}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(o.status)}`}>
                          {o.status}
                        </span>
                        {o.status === 'REJECTED' && o.rejectionReason && (
                          <p className="text-xs text-red-500 mt-1">{o.rejectionReason}</p>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        {(o.status === 'APPROVED' || o.status === 'COMPLETED') ? (
                          <button onClick={() => setSelectedOutpass(o)}
                            className="flex items-center px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors">
                            <QrCode className="w-4 h-4 mr-1.5" />Show QR
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 px-2">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QR Modal */}
      {selectedOutpass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden relative">
            <div className="bg-blue-600 p-6 text-center relative">
              <button onClick={() => setSelectedOutpass(null)}
                className="absolute top-4 right-4 text-blue-100 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-white mb-1">Gate Pass QR</h2>
              <p className="text-blue-100 text-sm font-mono">{selectedOutpass.uniqueCode}</p>
            </div>
            <div className="p-8 flex flex-col items-center">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 inline-block">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(selectedOutpass.uniqueCode)}`}
                  alt="Gate Pass QR Code"
                  className="w-48 h-48"
                />
              </div>
              <div className="w-full space-y-3">
                <div className="flex items-center text-slate-600">
                  <Calendar className="w-4 h-4 mr-3 text-slate-400" />
                  <span className="text-sm font-medium">{selectedOutpass.outDate ? new Date(selectedOutpass.outDate).toLocaleDateString('en-IN') : ''}</span>
                </div>
                <div className="flex items-center text-slate-600">
                  <Clock className="w-4 h-4 mr-3 text-slate-400" />
                  <span className="text-sm font-medium">{selectedOutpass.outTime} to {selectedOutpass.inTime}</span>
                </div>
                {selectedOutpass.destination && (
                  <div className="flex items-center text-slate-600">
                    <MapPin className="w-4 h-4 mr-3 text-slate-400" />
                    <span className="text-sm font-medium truncate">{selectedOutpass.destination}</span>
                  </div>
                )}
                {selectedOutpass.verifiedAt && (
                  <div className="mt-2 p-2 bg-blue-50 rounded-lg text-xs text-blue-700 font-medium text-center">
                    ✅ Verified at {new Date(selectedOutpass.verifiedAt).toLocaleString('en-IN')}
                  </div>
                )}
              </div>
              <div className="mt-6 w-full">
                <button onClick={() => setSelectedOutpass(null)}
                  className="w-full py-2.5 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 transition-colors">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOutpasses;

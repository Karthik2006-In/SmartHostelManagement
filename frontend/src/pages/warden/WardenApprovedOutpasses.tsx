import { useState, useEffect, useCallback } from 'react';
import { Search, RefreshCw, Loader, User, MapPin, Clock, Calendar, ShieldCheck } from 'lucide-react';
import { outpassAPI } from '../../services/api';

const WardenApprovedOutpasses = () => {
  const [outpasses, setOutpasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchApproved = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await outpassAPI.getApproved();
      if (res.success) {
        setOutpasses(res.data || []);
      } else {
        setError(res.message || 'Failed to load approved outpasses');
      }
    } catch {
      setError('Cannot connect to server');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchApproved(); }, [fetchApproved]);

  const filtered = outpasses.filter(o => {
    const name = o.studentId?.userId?.name || '';
    const code = o.uniqueCode || '';
    const purpose = o.purpose || '';
    const q = searchTerm.toLowerCase();
    return name.toLowerCase().includes(q) || code.toLowerCase().includes(q) || purpose.toLowerCase().includes(q);
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Approved Outpasses</h1>
          <p className="text-slate-600 mt-1">Archive of all approved and completed outpasses</p>
        </div>
        <button onClick={fetchApproved}
          className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-4 items-center justify-between">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, purpose or pass ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm w-64 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <span className="text-sm text-slate-500">{filtered.length} record{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {isLoading ? (
          <div className="py-16 flex flex-col items-center text-slate-400">
            <Loader className="w-8 h-8 animate-spin mb-3" />
            <p>Loading approved outpasses...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="text-red-500 font-medium">{error}</p>
            <button onClick={fetchApproved} className="mt-3 text-sm text-blue-600 underline">Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <ShieldCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">{searchTerm ? 'No results found' : 'No approved outpasses yet'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-600">
                  <th className="py-4 px-6 font-semibold">Gate Pass ID</th>
                  <th className="py-4 px-6 font-semibold">Student</th>
                  <th className="py-4 px-6 font-semibold">Purpose / Destination</th>
                  <th className="py-4 px-6 font-semibold">Date & Time</th>
                  <th className="py-4 px-6 font-semibold">Status</th>
                  <th className="py-4 px-6 font-semibold">QR Scanned</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {filtered.map((o) => {
                  const studentName = o.studentId?.userId?.name || 'Unknown';
                  const rollNumber = o.studentId?.rollNumber || 'N/A';
                  const roomNumber = o.studentId?.roomNumber || 'N/A';
                  return (
                    <tr key={o._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6 font-mono text-slate-900 font-semibold text-xs">{o.uniqueCode}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-slate-800">{studentName}</div>
                            <div className="text-slate-500 text-xs">Roll: {rollNumber} • Room {roomNumber}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-medium text-slate-700 truncate max-w-[180px]">{o.purpose}</div>
                        <div className="text-slate-500 text-xs flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />{o.destination}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1 text-slate-600">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          {o.outDate ? new Date(o.outDate).toLocaleDateString('en-IN') : ''}
                        </div>
                        <div className="flex items-center gap-1 text-slate-500 text-xs mt-0.5">
                          <Clock className="w-3 h-3" />{o.outTime} – {o.inTime}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {o.status === 'COMPLETED' ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-blue-100 text-blue-700 border-blue-200">Completed</span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-green-100 text-green-700 border-green-200">Approved</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        {o.verifiedAt ? (
                          <div className="text-xs text-emerald-700 font-medium">
                            ✅ {new Date(o.verifiedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'short', timeStyle: 'short' })}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Not scanned yet</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default WardenApprovedOutpasses;

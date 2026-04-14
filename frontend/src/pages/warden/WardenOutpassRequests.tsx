import { useState, useEffect, useCallback } from 'react';
import { Filter, Check, X, RefreshCw, Loader, User, MapPin, Clock, Calendar } from 'lucide-react';
import { outpassAPI } from '../../services/api';

const WardenOutpassRequests = () => {
  const [outpasses, setOutpasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPending = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await outpassAPI.getPending();
      if (res.success) {
        setOutpasses(res.data || []);
      } else {
        setError(res.message || 'Failed to load outpass requests');
      }
    } catch {
      setError('Cannot connect to server');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPending();
    // Poll every 30 seconds for new requests
    const interval = setInterval(fetchPending, 30000);
    return () => clearInterval(interval);
  }, [fetchPending]);

  const handleAction = async (id: string, status: 'APPROVED' | 'REJECTED', reason?: string) => {
    try {
      const res = await outpassAPI.updateStatus(id, status, reason);
      if (res.success) {
        setOutpasses(prev => prev.filter(o => o._id !== id));
      } else {
        alert(res.message || 'Action failed');
      }
    } catch {
      alert('Cannot connect to server');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in relative">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Pending Outpass Requests</h1>
          <p className="text-slate-600 mt-1">Review and approve or reject student leave requests</p>
        </div>
        <button
          onClick={fetchPending}
          className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-3">
          <Filter className="w-5 h-5 text-slate-600" />
          <span className="text-slate-600 font-medium">Showing:</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-semibold rounded-full border border-blue-200">
            Pending Only
          </span>
          <span className="ml-auto text-sm text-slate-500">{outpasses.length} request{outpasses.length !== 1 ? 's' : ''}</span>
        </div>

        {isLoading ? (
          <div className="py-16 flex flex-col items-center text-slate-400">
            <Loader className="w-8 h-8 animate-spin mb-3" />
            <p>Loading outpass requests...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="text-red-500 font-medium">{error}</p>
            <button onClick={fetchPending} className="mt-3 text-sm text-blue-600 underline">Retry</button>
          </div>
        ) : outpasses.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-slate-400">
            <Check className="w-10 h-10 mb-3 opacity-30" />
            <p className="font-medium">No pending outpass requests</p>
            <p className="text-sm mt-1">All requests have been reviewed</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {outpasses.map((o) => (
              <OutpassCard key={o._id} outpass={o} onAction={handleAction} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const OutpassCard = ({ outpass, onAction }: { outpass: any; onAction: Function }) => {
  const [isActing, setIsActing] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason] = useState('');

  const studentName = outpass.studentId?.userId?.name || 'Unknown Student';
  const rollNumber = outpass.studentId?.rollNumber || 'N/A';
  const roomNumber = outpass.studentId?.roomNumber || 'N/A';
  const block = outpass.studentId?.blockWing || '';

  const handleApprove = async () => {
    setIsActing(true);
    await onAction(outpass._id, 'APPROVED');
    setIsActing(false);
  };

  const handleReject = async () => {
    if (!reason.trim()) { alert('Please enter a rejection reason'); return; }
    setIsActing(true);
    await onAction(outpass._id, 'REJECTED', reason);
    setIsActing(false);
  };

  return (
    <div className="p-6 hover:bg-slate-50 transition-colors">
      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
        {/* Student info */}
        <div className="flex-1">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="font-bold text-slate-900">{studentName}</p>
              <p className="text-sm text-slate-500">Roll: {rollNumber} • Room: {roomNumber} {block && `• ${block}`}</p>
            </div>
            <span className="ml-auto text-xs font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded">
              PENDING
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="flex items-center gap-1.5 text-slate-600">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{outpass.destination}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>{outpass.outDate ? new Date(outpass.outDate).toLocaleDateString('en-IN') : ''}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>{outpass.outTime} – {outpass.inTime}</span>
            </div>
          </div>
          <p className="mt-2 text-sm text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
            <span className="font-medium text-slate-700">Purpose:</span> {outpass.purpose}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 min-w-[200px]">
          {!showReject ? (
            <>
              <button
                onClick={handleApprove}
                disabled={isActing}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-60"
              >
                {isActing ? <Loader className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Approve
              </button>
              <button
                onClick={() => setShowReject(true)}
                disabled={isActing}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-700 text-sm font-semibold rounded-lg border border-red-200 hover:bg-red-100 transition-colors disabled:opacity-60"
              >
                <X className="w-4 h-4" />
                Reject
              </button>
            </>
          ) : (
            <div className="space-y-2">
              <textarea
                placeholder="Rejection reason (required)..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-1 focus:ring-red-400 outline-none resize-none"
              />
              <div className="flex gap-2">
                <button onClick={handleReject} disabled={isActing}
                  className="flex-1 px-3 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 disabled:opacity-60">
                  Confirm Reject
                </button>
                <button onClick={() => setShowReject(false)}
                  className="px-3 py-2 border border-slate-300 text-slate-600 text-sm rounded-lg hover:bg-slate-50">
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WardenOutpassRequests;

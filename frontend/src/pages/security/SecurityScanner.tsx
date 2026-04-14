import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ScanLine, CheckCircle, XCircle } from 'lucide-react';
import api from '../../services/api';

const SecurityScanner = () => {
  const navigate = useNavigate();
  
  const [scanResult, setScanResult] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [dummyCode, setDummyCode] = useState('');

  const handleLogout = () => {
    navigate('/security-login');
  };

  const handleSimulateScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dummyCode) return;

    setIsScanning(true);
    setScanResult(null);

    try {
      const response = await api.post('/outpasses/verify-qr', { uniqueCode: dummyCode });
      
      if (response.success) {
        setScanResult({ 
          success: true, 
          data: response.outpass, 
          message: response.message,
          type: response.type
        });
        setDummyCode(''); // Clear on success
      } else {
        setScanResult({ 
          success: false, 
          data: response.outpass, 
          message: response.message 
        });
      }
    } catch (err: any) {
      setScanResult({ 
        success: false, 
        message: 'Network error or invalid code structure' 
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      
      <header className="bg-slate-800 border-b border-slate-700 p-4 flex justify-between items-center z-10 shadow-md">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mr-3 border border-blue-500/30">
            <ScanLine className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">Gate Scanner</h1>
            <p className="text-xs text-blue-400 font-medium">Terminal A1 • Online</p>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="flex items-center px-4 py-2 text-sm font-medium text-red-400 bg-red-400/10 hover:bg-red-400/20 rounded-lg transition-colors border border-red-400/20"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Lock Terminal
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-slate-900">
        
        <div className="w-full max-w-md mb-8">
          {scanResult ? (
            <div className={`p-6 rounded-2xl border backdrop-blur-sm shadow-2xl animate-fade-in ${
              scanResult.success 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-100' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-100'
            }`}>
              <div className="flex flex-col items-center text-center">
                {scanResult.success ? (
                  <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4 ring-1 ring-emerald-500/50">
                    <CheckCircle className="w-10 h-10 text-emerald-400" />
                  </div>
                ) : (
                  <div className="w-16 h-16 bg-rose-500/20 rounded-full flex items-center justify-center mb-4 ring-1 ring-rose-500/50">
                    <XCircle className="w-10 h-10 text-rose-400" />
                  </div>
                )}
                <h2 className={`text-2xl font-bold mb-2 ${scanResult.success ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {scanResult.message}
                </h2>
                
                {scanResult.data && (
                  <div className="w-full mt-4 bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 text-left space-y-2">
                    <div className="flex justify-between border-b border-slate-700/50 pb-2">
                      <span className="text-slate-400 text-sm">Student</span>
                      <span className="text-white text-sm">{scanResult.data.studentId?.userId?.name || 'Unknown'}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-700/50 pb-2">
                      <span className="text-slate-400 text-sm">Pass ID</span>
                      <span className="font-mono text-white text-sm">{scanResult.data.uniqueCode}</span>
                    </div>
                    {scanResult.data.actualOutTime && (
                      <div className="flex justify-between border-b border-slate-700/50 pb-2">
                        <span className="text-slate-400 text-sm">Exit Time</span>
                        <span className="text-white text-sm">{new Date(scanResult.data.actualOutTime).toLocaleTimeString()}</span>
                      </div>
                    )}
                    {scanResult.data.actualInTime && (
                      <div className="flex justify-between border-b border-slate-700/50 pb-2">
                        <span className="text-slate-400 text-sm">Entry Time</span>
                        <span className="text-white text-sm">{new Date(scanResult.data.actualInTime).toLocaleTimeString()}</span>
                      </div>
                    )}
                  </div>
                )}

                <button 
                  onClick={() => setScanResult(null)}
                  className="mt-6 px-8 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg font-medium transition-colors text-white"
                >
                  Scan Next
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center relative">
              <div className="relative w-64 h-64 mx-auto mb-8 bg-slate-800/50 rounded-2xl border-2 border-dashed border-blue-500/50 flex items-center justify-center overflow-hidden backdrop-blur-sm">
                <ScanLine className={`w-16 h-16 text-blue-500/30 ${isScanning ? 'animate-pulse text-blue-400' : ''}`} />
                {isScanning && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 shadow-[0_0_15px_#3b82f6] animate-[scan_1.5s_ease-in-out_infinite]"></div>
                )}
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Ready to Scan</h2>
              <p className="text-slate-400 text-sm">Hold QR code steady in front of the camera</p>
            </div>
          )}
        </div>

        {!scanResult && (
           <form onSubmit={handleSimulateScan} className="w-full max-w-sm mt-8 border-t border-slate-800 pt-8">
             <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest text-center mb-4">Manual Override</p>
             <div className="flex gap-2">
                <input 
                  type="text" 
                  value={dummyCode}
                  onChange={(e) => setDummyCode(e.target.value.toUpperCase())}
                  placeholder="Enter Pass ID"
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none text-white placeholder-slate-600 uppercase"
                  required
                />
                <button 
                  type="submit"
                  disabled={isScanning || !dummyCode}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-4 rounded-lg font-semibold text-sm border border-slate-600 transition-colors disabled:opacity-50"
                >
                  Verify
                </button>
             </div>
           </form>
        )}

      </main>
      
      <style>{`
        @keyframes scan {
          0% { top: 0; }
          50% { top: 100%; }
          100% { top: 0; }
        }
      `}</style>
    </div>
  );
};

export default SecurityScanner;

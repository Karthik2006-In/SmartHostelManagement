import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ScanLine, CheckCircle, XCircle, Calendar, Clock, ShieldCheck, AlertTriangle, User, MapPin, Download, LogIn, Eye, EyeOff, AlertCircle, ArrowLeft } from 'lucide-react';
import { authAPI, outpassAPI, exportAPI } from '../../services/api';
import { Scanner } from '@yudiel/react-qr-scanner';

const SecurityLogin = () => {
  const navigate = useNavigate();

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Scanner State
  const [scanResult, setScanResult] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [uniqueCode, setUniqueCode] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [lastScannedCode, setLastScannedCode] = useState<string>('');

  // Check for existing session
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userJson = localStorage.getItem('user');
    if (token && userJson) {
      const user = JSON.parse(userJson);
      if (user.role === 'SECURITY' || user.role === 'MANAGEMENT') {
        setIsAuthenticated(true);
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthLoading(true);
    setAuthError('');
    try {
      const res = await authAPI.login(email, password, 'SECURITY');
      if (res.success) {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        setIsAuthenticated(true);
      } else {
        setAuthError(res.message || 'Login failed');
      }
    } catch {
      setAuthError('Cannot connect to server');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setScanResult(null);
    setUniqueCode('');
  };

  const requestCameraPermission = async () => {
    try {
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API not available (Requires HTTPS or localhost)');
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop());
    } catch (err: any) {
      setCameraError(err.message || 'Camera access denied');
    }
  };

  const processScanCode = async (code: string) => {
    if (isScanning || code === lastScannedCode) return;
    setIsScanning(true);
    setLastScannedCode(code);
    setScanResult(null);

    try {
      const res = await outpassAPI.verifyQR(code);

      if (res.success) {
        setScanResult({
          type: 'success',
          message: res.message,
          scanType: res.type,
          data: res.outpass,
        });
      } else if (res.alreadyExpired) {
        setScanResult({
          type: 'error',
          message: 'QR Code Expired: Return already recorded.',
          data: res.outpass,
        });
      } else {
        setScanResult({
          type: 'error',
          message: res.message || 'Verification failed',
          data: res.outpass || null,
        });
      }
    } catch {
      setScanResult({
        type: 'error',
        message: 'Cannot reach server. Check network connection.',
        data: null,
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uniqueCode.trim()) processScanCode(uniqueCode.trim());
  };

  const handleCameraScan = (result: any) => {
    if (result && result.length > 0) {
      const code = result[0].rawValue;
      if (!isScanning && code !== lastScannedCode) {
        processScanCode(code);
      }
    }
  };

  const resetScan = () => {
    setScanResult(null);
    setUniqueCode('');
    setLastScannedCode('');
  };

  const getStudentName = (outpass: any) => {
    return outpass?.studentId?.userId?.name || outpass?.student?.name || 'Unknown Student';
  };
  const getRollNumber = (outpass: any) => {
    return outpass?.studentId?.rollNumber || outpass?.student?.rollNumber || 'N/A';
  };

  // --- LOGIN VIEW ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 font-sans text-slate-100">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <button onClick={() => navigate('/')} className="inline-flex items-center text-slate-400 hover:text-blue-400 transition-colors mb-6 font-medium">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Home
            </button>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center border border-blue-500/30">
                <ShieldCheck className="w-6 h-6 text-blue-400" />
              </div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Gate Console</h1>
            </div>
            <p className="text-slate-400">Security Personnel Login</p>
          </div>

          <div className="bg-slate-800 rounded-3xl shadow-2xl border border-slate-700 p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
            
            {authError && (
              <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-3 text-rose-400">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium">{authError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 pl-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="security@smarthostel.com"
                  className="w-full px-4 py-3.5 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 pl-1">Access Token / Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3.5 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isAuthLoading}
                className={`w-full flex justify-center items-center py-4 px-4 rounded-xl text-white font-bold shadow-lg transition-all
                  ${isAuthLoading ? 'bg-blue-600/50 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-50 hover:shadow-blue-500/20 active:scale-[0.98]'}`}
              >
                <LogIn className="w-5 h-5 mr-2" />
                {isAuthLoading ? 'Verifying...' : 'Unlock Terminal'}
              </button>
            </form>
          </div>
          
          <p className="mt-8 text-center text-slate-500 text-sm italic">
            Note: All access to this terminal is audited for security.
          </p>
        </div>
      </div>
    );
  }

  // --- CONSOLE VIEW ---
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-blue-500/30">
      <header className="bg-slate-800 border-b border-slate-700 p-4 flex justify-between items-center z-10 shadow-md">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center mr-3 border border-blue-500/20 shadow-inner">
            <ShieldCheck className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight tracking-tight">Gate Console</h1>
            <p className="text-xs text-blue-400 font-medium tracking-wide">Terminal Online • QR Scanner Active</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => exportAPI.downloadStudents()}
            className="flex items-center px-4 py-2 text-sm font-medium text-blue-400 bg-blue-400/10 hover:bg-blue-400/20 rounded-lg transition-colors border border-blue-400/20"
          >
            <Download className="w-4 h-4 mr-2" />
            Excel Sheet
          </button>
          <button 
            onClick={() => exportAPI.downloadOuting()}
            className="flex items-center px-4 py-2 text-sm font-medium text-indigo-400 bg-indigo-400/10 hover:bg-indigo-400/20 rounded-lg transition-colors border border-indigo-400/20"
          >
            <Download className="w-4 h-4 mr-2" />
            Outing List
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center px-4 py-2 text-sm font-medium text-red-400 bg-red-400/10 hover:bg-red-400/20 rounded-lg transition-colors border border-red-400/20"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Lock Terminal
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800/80 via-slate-900 to-slate-950">
        <div className="w-full max-w-md bg-slate-800 p-8 rounded-3xl shadow-2xl border border-slate-700 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />

          {scanResult ? (
            <div className={`p-6 rounded-2xl border backdrop-blur-sm shadow-xl ${
              scanResult.type === 'success'
                ? scanResult.scanType === 'EXIT_SCAN' 
                    ? 'bg-amber-500/10 border-amber-500/30' 
                    : 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-rose-500/10 border-rose-500/30'
            }`}>
              <div className="flex flex-col items-center text-center">
                {scanResult.type === 'success' ? (
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ring-1 ${
                    scanResult.scanType === 'EXIT_SCAN' ? 'bg-amber-500/20 ring-amber-500/50' : 'bg-emerald-500/20 ring-emerald-500/50'
                  }`}>
                    <CheckCircle className={`w-10 h-10 ${scanResult.scanType === 'EXIT_SCAN' ? 'text-amber-400' : 'text-emerald-400'}`} />
                  </div>
                ) : (
                  <div className="w-16 h-16 bg-rose-500/20 rounded-full flex items-center justify-center mb-4 ring-1 ring-rose-500/50">
                    <XCircle className="w-10 h-10 text-rose-400" />
                  </div>
                )}

                <h2 className={`text-lg font-bold mb-3 ${
                  scanResult.type === 'success' 
                    ? scanResult.scanType === 'EXIT_SCAN' ? 'text-amber-400' : 'text-emerald-400' 
                    : 'text-rose-400'
                }`}>
                  {scanResult.message}
                </h2>

                {scanResult.data && (
                  <div className="w-full mt-2 bg-slate-900/60 p-4 rounded-xl border border-slate-700/50 text-left space-y-3">
                    <div className="flex justify-between border-b border-slate-700/50 pb-2">
                      <span className="text-slate-400 text-sm">Pass Code</span>
                      <span className="font-mono text-white text-sm">{scanResult.data.uniqueCode}</span>
                    </div>
                    <div className="flex items-center gap-2 border-b border-slate-700/50 pb-2">
                      <User className="w-4 h-4 text-slate-500" />
                      <div>
                        <p className="text-white text-sm font-medium">{getStudentName(scanResult.data)}</p>
                        <p className="text-slate-400 text-xs">Roll: {getRollNumber(scanResult.data)}</p>
                      </div>
                    </div>
                    
                    {scanResult.data.actualOutTime && (
                      <div className="flex justify-between border-b border-slate-700/50 pb-2">
                        <span className="text-slate-400 text-sm">Exit Time</span>
                        <span className="text-amber-400 text-sm">{new Date(scanResult.data.actualOutTime).toLocaleTimeString()}</span>
                      </div>
                    )}
                    
                    {scanResult.data.actualInTime && (
                      <div className="flex justify-between border-b border-slate-700/50 pb-2">
                        <span className="text-slate-400 text-sm">Entry Time</span>
                        <span className="text-emerald-400 text-sm">{new Date(scanResult.data.actualInTime).toLocaleTimeString()}</span>
                      </div>
                    )}

                    <div className={`mt-2 px-3 py-1.5 rounded-full text-xs font-bold w-fit ${
                      scanResult.data.status === 'COMPLETED'
                        ? 'bg-blue-500/20 text-blue-300'
                        : scanResult.data.status === 'APPROVED'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-500/20 text-slate-300'
                    }`}>
                      Status: {scanResult.data.status}
                    </div>
                  </div>
                )}

                <button
                  onClick={resetScan}
                  className="mt-6 w-full py-2.5 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg font-medium transition-colors text-white"
                >
                  Scan Next Pass
                </button>
              </div>
            </div>
          ) : (
            <div className="mb-6">
              <div className="relative w-full aspect-square max-h-64 mx-auto mb-6 bg-slate-950 rounded-2xl border-4 border-slate-700 overflow-hidden shadow-inner flex items-center justify-center">
                {isScanning ? (
                  <div className="text-blue-400 font-medium flex flex-col items-center">
                    <ScanLine className="w-12 h-12 mb-3 animate-pulse" />
                    Verifying with Server...
                  </div>
                ) : cameraError ? (
                  <div className="flex flex-col items-center justify-center p-6 text-center z-10 bg-slate-900/95 absolute inset-0">
                    <XCircle className="w-10 h-10 text-rose-500 mb-3" />
                    <p className="text-rose-400 text-sm font-medium mb-4">{cameraError}</p>
                    <button
                      onClick={requestCameraPermission}
                      className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition-colors"
                    >
                      Request Camera Access
                    </button>
                  </div>
                ) : (
                  <Scanner
                    onScan={handleCameraScan}
                    onError={(error: unknown) => {
                      console.log('Camera error:', (error as Error)?.message);
                      setCameraError((error as Error)?.message || 'Failed to access camera');
                    }}
                    components={{ onOff: true, torch: true, zoom: false, finder: true }}
                    styles={{ container: { width: '100%', height: '100%' } }}
                  />
                )}
                {!isScanning && !cameraError && (
                  <div className="absolute inset-x-8 inset-y-8 border-2 border-blue-500/50 rounded-lg pointer-events-none">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-blue-400 -mt-0.5 -ml-0.5" />
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-blue-400 -mt-0.5 -mr-0.5" />
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-blue-400 -mb-0.5 -ml-0.5" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-blue-400 -mb-0.5 -mr-0.5" />
                  </div>
                )}
              </div>

              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                    <ScanLine className="w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter pass code (e.g. SH-...)"
                    value={uniqueCode}
                    onChange={(e) => setUniqueCode(e.target.value.toUpperCase())}
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-900/80 rounded-xl border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono uppercase text-sm shadow-inner"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isScanning || !uniqueCode.trim()}
                  className={`w-full py-3 px-4 bg-blue-600 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20 transition-all
                    ${(isScanning || !uniqueCode.trim()) ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-500 hover:-translate-y-0.5'}`}
                >
                  {isScanning ? 'Verifying...' : 'Manual Verify'}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default SecurityLogin;

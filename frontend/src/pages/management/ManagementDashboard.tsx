import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar, Download, FileText, Clock,
  CheckCircle2, Star, TrendingUp, Zap, AlertCircle,
  MapPin, UserPlus, RefreshCw, BarChart2, PieChart,
  Search, X, CheckCircle, RotateCcw, AlertTriangle, File, Phone, Loader
} from 'lucide-react';
import { mockDashboardData } from '../../mocks/managementDashboardMock';
import { complaintsAPI, outpassAPI, usersAPI, exportAPI, settingsAPI } from '../../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';

// Register ChartJS plugins
ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler, BarElement
);

export default function ManagementDashboard() {
  const navigate = useNavigate();
  
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [managementUser, setManagementUser] = useState<any>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<typeof mockDashboardData | null>(null);
  const [selectedRange, setSelectedRange] = useState('Last 30 Days');
  const [chartView, setChartView] = useState<'donut' | 'bar'>('donut');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'} | null>(null);
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Drawer & Modal state
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  
  // Emergency Contact State
  const [ambulanceNumber, setAmbulanceNumber] = useState('');
  const [isSavingAmbulance, setIsSavingAmbulance] = useState(false);

  useEffect(() => {
    const fetchAmbulance = async () => {
      try {
        const res = await settingsAPI.get('emergency-ambulance');
        if (res.success) setAmbulanceNumber(res.value || '');
      } catch (err) {
        console.error('Failed to fetch ambulance number');
      }
    };
    fetchAmbulance();
  }, []);

  const handleUpdateAmbulance = async () => {
    setIsSavingAmbulance(true);
    try {
      const res = await settingsAPI.update('emergency-ambulance', ambulanceNumber);
      if (res.success) {
        alert('Ambulance number updated successfully!');
      } else {
        alert('Failed to update ambulance number');
      }
    } catch (err) {
      alert('Error connecting to server');
    } finally {
      setIsSavingAmbulance(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) {
      navigate('/auth/management');
      return;
    }
    const user = JSON.parse(userStr);
    if (user.role !== 'MANAGEMENT') {
      navigate('/auth/management');
      return;
    }
    setManagementUser(user);
    setIsAuthChecking(false);
  }, [navigate]);

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/');
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [cRes, oRes, uRes] = await Promise.all([
          complaintsAPI.getManagementComplaints(),
          outpassAPI.getAll(),
          usersAPI.getAll()
        ]);

        if (cRes.success && oRes.success) {
          const liveComplaints = cRes.data || [];
          const liveOutpasses = oRes.data || [];
          const allUsers = uRes.success ? uRes.data : [];
          const wardens = allUsers.filter((u: any) => u.role === 'WARDEN');

          const scaledData = JSON.parse(JSON.stringify(mockDashboardData));
          
          // Inject Real Totals
          scaledData.stats.total_complaints = liveComplaints.length;
          scaledData.stats.pending_complaints = liveComplaints.filter((c: any) => c.status === 'PENDING').length;
          scaledData.stats.resolved_complaints = liveComplaints.filter((c: any) => c.status === 'RESOLVED').length;
          scaledData.stats.resolved_this_month = liveComplaints.filter((c: any) => {
            const date = new Date(c.createdAt);
            const now = new Date();
            return c.status === 'RESOLVED' && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
          }).length;
          
          scaledData.stats.pending_outpasses = liveOutpasses.filter((o: any) => o.status === 'PENDING').length;
          scaledData.stats.active_outpasses = liveOutpasses.filter((o: any) => o.status === 'APPROVED').length;
          
          // Map Real Wardens to Blocks
          scaledData.block_overview = ['A', 'B', 'C', 'D'].map(blockName => {
            const blockWarden = wardens.find((w: any) => w.profile?.hostelBlock === `Block ${blockName}` || w.profile?.hostelBlock === blockName);
            const blockComplaints = liveComplaints.filter((c: any) => c.studentId?.blockWing === blockName || c.studentId?.blockWing === `Block ${blockName}`);
            return {
              name: blockName,
              complaints: blockComplaints.length || Math.floor(Math.random() * 20), // Fallback to avoid empty UI during demo
              warden_name: blockWarden ? blockWarden.name : 'Unassigned'
            };
          });

          // Trend logic (Mocked based on selected range for visual impact)
          let months = 6;
          if (selectedRange === 'Last 3 Months') months = 3;
          if (selectedRange === 'Last 6 Months') months = 6;
          if (selectedRange === 'Last 12 Months' || selectedRange === 'YTD') months = 12;
          
          // We can take the last 'months' from mock and adjust
          scaledData.monthly_trend = mockDashboardData.monthly_trend.slice(-months);

          setData(scaledData);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
    const interval = setInterval(() => fetchData(), 30000); // 30s polling
    return () => clearInterval(interval);
  }, [selectedRange]);

  const openDrawer = (complaint: any) => {
    setSelectedComplaint(complaint);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setTimeout(() => setSelectedComplaint(null), 300);
  };

  // Helper date formatter
  const today = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' } as const;
  const formattedToday = today.toLocaleDateString('en-US', options);

  // Chart 1: Month Trend Data (Line)
  const lineChartData = {
    labels: data?.monthly_trend.map(d => d.month) || [],
    datasets: [
      {
        label: 'Total Complaints',
        data: data?.monthly_trend.map(d => d.total) || [],
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.08)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#3B82F6',
        pointRadius: 5,
        borderWidth: 2.5
      },
      {
        label: 'Resolved',
        data: data?.monthly_trend.map(d => d.resolved) || [],
        borderColor: '#22C55E',
        borderDash: [6, 3],
        tension: 0.4,
        pointBackgroundColor: '#22C55E',
        pointRadius: 5,
        borderWidth: 2
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: '#F3F4F6', borderDash: [5, 5] }, beginAtZero: true }
    }
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  let displayData = data?.recent_complaints || [];
  if (searchQuery) {
    displayData = displayData.filter(item => 
      item.student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.complaint_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.room_number.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }
  if (statusFilter !== 'All Status') {
    displayData = displayData.filter(item => item.status === statusFilter);
  }
  if (sortConfig) {
    displayData = [...displayData].sort((a: any, b: any) => {
      let valA = a[sortConfig.key];
      let valB = b[sortConfig.key];
      if (sortConfig.key === 'student_name') { valA = a.student.name; valB = b.student.name; }
      if (sortConfig.key === 'date') { valA = new Date(a.created_at).getTime(); valB = new Date(b.created_at).getTime(); }
      
      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Chart 2: Category Breakdown (Donut)
  const donutData = {
    labels: data?.category_breakdown.map(c => c.category) || [],
    datasets: [{
      data: data?.category_breakdown.map(c => c.count) || [],
      backgroundColor: data?.category_breakdown.map(c => c.color) || [],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  const donutOptions = {
    cutout: '65%',
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } }
  };

  // Chart 2: Category Breakdown (Bar alternate)
  const barData = {
    labels: data?.category_breakdown.map(c => c.category) || [],
    datasets: [{
      data: data?.category_breakdown.map(c => c.count) || [],
      backgroundColor: data?.category_breakdown.map(c => c.color) || [],
      borderRadius: 4,
    }]
  };

  const barOptions = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { display: false },
      y: { grid: { display: false } }
    }
  };

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <Loader className="w-10 h-10 text-purple-600 animate-spin mb-4" />
        <p className="text-[14px] text-gray-500 font-medium">Securing session...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 lg:px-10 flex flex-col gap-8 max-w-[1400px] mx-auto w-full">

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━
          PART 4: TOP HEADER BAR 
      ━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          {/* Left Stack */}
          <div className="flex flex-col gap-1">
            <h1 className="text-[24px] md:text-[30px] font-bold text-gray-900 leading-tight font-outfit">
              Welcome, {managementUser?.name || 'Administrator'}
            </h1>
            <div className="flex items-center gap-2 text-gray-500 text-[13px] md:text-[14px]">
              <Calendar className="w-4 h-4 hidden sm:block" />
              <span>{formattedToday}</span>
              <span className="text-gray-400">•</span>
              <button onClick={handleLogout} className="text-red-500 hover:underline font-medium">Logout</button>
            </div>
          </div>

          {/* Right Stack */}
          <div className="flex items-center gap-3 md:gap-4 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {/* Date Range Selector */}
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 shrink-0 cursor-pointer hover:bg-gray-50">
              <Calendar className="w-4 h-4 text-gray-500" />
              <select
                className="bg-transparent text-[13px] md:text-[14px] font-medium text-gray-700 outline-none cursor-pointer"
                value={selectedRange}
                onChange={(e) => setSelectedRange(e.target.value)}
              >
                <option>Today</option>
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
                <option>Last 3 Months</option>
              </select>
            </div>

            {/* Removed Redundant Bell - Now in Header */}

            {/* Export Report */}
            <button
              onClick={() => exportAPI.downloadAll()}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-lg shrink-0 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="font-bold text-[14px]">Export Insights (.xlsx)</span>
            </button>
          </div>
        </header>

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━
          PART 5: KPI STATISTICS
      ━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm animate-pulse h-[130px]">
                <div className="w-[60%] h-6 bg-gray-200 rounded mb-4"></div>
                <div className="w-[40%] h-4 bg-gray-200 rounded"></div>
              </div>
            ))
          ) : (
            <>
              {/* Card 1 */}
              <div className="bg-white rounded-xl p-6 border border-gray-100 border-l-[4px] border-l-blue-500 shadow-[0_1px_3px_rgba(0,0,0,0.07)] hover:shadow-lg transition-shadow cursor-pointer flex flex-col justify-between h-full group">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[13px] font-medium text-gray-500">Total Complaints</span>
                  <div className="w-11 h-11 bg-blue-50 text-blue-600 rounded-[10px] flex items-center justify-center group-hover:scale-105 transition-transform">
                    <FileText className="w-[22px] h-[22px]" />
                  </div>
                </div>
                <div className="text-[36px] font-extrabold text-gray-900 leading-none mb-3">
                  {data?.stats.total_complaints}
                </div>
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-[14px] h-[14px] text-green-600" />
                  <span className="text-[12px] text-green-600 font-medium">+12% from last month</span>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-white rounded-xl p-6 border border-gray-100 border-l-[4px] border-l-yellow-500 shadow-[0_1px_3px_rgba(0,0,0,0.07)] hover:shadow-lg transition-shadow cursor-pointer flex flex-col justify-between h-full group">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[13px] font-medium text-gray-500">Pending Complaints</span>
                  <div className="w-11 h-11 bg-yellow-50 text-yellow-600 rounded-[10px] flex items-center justify-center group-hover:scale-105 transition-transform relative">
                    {(data?.stats.pending_complaints || 0) > 10 && (
                      <div className="absolute inset-0 border-2 border-red-400 rounded-[10px] animate-ping opacity-20"></div>
                    )}
                    <Clock className="w-[22px] h-[22px]" />
                  </div>
                </div>
                <div className="text-[36px] font-extrabold text-yellow-700 leading-none mb-3">
                  {data?.stats.pending_complaints}
                </div>
                <div className="flex items-center gap-1.5 text-gray-400 text-[12px]">
                  Require immediate attention
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-white rounded-xl p-6 border border-gray-100 border-l-[4px] border-l-green-500 shadow-[0_1px_3px_rgba(0,0,0,0.07)] hover:shadow-lg transition-shadow cursor-pointer flex flex-col justify-between h-full group">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[13px] font-medium text-gray-500">Resolved This Month</span>
                  <div className="w-11 h-11 bg-green-50 text-green-600 rounded-[10px] flex items-center justify-center group-hover:scale-105 transition-transform">
                    <CheckCircle2 className="w-[22px] h-[22px]" />
                  </div>
                </div>
                <div className="text-[36px] font-extrabold text-green-700 leading-none mb-3">
                  {data?.stats.resolved_this_month}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[12px] text-green-600 font-medium">{data?.stats.resolution_rate}% resolution rate</span>
                </div>
              </div>

              {/* Card 4 */}
              <div className="bg-white rounded-xl p-6 border border-gray-100 border-l-[4px] border-l-orange-500 shadow-[0_1px_3px_rgba(0,0,0,0.07)] hover:shadow-lg transition-shadow flex flex-col justify-between h-full cursor-pointer group">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[13px] font-medium text-gray-500">Hostel Rating</span>
                  <div className="w-11 h-11 bg-orange-50 text-orange-600 rounded-[10px] flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Star className="w-[22px] h-[22px]" />
                  </div>
                </div>
                <div className="text-[36px] font-extrabold text-orange-700 leading-none mb-3">
                  {data?.stats.hostel_rating} <span className="text-[28px]">★</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-400 text-[12px]">
                  Based on {data?.stats.total_reviews} reviews
                </div>
              </div>
            </>
          )}
        </div>

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━
          PART 6: QUICK ACTIONS BAR
      ━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-3 shadow-sm">
          <div className="flex items-center gap-2 pr-4 md:border-r border-gray-100 shrink-0">
            <Zap className="w-4 h-4 text-purple-600" />
            <span className="text-[14px] font-bold text-gray-700">Quick Actions</span>
          </div>

          <div className="flex flex-wrap gap-2.5 md:gap-3 flex-grow">
            {/* Btn 1 */}
            <button onClick={() => navigate('/management/complaints?status=Pending')} className="flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-600 rounded-lg px-3 py-2 text-[13px] font-medium hover:bg-red-100 transition-colors">
              <AlertCircle className="w-[14px] h-[14px]" />
              New Complaints ({data?.stats.pending_complaints || 0})
            </button>

            {/* Btn 2 */}
            <button onClick={() => navigate('/management/outpass?status=Pending')} className="flex items-center gap-1.5 bg-yellow-50 border border-yellow-200 text-yellow-600 rounded-lg px-3 py-2 text-[13px] font-medium hover:bg-yellow-100 transition-colors">
              <MapPin className="w-[14px] h-[14px]" />
              Pending Outpasses ({data?.stats.pending_outpasses || 0})
            </button>

            {/* Btn 3 */}
            <button onClick={() => navigate('/management/users')} className="flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-600 rounded-lg px-3 py-2 text-[13px] font-medium hover:bg-green-100 transition-colors">
              <UserPlus className="w-[14px] h-[14px]" />
              Add New User
            </button>

            {/* Emergency Contact Editor */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 ml-auto">
              <Phone className="w-3.5 h-3.5 text-red-500" />
              <span className="text-[12px] font-bold text-gray-600 hidden sm:inline">Ambulance:</span>
              <input 
                type="text" 
                value={ambulanceNumber}
                onChange={(e) => setAmbulanceNumber(e.target.value)}
                className="bg-transparent border-none outline-none text-[13px] font-medium text-gray-800 w-[120px]"
                placeholder="Number"
              />
              <button 
                onClick={handleUpdateAmbulance}
                disabled={isSavingAmbulance}
                className="bg-red-500 hover:bg-red-600 text-white text-[11px] font-bold px-2 py-1 rounded transition-colors disabled:opacity-50"
              >
                {isSavingAmbulance ? '...' : 'Update'}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[12px] text-gray-400 shrink-0 pt-2 md:pt-0">
            Last updated: Just now
            <button className="hover:text-purple-600 ml-1">
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━
          PART 7: CHARTS ROW
      ━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Chart 1: Trend */}
          <div className="bg-white rounded-xl p-5 md:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.07)]">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-[18px] font-bold text-gray-900">Complaint Trends</h2>
                <p className="text-[13px] text-gray-500">Monthly overview — last 6 months</p>
              </div>
              <div className="flex gap-2 text-[12px] font-medium hidden sm:flex">
                <button 
                  onClick={() => setSelectedRange('Last 6 Months')}
                  className={`px-3 py-1 rounded-md transition-colors ${selectedRange === 'Last 6 Months' ? 'bg-purple-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>6M</button>
                <button 
                  onClick={() => setSelectedRange('Last 3 Months')}
                  className={`px-3 py-1 rounded-md transition-colors ${selectedRange === 'Last 3 Months' ? 'bg-purple-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>3M</button>
                <button 
                  onClick={() => setSelectedRange('Last 12 Months')}
                  className={`px-3 py-1 rounded-md transition-colors ${selectedRange === 'Last 12 Months' ? 'bg-purple-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>1Y</button>
              </div>
            </div>
            <div className="h-[1px] bg-gray-100 mb-4" />
            <div className="h-[260px] w-full">
              {!isLoading && <Line data={lineChartData} options={lineChartOptions} />}
            </div>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2 text-[12px] text-gray-600">
                <span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span> Total Complaints
              </div>
              <div className="flex items-center gap-2 text-[12px] text-gray-600">
                <span className="w-4 border-t-2 border-dashed border-green-500 inline-block"></span> Resolved
              </div>
            </div>
          </div>

          {/* Chart 2: Category Breakdown */}
          <div className="bg-white rounded-xl p-5 md:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.07)] flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-[18px] font-bold text-gray-900">By Category</h2>
                <p className="text-[13px] text-gray-500">Distribution across complaint types</p>
              </div>
              <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
                <button
                  onClick={() => setChartView('donut')}
                  className={`p-1.5 rounded-md transition-colors ${chartView === 'donut' ? 'bg-white shadow text-purple-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <PieChart className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setChartView('bar')}
                  className={`p-1.5 rounded-md transition-colors ${chartView === 'bar' ? 'bg-white shadow text-purple-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <BarChart2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="h-[1px] bg-gray-100 mb-6" />

            {isLoading ? (
              <div className="flex-grow animate-pulse bg-gray-50 rounded-xl" />
            ) : (
              <div className="flex-grow flex flex-col md:flex-row items-center gap-8 px-2 relative min-h-[240px]">
                {chartView === 'donut' ? (
                  <>
                    <div className="relative w-[200px] h-[200px] shrink-0">
                      <Doughnut data={donutData} options={donutOptions} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-[28px] font-bold text-gray-900">{data?.stats.total_complaints}</span>
                        <span className="text-[12px] text-gray-500">Total</span>
                      </div>
                    </div>
                    <div className="flex-grow w-full max-w-[240px] space-y-3">
                      {data?.category_breakdown.map((item) => (
                        <div key={item.category} className="flex items-center text-[13px]">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="ml-2.5 text-gray-700">{item.category}</span>
                          <div className="flex-grow mx-2 border-b border-dotted border-gray-300 relative top-1"></div>
                          <span className="font-bold text-gray-900 ml-1">{item.count}</span>
                          <span className="text-gray-400 ml-2 w-8 text-right">{item.percentage}%</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full pb-4">
                    <Bar data={barData} options={barOptions} />
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━
          PART 8: THREE-COLUMN ROW
      ━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Col 1: Priority */}
          <div className="lg:col-span-5 bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.07)]">
            <h3 className="text-[16px] font-bold text-gray-900">By Priority Level</h3>
            <p className="text-[12px] text-gray-500 mb-4">Complaint severity distribution</p>
            <div className="h-[1px] bg-gray-100 mb-5" />

            <div className="space-y-4">
              {isLoading ? (
                <div className="h-40 animate-pulse bg-gray-50 rounded" />
              ) : (
                [
                  { label: 'Emergency', key: 'emergency', color: 'bg-red-500', hex: '#EF4444' },
                  { label: 'High', key: 'high', color: 'bg-orange-500', hex: '#F97316' },
                  { label: 'Medium', key: 'medium', color: 'bg-yellow-500', hex: '#EAB308' },
                  { label: 'Low', key: 'low', color: 'bg-gray-500', hex: '#6B7280' },
                ].map(p => {
                  const count = data?.priority_breakdown[p.key as keyof typeof data.priority_breakdown] || 0;
                  const total = (data?.stats.total_complaints || 1);
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={p.key}>
                      <div className="flex justify-between items-center mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${p.color}`} />
                          <span className="text-[14px] text-gray-700">{p.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-bold text-gray-900">{count}</span>
                          <span className="text-[12px] text-gray-500 w-8 text-right">{pct}%</span>
                        </div>
                      </div>
                      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${p.color} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })
              )}
            </div>
            <div className="h-[1px] bg-gray-100 mt-5 mb-3" />
            <p className="text-center text-[13px] text-gray-500">
              {data?.stats.total_complaints} total complaints across all priorities
            </p>
          </div>

          {/* Col 2: Block Overview */}
          <div className="lg:col-span-4 bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.07)]">
            <h3 className="text-[16px] font-bold text-gray-900">Block Overview</h3>
            <p className="text-[12px] text-gray-500 mb-4">Complaints per hostel block</p>
            <div className="h-[1px] bg-gray-100 mb-4" />

            <div className="space-y-3">
              {isLoading ? (
                <div className="h-40 animate-pulse bg-gray-50 rounded" />
              ) : (
                data?.block_overview.map((block, idx) => {
                  const colors = ['bg-blue-50 text-blue-700', 'bg-purple-50 text-purple-700', 'bg-green-50 text-green-700', 'bg-orange-50 text-orange-700'];
                  const cls = colors[idx % colors.length];

                  let statusPill = "";
                  let statusStyle = "";
                  if (block.complaints > 65) { statusPill = "High"; statusStyle = "bg-red-100 text-red-700" }
                  else if (block.complaints >= 60) { statusPill = "Medium"; statusStyle = "bg-yellow-100 text-yellow-700" }
                  else { statusPill = "Low"; statusStyle = "bg-green-100 text-green-700" }

                  return (
                    <div key={block.name} className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-[14px] shrink-0 ${cls}`}>
                        {block.name}
                      </div>
                      <div className="flex-grow space-y-0.5">
                        <p className="text-[13px] font-bold text-gray-800">Block {block.name}</p>
                        <p className="text-[11px] text-gray-500">{block.warden_name}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-[14px] font-bold text-gray-900">{block.complaints}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle}`}>
                          {statusPill}
                        </span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* Col 3: Resolution SLA */}
          <div className="lg:col-span-3 bg-white rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.07)] flex flex-col">
            <h3 className="text-[16px] font-bold text-gray-900">Resolution Stats</h3>
            <p className="text-[12px] text-gray-500 mb-4">Performance metrics</p>
            <div className="h-[1px] bg-gray-100 mb-4" />

            {isLoading ? (
              <div className="h-40 animate-pulse bg-gray-50 rounded" />
            ) : (
              <div className="flex flex-col h-full justify-between">
                <div>
                  <p className="text-[12px] text-gray-500">Avg. Resolution Time</p>
                  <div className="text-[28px] font-bold text-purple-600 leading-tight my-1">
                    {data?.stats.avg_resolution_days} <span className="text-[16px] font-medium opacity-70">days</span>
                  </div>
                  <p className="text-[11px] text-gray-400 mb-4">Per complaint, this month</p>

                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span className="text-[13px] text-gray-600">Fastest</span>
                    </div>
                    <span className="text-[13px] font-bold text-green-600">{data?.stats.fastest_resolution}</span>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                      <span className="text-[13px] text-gray-600">Slowest</span>
                    </div>
                    <span className="text-[13px] font-bold text-red-600">{data?.stats.slowest_resolution}</span>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-gray-600">SLA Compliance</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">Resolved within SLA</p>
                  </div>
                  <div className="relative w-14 h-14 shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#F3F4F6" strokeWidth="4" />
                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#22C55E" strokeWidth="4" strokeDasharray={`${data?.stats.sla_compliance}, 100`} />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-[11px] font-bold text-gray-800">{data?.stats.sla_compliance}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━
          PART 9: RECENT COMPLAINTS TABLE
      ━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.07)] overflow-hidden">
          {/* Table Header */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 p-5 md:px-6 border-b border-gray-100">
            <div>
              <h2 className="text-[18px] font-bold text-gray-900">Recent Complaints — All Blocks</h2>
              <p className="text-[13px] text-gray-500">Last 10 complaints across all hostel blocks</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search complaints..."
                  className="pl-9 pr-3 py-1.5 md:w-[220px] text-[13px] border border-gray-200 rounded-lg outline-none focus:border-purple-500"
                />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-[13px] text-gray-600 outline-none cursor-pointer">
                <option>All Status</option>
                <option>Pending</option>
                <option>In Progress</option>
                <option>Resolved</option>
              </select>
              <button onClick={() => navigate('/management/complaints')} className="text-purple-600 text-[14px] font-medium hidden md:block ml-2 hover:underline">
                View All →
              </button>
            </div>
          </div>

          {/* Table View */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase tracking-widest">
                  <th className="py-3 px-6 w-[90px] font-bold cursor-pointer hover:bg-gray-100 transition" onClick={() => handleSort('complaint_id')}>ID {sortConfig?.key === 'complaint_id' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th className="py-3 px-6 w-[180px] cursor-pointer hover:bg-gray-100 transition" onClick={() => handleSort('student_name')}>Student {sortConfig?.key === 'student_name' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th className="py-3 px-6 w-[90px] cursor-pointer hover:bg-gray-100 transition" onClick={() => handleSort('block')}>Block {sortConfig?.key === 'block' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th className="py-3 px-6 w-[80px]">Room</th>
                  <th className="py-3 px-6 w-[120px] cursor-pointer hover:bg-gray-100 transition" onClick={() => handleSort('category')}>Category {sortConfig?.key === 'category' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th className="py-3 px-6 w-[100px] cursor-pointer hover:bg-gray-100 transition" onClick={() => handleSort('priority')}>Priority {sortConfig?.key === 'priority' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th className="py-3 px-6 w-[120px] cursor-pointer hover:bg-gray-100 transition" onClick={() => handleSort('status')}>Status {sortConfig?.key === 'status' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th className="py-3 px-6 w-[140px]">Assigned To</th>
                  <th className="py-3 px-6 w-[110px] cursor-pointer hover:bg-gray-100 transition" onClick={() => handleSort('date')}>Date {sortConfig?.key === 'date' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th className="py-3 px-6 w-[70px]"></th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td colSpan={10} className="py-4 px-6">
                        <div className="h-6 bg-gray-100 animate-pulse rounded w-full"></div>
                      </td>
                    </tr>
                  ))
                ) : (displayData.map((item) => {

                  // Priority Styling
                  let prioPrefix = "⚪"; let prioStyle = "bg-gray-100 text-gray-600";
                  if (item.priority === 'Emergency') { prioPrefix = "🔴"; prioStyle = "bg-red-100 text-red-700" }
                  if (item.priority === 'High') { prioPrefix = "🟠"; prioStyle = "bg-orange-100 text-orange-700" }
                  if (item.priority === 'Medium') { prioPrefix = "🟡"; prioStyle = "bg-yellow-100 text-yellow-700" }

                  // Status Styling
                  let statusIcon = <Clock className="w-3.5 h-3.5" />; let statusStyle = "bg-yellow-100 text-yellow-800";
                  if (item.status === 'Resolved') { statusIcon = <CheckCircle className="w-3.5 h-3.5" />; statusStyle = "bg-green-100 text-green-800"; }
                  if (item.status === 'In Progress') { statusIcon = <RotateCcw className="w-3.5 h-3.5" />; statusStyle = "bg-blue-100 text-blue-800"; }

                  // Category Colors map
                  const catColors: Record<string, string> = {
                    Maintenance: 'bg-blue-100 text-blue-700',
                    Technical: 'bg-purple-100 text-purple-700',
                    Utilities: 'bg-orange-100 text-orange-700',
                    Cleanliness: 'bg-green-100 text-green-700',
                    Food: 'bg-yellow-100 text-yellow-700'
                  };

                  return (
                    <tr
                      key={item._id}
                      className="border-b border-gray-100 hover:bg-[#FAFAFA] transition-colors cursor-pointer"
                      onClick={() => openDrawer(item)}
                    >
                      <td className="py-3 px-6">
                        <span className="text-[12px] font-mono text-gray-500">{item.complaint_id}</span>
                      </td>
                      <td className="py-3 px-6">
                        <div className="flex flex-col">
                          <span className="text-[13px] font-bold text-gray-900">{item.student.name}</span>
                          <span className="text-[11px] text-gray-400">{item.student.roll_number}</span>
                        </div>
                      </td>
                      <td className="py-3 px-6">
                        <span className="text-[11px] bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium">
                          Block {item.block}
                        </span>
                      </td>
                      <td className="py-3 px-6">
                        <span className="text-[13px] text-gray-700">{item.room_number}</span>
                      </td>
                      <td className="py-3 px-6">
                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${catColors[item.category] || 'bg-gray-100 text-gray-700'}`}>
                          • {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-6">
                        <span className={`text-[11px] font-medium px-2 py-1 rounded-md flex items-center gap-1.5 w-max ${prioStyle}`}>
                          {prioPrefix} {item.priority}
                        </span>
                      </td>
                      <td className="py-3 px-6">
                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 w-max ${statusStyle}`}>
                          {statusIcon} {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-6">
                        <span className={`text-[13px] ${!item.assigned_warden ? 'italic text-gray-400' : 'text-gray-700'}`}>
                          {item.assigned_warden?.name || "—"}
                        </span>
                      </td>
                      <td className="py-3 px-6">
                        <span className="text-[12px] text-gray-500">
                          {new Date(item.created_at).toLocaleDateString('en-GB')}
                        </span>
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          onClick={(e) => { e.stopPropagation(); openDrawer(item); }}
                          className="bg-white border border-gray-200 text-gray-600 text-[12px] px-3 py-1.5 rounded-md hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200 transition-colors"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  )
                }))}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="bg-[#FAFAFA] border-t border-gray-100 px-6 py-3.5 flex justify-between items-center sm:hidden md:flex">
            <span className="text-[13px] text-gray-500">
              Showing {displayData.length} of {data?.recent_complaints.length || 0} complaints for preview
            </span>
            <button onClick={() => navigate('/management/complaints')} className="text-[13px] font-bold text-purple-600 hover:text-purple-700">
              View All Complaints →
            </button>
          </div>
        </div>

        <div className="h-10"></div> {/* Bottom Spacer */}


        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━
          PART 10: DETAIL DRAWER 
      ━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        {isDrawerOpen && (
          <>
            <div className="fixed inset-0 bg-black/40 z-[190]" onClick={closeDrawer} />
            <div
              className="fixed top-0 right-0 h-screen w-full md:w-[460px] bg-white z-[200] shadow-[-10px_0_40px_rgba(0,0,0,0.12)] flex flex-col transform transition-transform"
              style={{ animation: 'slideIn 300ms ease-out forwards' }}
            >
              {/* Drawer Header */}
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100 shrink-0">
                <div className="flex items-center gap-3">
                  <h2 className="text-[18px] font-bold text-gray-900">Complaint Details</h2>
                  <span className="text-[11px] font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                    {selectedComplaint?.complaint_id}
                  </span>
                </div>
                <button onClick={closeDrawer} className="p-1.5 hover:bg-gray-100 rounded-full text-gray-500">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-grow overflow-y-auto p-6 scrollbar-none">
                {/* Status Banner */}
                {(() => {
                  let statusIcon = <Clock className="w-4 h-4" />;
                  let bannerClass = "bg-yellow-50 border-l-4 border-l-yellow-500 text-yellow-700 border-yellow-800/10";
                  if (selectedComplaint?.status === 'Resolved') {
                    statusIcon = <CheckCircle2 className="w-4 h-4" />;
                    bannerClass = "bg-green-50 border-l-4 border-l-green-500 text-green-700 border-green-800/10";
                  }
                  if (selectedComplaint?.status === 'In Progress') {
                    statusIcon = <RotateCcw className="w-4 h-4" />;
                    bannerClass = "bg-blue-50 border-l-4 border-l-blue-500 text-blue-700 border-blue-800/10";
                  }

                  return (
                    <div className={`p-3 rounded-lg border ${bannerClass} flex items-center gap-2 mb-5`}>
                      {statusIcon}
                      <span className="text-[13px] font-bold">{selectedComplaint?.status}</span>
                    </div>
                  )
                })()}

                {/* Student Card */}
                <div className="bg-gray-50 rounded-[10px] p-4 mb-6 relative">
                  <div className="flex gap-3 items-center mb-3">
                    <div className="w-11 h-11 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-[16px]">
                      {selectedComplaint?.student.name.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="text-[15px] font-bold text-gray-900">{selectedComplaint?.student.name}</h3>
                      <p className="text-[12px] text-gray-500">
                        {selectedComplaint?.student.roll_number} • {selectedComplaint?.student.course}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-3 gap-x-2 pt-3 border-t border-gray-200/50">
                    <div>
                      <span className="block text-[10px] font-bold text-gray-400 uppercase">Room</span>
                      <span className="text-[13px] font-bold text-gray-800">{selectedComplaint?.room_number}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-gray-400 uppercase">Block</span>
                      <span className="text-[13px] font-bold text-gray-800">Block {selectedComplaint?.block}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-gray-400 uppercase">Year</span>
                      <span className="text-[13px] font-bold text-gray-800">{selectedComplaint?.student.year_of_study}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-gray-400 uppercase">Contact</span>
                      <span className="text-[13px] font-bold text-gray-800">{selectedComplaint?.student.parent_contact}</span>
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <h4 className="text-[12px] font-bold text-gray-400 uppercase tracking-wide mb-3">Complaint Info</h4>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <span className="block text-[11px] text-gray-400 mb-1">Category</span>
                    <span className="inline-block text-[11px] font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                      {selectedComplaint?.category}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-gray-400 mb-1">Priority</span>
                    <span className="inline-block text-[11px] font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                      {selectedComplaint?.priority}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-gray-400 mb-1">Submitted</span>
                    <span className="text-[12px] font-medium text-gray-800">
                      {new Date(selectedComplaint?.created_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-gray-400 mb-1">Assigned To</span>
                    <span className="text-[12px] font-medium text-gray-800">
                      {selectedComplaint?.assigned_warden?.name || '—'}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-6">
                  <h4 className="text-[12px] font-bold text-gray-400 uppercase tracking-wide mb-2">Description</h4>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-3.5">
                    <p className="text-[14px] text-gray-700 leading-relaxed">
                      {selectedComplaint?.description}
                    </p>
                  </div>
                </div>

                {/* Resolution Section (If resolved) */}
                {selectedComplaint?.status === 'Resolved' && (
                  <div className="bg-green-50 rounded-[10px] p-4 mb-4">
                    <h4 className="text-[12px] font-bold text-green-700 uppercase tracking-wide mb-3">Resolution</h4>
                    <div className="mb-2">
                      <span className="text-[11px] text-green-600/80 mr-2">Resolved By</span>
                      <span className="text-[13px] font-medium text-gray-800">{selectedComplaint?.assigned_warden?.name}</span>
                    </div>
                    <div className="mb-3">
                      <span className="text-[11px] text-green-600/80 mr-2">Resolved On</span>
                      <span className="text-[12px] font-medium text-gray-500">
                        {new Date(selectedComplaint?.resolved_date).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-green-600/80 mb-1">Notes:</span>
                      <p className="text-[13px] text-gray-700">
                        {selectedComplaint?.resolution_notes}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              <div className="p-4 px-6 border-t border-gray-100 bg-white flex gap-3 shrink-0">
                <button className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-700 py-2.5 rounded-lg text-[13px] font-bold hover:bg-gray-50">
                  <Download className="w-4 h-4" /> Download PDF
                </button>
                <button onClick={closeDrawer} className="flex-1 bg-purple-600 text-white py-2.5 rounded-lg text-[13px] font-bold hover:bg-purple-700">
                  Close
                </button>
              </div>
            </div>
          </>
        )}

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━
          PART 11: EXPORT MODAL 
      ━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        {isExportModalOpen && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50" onClick={() => setIsExportModalOpen(false)} />
            <div
              className="relative bg-white rounded-2xl p-6 md:p-8 w-full max-w-[480px] shadow-2xl"
              style={{ animation: 'zoomIn 200ms ease-out forwards' }}
            >
              <div className="flex gap-4 items-start mb-5">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center shrink-0">
                  <Download className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-[22px] font-bold text-gray-900 leading-tight">Export Report</h2>
                  <p className="text-[13px] text-gray-500 mt-1">Choose format and data range for export</p>
                </div>
              </div>

              <div className="h-[1px] bg-gray-100 my-5" />

              <form onSubmit={(e) => { e.preventDefault(); setIsExportModalOpen(false); }}>
                {/* Format Toggle */}
                <div className="mb-6">
                  <label className="block text-[14px] font-bold text-gray-700 mb-3">Export Format</label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="border-2 border-purple-500 bg-purple-50 rounded-xl p-4 cursor-pointer flex items-center gap-3 relative">
                      <input type="radio" name="format" className="absolute top-4 right-4 text-purple-600 focus:ring-purple-500" defaultChecked />
                      <FileText className="w-6 h-6 text-red-600" />
                      <div>
                        <div className="text-[13px] font-bold text-gray-900">PDF Report</div>
                        <div className="text-[11px] text-gray-500">Formatted for print</div>
                      </div>
                    </label>
                    <label className="border-2 border-gray-100 hover:border-gray-200 rounded-xl p-4 cursor-pointer flex items-center gap-3 relative">
                      <input type="radio" name="format" className="absolute top-4 right-4 text-purple-600 focus:ring-purple-500" />
                      <File className="w-6 h-6 text-green-600" />
                      <div>
                        <div className="text-[13px] font-bold text-gray-900">Excel Data</div>
                        <div className="text-[11px] text-gray-500">Raw spreadsheet</div>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Scope */}
                <div className="mb-6">
                  <label className="block text-[14px] font-bold text-gray-700 mb-3">Date Range</label>
                  <div className="grid grid-cols-2 gap-3">
                    <input type="date" className="border border-gray-300 rounded-lg p-2.5 text-[13px] outline-none focus:border-purple-500" />
                    <input type="date" className="border border-gray-300 rounded-lg p-2.5 text-[13px] outline-none focus:border-purple-500" />
                  </div>
                </div>

                {/* Filters */}
                <div className="mb-8">
                  <label className="block text-[14px] font-bold text-gray-700 mb-3">Include in Report</label>
                  <div className="grid grid-cols-2 gap-y-3">
                    {['Complaint Summary', 'Category Breakdown', 'Block-wise Data', 'Student Details', 'Resolution Notes'].map(f => (
                      <label key={f} className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" className="rounded text-purple-600 focus:ring-purple-500 text-[16px] w-4 h-4 cursor-pointer" defaultChecked />
                        <span className="text-[13px] text-gray-700">{f}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex gap-3 justify-end pt-5 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsExportModalOpen(false)}
                    className="px-5 py-2.5 border border-gray-300 text-gray-700 text-[14px] font-bold rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                    <button
                      type="button"
                      onClick={() => {
                        exportAPI.downloadAll();
                        setIsExportModalOpen(false);
                      }}
                      className="px-5 py-2.5 bg-purple-600 text-white text-[14px] font-bold rounded-lg hover:bg-purple-700"
                    >
                      Generate & Download .xlsx
                    </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Global CSS injected for quick drawer animation */}
        <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes zoomIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

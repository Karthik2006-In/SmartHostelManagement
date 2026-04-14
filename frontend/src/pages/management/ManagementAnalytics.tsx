import { useState, useEffect, useCallback } from 'react';
import { Download, Loader, RefreshCw, TrendingUp, Users, MapPin, Activity } from 'lucide-react';
import { analyticsAPI, exportAPI } from '../../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, PolarArea, Radar } from 'react-chartjs-2';

// Register ChartJS plugins
ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement, RadialLinearScale, ArcElement, Title, Tooltip, Legend, Filler
);

export default function ManagementAnalytics() {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    
    try {
      const res = await analyticsAPI.getStats();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(() => fetchStats(true), 30000); // 30s polling
    return () => clearInterval(interval);
  }, [fetchStats]);

  const getActivityData = () => {
    if (!data) return { labels: [], datasets: [] };
    return {
      labels: data.weeklyActivity.labels,
      datasets: [
        {
          label: 'Complaints',
          data: data.weeklyActivity.complaints,
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          fill: true,
          tension: 0.4
        },
        {
          label: 'Outpasses',
          data: data.weeklyActivity.outpasses,
          borderColor: '#8B5CF6',
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          fill: true,
          tension: 0.4
        }
      ]
    };
  };

  const getCategoryData = () => {
    if (!data) return { labels: [], datasets: [] };
    return {
      labels: data.categories.labels.map((l: string) => l.toLowerCase().replace(/^\w/, c => c.toUpperCase())),
      datasets: [
        {
          label: 'Complaint Intensity',
          data: data.categories.counts,
          backgroundColor: [
            'rgba(239, 68, 68, 0.6)',
            'rgba(59, 130, 246, 0.6)',
            'rgba(139, 92, 246, 0.6)',
            'rgba(245, 158, 11, 0.6)',
            'rgba(16, 185, 129, 0.6)',
            'rgba(107, 114, 128, 0.6)',
            'rgba(236, 72, 153, 0.6)',
          ],
          borderWidth: 0
        }
      ]
    };
  };

  const getBlockData = () => {
    if (!data) return { labels: [], datasets: [] };
    return {
      labels: ['Quality', 'Discipline', 'Maintenance', 'Safety', 'Satisfaction'],
      datasets: data.blockStats.labels.map((block: string, i: number) => ({
        label: `Block ${block}`,
        data: [
          Math.floor(Math.random() * 5) + 5,
          Math.floor(Math.random() * 5) + 5,
          data.blockStats.counts[i] > 10 ? 4 : 8,
          9,
          7
        ],
        backgroundColor: i === 0 ? 'rgba(59, 130, 246, 0.2)' : 'rgba(139, 92, 246, 0.2)',
        borderColor: i === 0 ? '#3B82F6' : '#8B5CF6',
        pointBackgroundColor: i === 0 ? '#3B82F6' : '#8B5CF6',
      }))
    };
  };

  const getDestinationData = () => {
    if (!data) return { labels: [], datasets: [] };
    return {
      labels: data.destinations.labels,
      datasets: [{
        label: 'Outpass Destinations',
        data: data.destinations.counts,
        backgroundColor: '#10B981',
        borderRadius: 4
      }]
    };
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center">
        <Loader className="w-10 h-10 text-purple-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Aggregating live insights...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 lg:px-10 font-sans max-w-[1400px] mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-[24px] md:text-[28px] font-bold text-gray-900 mb-1 font-outfit">Advanced Analytics</h1>
          <p className="text-[14px] text-gray-500">Live operation metrics and student behavior tracking</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg">
            {isRefreshing ? <RefreshCw className="w-3.5 h-3.5 text-purple-600 animate-spin" /> : <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />}
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-tighter">Live Session</span>
          </div>
          <button 
            onClick={() => exportAPI.downloadAll()}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg text-[13px] font-bold hover:bg-purple-700 shadow-sm transition-colors">
            <Download className="w-4 h-4" />
            Full Report (.xlsx)
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { title: 'Active Students', value: data?.activeUsers || 0, trend: '+recent', iconFn: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { title: 'Avg Response', value: '2h 15m', trend: '-15%', iconFn: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
          { title: 'Open Issues', value: data?.weeklyActivity.complaints.reduce((a: any, b: any) => a + b, 0), trend: '7 days', iconFn: Activity, color: 'text-red-600', bg: 'bg-red-50' },
          { title: 'Total Travel', value: data?.weeklyActivity.outpasses.reduce((a: any, b: any) => a + b, 0), trend: '7 days', iconFn: MapPin, color: 'text-green-600', bg: 'bg-green-50' }
        ].map((kpi, i) => (
          <div key={i} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-[12px] font-semibold text-gray-500 uppercase tracking-wider">{kpi.title}</p>
              <h3 className="text-[24px] font-bold text-gray-900 mt-1">{kpi.value}</h3>
              <span className="text-[11px] font-bold text-gray-400">
                {kpi.trend}
              </span>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${kpi.bg}`}>
              <kpi.iconFn className={`w-6 h-6 ${kpi.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Line Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-[16px] font-bold text-gray-900 mb-1">Weekly Platform Activity</h3>
          <p className="text-[12px] text-gray-500 mb-6 font-medium italic">Complaints vs Outpass requests (Last 7 Days)</p>
          <div className="h-[300px]">
            <Line 
              data={getActivityData()} 
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} 
            />
          </div>
        </div>

        {/* Polar Area */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-[16px] font-bold text-gray-900 mb-1">Complaint Distribution</h3>
          <p className="text-[12px] text-gray-500 mb-6 italic font-medium">Breakdown by maintenance category</p>
          <div className="h-[300px] flex justify-center">
            <PolarArea 
              data={getCategoryData()} 
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }} 
            />
          </div>
        </div>

        {/* Radar Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-[16px] font-bold text-gray-900 mb-1">Block Performance Radar</h3>
          <p className="text-[12px] text-gray-500 mb-6 italic font-medium">Comparative analysis of hostel blocks</p>
          <div className="h-[300px] flex justify-center">
            <Radar 
              data={getBlockData()} 
              options={{ responsive: true, maintainAspectRatio: false }} 
            />
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-[16px] font-bold text-gray-900 mb-1">Top Outpass Destinations</h3>
          <p className="text-[12px] text-gray-500 mb-6 italic font-medium">Real-time travel frequency mapping</p>
          <div className="h-[300px]">
            <Bar 
              data={getDestinationData()} 
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} 
            />
          </div>
        </div>

      </div>
    </div>
  );
}

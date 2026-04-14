import { useState } from 'react';
import { Download, FileText, FileSpreadsheet, CheckCircle, Clock, Database, Users, AlertTriangle, FileDown } from 'lucide-react';
import { exportAPI } from '../../services/api';

export default function ManagementReports() {
  const [downloading, setDownloading] = useState<string | null>(null);
  const [recentDownloads, setRecentDownloads] = useState<{ name: string; time: Date }[]>([]);

  const handleExport = async (type: string) => {
    setDownloading(type);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('You must be logged in to download reports.');
        return;
      }
      switch (type) {
        case 'students': exportAPI.downloadStudents(); break;
        case 'complaints': exportAPI.downloadComplaints(); break;
        case 'outpasses': exportAPI.downloadOutpasses(); break;
        case 'all': exportAPI.downloadAll(); break;
      }
      setRecentDownloads(prev => [{ name: `${type.charAt(0).toUpperCase() + type.slice(1)} Export`, time: new Date() }, ...prev.slice(0, 4)]);
    } finally {
      setTimeout(() => setDownloading(null), 1000);
    }
  };

  const exportOptions = [
    {
      id: 'students',
      label: 'Students Directory',
      desc: 'All student details: name, roll number, room, block, parent contact',
      icon: Users,
      color: 'blue',
    },
    {
      id: 'complaints',
      label: 'Complaints Report',
      desc: 'All complaints with category, priority, status, assigned warden',
      icon: AlertTriangle,
      color: 'orange',
    },
    {
      id: 'outpasses',
      label: 'Outpass Records',
      desc: 'All outpasses with QR scan status, approval dates, student info',
      icon: FileText,
      color: 'green',
    },
    {
      id: 'all',
      label: 'Full Hostel Report',
      desc: 'Combined Excel workbook with all data (Students + Complaints + Outpasses)',
      icon: Database,
      color: 'purple',
    },
  ];

  const colorMap: Record<string, string> = {
    blue: 'border-blue-200 bg-blue-50 hover:border-blue-400 text-blue-700',
    orange: 'border-orange-200 bg-orange-50 hover:border-orange-400 text-orange-700',
    green: 'border-green-200 bg-green-50 hover:border-green-400 text-green-700',
    purple: 'border-purple-200 bg-purple-50 hover:border-purple-400 text-purple-700',
  };
  const btnColorMap: Record<string, string> = {
    blue: 'bg-blue-600 hover:bg-blue-700',
    orange: 'bg-orange-600 hover:bg-orange-700',
    green: 'bg-green-600 hover:bg-green-700',
    purple: 'bg-purple-600 hover:bg-purple-700',
  };

  return (
    <div className="p-4 md:p-8 lg:px-10 font-sans max-w-[1400px] mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-[24px] md:text-[28px] font-bold text-gray-900 mb-1">Excel Reports</h1>
        <p className="text-[14px] text-gray-500">Download live data directly from MongoDB as Excel files</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Export Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {exportOptions.map(opt => {
            const Icon = opt.icon;
            return (
              <div key={opt.id} className={`border-2 ${colorMap[opt.color]} rounded-xl p-6 transition-all`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <Icon className="w-6 h-6 mb-2" />
                    <h3 className="text-[15px] font-bold text-gray-900">{opt.label}</h3>
                    <p className="text-[12px] text-gray-500 mt-1">{opt.desc}</p>
                  </div>
                  <FileSpreadsheet className="w-5 h-5 text-green-600 flex-shrink-0" />
                </div>
                <button
                  onClick={() => handleExport(opt.id)}
                  disabled={downloading === opt.id}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 ${btnColorMap[opt.color]} text-white rounded-lg text-[13px] font-bold transition-all ${downloading === opt.id ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <FileDown className="w-4 h-4" />
                  {downloading === opt.id ? 'Downloading...' : 'Download .xlsx'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Info box */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-[16px] font-bold text-gray-900 mb-3">About Excel Exports</h2>
            <ul className="space-y-2 text-[13px] text-gray-600">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                Data is fetched live from MongoDB
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                All fields are exported in proper column format
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                QR verified status included in outpass report
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                Full Report includes all 3 sheets in one file
              </li>
            </ul>
          </div>

          {/* Recent Downloads */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-[16px] font-bold text-gray-900 mb-4">Recent Downloads</h2>
            {recentDownloads.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <Download className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-[13px]">No downloads yet this session</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentDownloads.map((d, i) => (
                  <div key={i} className="flex gap-3 items-start border-b border-gray-50 pb-3 last:border-0">
                    <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-gray-800">{d.name}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        {d.time.toLocaleTimeString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

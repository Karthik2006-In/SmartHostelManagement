import { useState, useEffect } from 'react';
import { Download, Loader, RefreshCw } from 'lucide-react';
import { outpassAPI, exportAPI } from '../../services/api';

export default function ManagementOutpass() {
  const [outpasses, setOutpasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterHostel, setFilterHostel] = useState('All Hostels');
  const [filterPurpose, setFilterPurpose] = useState('All Purposes');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'} | null>(null);

  const fetchOutpasses = async () => {
    setIsLoading(true);
    try {
      const res = await outpassAPI.getAll();
      if (res.success) {
        setOutpasses(res.data.map((o: any) => ({
          id: o._id,
          unique_id: o.uniqueCode || o._id.slice(-6).toUpperCase(),
          student: o.studentId?.userId?.name || 'Unknown',
          hostel: o.studentId?.blockWing || 'Unknown',
          purpose: o.purpose,
          destination: o.destination || 'N/A',
          departure: o.outDate ? new Date(o.outDate).toLocaleDateString('en-IN') + ' ' + (o.outTime || '') : 'N/A',
          returnDate: o.inTime || 'N/A',
          status: o.status,
          approvedBy: o.approvedById?.userId?.name || 'Pending'
        })));
      }
    } catch (error) {
      console.error('Failed to fetch outpasses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOutpasses();
  }, []);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  let filteredOutpasses = outpasses.filter(item => {
    if (filterHostel !== 'All Hostels' && item.hostel !== filterHostel) return false;
    if (filterPurpose !== 'All Purposes' && item.purpose !== filterPurpose) return false;
    if (filterStatus !== 'All Status' && item.status !== filterStatus) return false;
    return true;
  });

  if (sortConfig) {
    filteredOutpasses.sort((a: any, b: any) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  return (
    <div className="p-8 font-sans max-w-[1400px] mx-auto w-full">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-[24px] font-bold text-gray-900 mb-1 font-outfit">Outpass Overview</h1>
          <p className="text-[14px] text-gray-500 italic">Complete view of all current and past outpasses</p>
        </div>
        <button 
          onClick={() => exportAPI.downloadOutpasses()}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm transition-all font-bold text-[14px]">
          <Download className="w-4 h-4" />
          Export Report (.xlsx)
        </button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center p-12 bg-white rounded-xl border border-gray-100 shadow-sm mb-8">
          <Loader className="w-8 h-8 animate-spin text-indigo-400 mr-3" />
          <span className="text-gray-500 font-medium">Loading outpass data...</span>
          <RefreshCw className="w-4 h-4 ml-4 text-gray-300 animate-spin-slow" />
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden text-[13px]">
        {/* Card Header & Filters */}
        <div className="p-4 flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-gray-100">
          <h2 className="text-[16px] font-bold text-gray-900">All Outpasses</h2>
          <div className="flex flex-wrap items-center gap-3">
            <select value={filterHostel} onChange={(e) => setFilterHostel(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 text-[13px] outline-none focus:border-gray-400 cursor-pointer">
              <option value="All Hostels">All Hostels</option>
              <option value="Block A">Block A</option>
              <option value="Block B">Block B</option>
              <option value="Block C">Block C</option>
            </select>
            <select value={filterPurpose} onChange={(e) => setFilterPurpose(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 text-[13px] outline-none focus:border-gray-400 cursor-pointer">
              <option value="All Purposes">All Purposes</option>
              <option value="Home Visit">Home Visit</option>
              <option value="Medical Exam">Medical Exam</option>
              <option value="Family Emergency">Family Emergency</option>
              <option value="Wedding Event">Wedding Event</option>
              <option value="Local Outing">Local Outing</option>
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 text-[13px] outline-none focus:border-gray-400 cursor-pointer">
              <option value="All Status">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table Area */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100">
                <th className="py-4 px-6 font-bold w-[90px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('id')}>ID {sortConfig?.key === 'id' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[160px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('student')}>STUDENT {sortConfig?.key === 'student' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[110px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('hostel')}>HOSTEL {sortConfig?.key === 'hostel' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[160px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('purpose')}>PURPOSE {sortConfig?.key === 'purpose' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[140px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('destination')}>DESTINATION {sortConfig?.key === 'destination' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[110px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('departure')}>DEPARTURE {sortConfig?.key === 'departure' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[110px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('returnDate')}>RETURN {sortConfig?.key === 'returnDate' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold cursor-pointer hover:bg-gray-200" onClick={() => handleSort('status')}>STATUS {sortConfig?.key === 'status' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
              </tr>
            </thead>
            <tbody>
              {filteredOutpasses.map((item, index) => {
                // Status Styling
                let statusStyle = "bg-gray-100 text-gray-700";
                if (item.status === 'Approved') statusStyle = "bg-green-100 text-green-700";
                if (item.status === 'Pending') statusStyle = "bg-yellow-100 text-yellow-700";
                if (item.status === 'Rejected') statusStyle = "bg-red-100 text-red-700";

                return (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6 font-bold text-gray-900">{item.unique_id}</td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-gray-800">{item.student}</div>
                      <div className="text-[11px] text-gray-400 italic">Portal ID: {item.id.slice(-6).toUpperCase()}</div>
                    </td>
                    <td className="py-4 px-6 text-gray-500">Block {item.hostel}</td>
                    <td className="py-4 px-6 text-gray-600 font-medium">{item.purpose}</td>
                    <td className="py-4 px-6 text-gray-500">{item.destination}</td>
                    <td className="py-4 px-6 text-gray-500">{item.departure}</td>
                    <td className="py-4 px-6 text-gray-500">{item.returnDate}</td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-1">
                        <span className={`text-[11px] font-semibold px-3 py-1 rounded-full w-fit ${statusStyle}`}>
                          {item.status}
                        </span>
                        {item.status === 'Approved' && (
                          <span className="text-[10px] text-gray-400">By: {item.approvedBy}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Download, Loader } from 'lucide-react';
import { complaintsAPI, exportAPI } from '../../services/api';

export default function ManagementComplaints() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterHostel, setFilterHostel] = useState('All Hostels');
  const [filterCategory, setFilterCategory] = useState('All Categories');
  const [filterPriority, setFilterPriority] = useState('All Priorities');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'} | null>(null);

  const fetchComplaints = async () => {
    setIsLoading(true);
    try {
      const res = await complaintsAPI.getManagementComplaints();
      if (res.success) {
        setComplaints(res.data.map((c: any) => ({
          id: c._id,
          complaint_id: c.complaint_id || c._id.slice(-6).toUpperCase(),
          student: c.studentId?.userId?.name || 'Unknown Student',
          hostel: c.studentId?.blockWing || 'Unknown',
          room: c.roomNumber || 'N/A',
          category: c.category,
          priority: c.priority,
          status: c.status,
          assignedWarden: c.assignedToId?.userId?.name || 'Unassigned',
          date: new Date(c.createdAt).toLocaleDateString('en-IN')
        })));
      }
    } catch (error) {
      console.error('Failed to fetch complaints:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  let filteredComplaints = complaints.filter(item => {
    if (filterHostel !== 'All Hostels' && item.hostel !== filterHostel) return false;
    if (filterCategory !== 'All Categories' && item.category !== filterCategory) return false;
    if (filterPriority !== 'All Priorities' && item.priority !== filterPriority) return false;
    if (filterStatus !== 'All Status' && item.status !== filterStatus) return false;
    return true;
  });

  if (sortConfig) {
    filteredComplaints.sort((a: any, b: any) => {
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
          <h1 className="text-[24px] font-bold text-gray-900 mb-1 font-outfit">Complaints Overview</h1>
          <p className="text-[14px] text-gray-500 italic">Complete view of all hostel complaints updated in real-time</p>
        </div>
        <button 
          onClick={() => exportAPI.downloadComplaints()}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm transition-all font-bold text-[14px]">
          <Download className="w-4 h-4" />
          Export Report (.xlsx)
        </button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center p-12 bg-white rounded-xl border border-gray-100 shadow-sm mb-8">
          <Loader className="w-8 h-8 animate-spin text-indigo-400 mr-3" />
          <span className="text-gray-500 font-medium">Fetching live complaints...</span>
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden text-[13px]">
        {/* Card Header & Filters */}
        <div className="p-4 flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-gray-100">
          <h2 className="text-[16px] font-bold text-gray-900">All Complaints</h2>
          <div className="flex flex-wrap items-center gap-3">
            <select value={filterHostel} onChange={(e) => setFilterHostel(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 text-[13px] outline-none focus:border-gray-400 cursor-pointer">
              <option value="All Hostels">All Hostels</option>
              <option value="Block A">Block A</option>
              <option value="Block B">Block B</option>
              <option value="Block C">Block C</option>
            </select>
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 text-[13px] outline-none focus:border-gray-400 cursor-pointer">
              <option value="All Categories">All Categories</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Technical">Technical</option>
              <option value="Utilities">Utilities</option>
              <option value="Cleanliness">Cleanliness</option>
            </select>
            <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 text-[13px] outline-none focus:border-gray-400 cursor-pointer">
              <option value="All Priorities">All Priorities</option>
              <option value="Emergency">Emergency</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 text-[13px] outline-none focus:border-gray-400 cursor-pointer">
              <option value="All Status">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {/* Table Area */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100">
                <th className="py-4 px-6 font-bold w-[80px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('id')}>ID {sortConfig?.key === 'id' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[160px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('student')}>STUDENT {sortConfig?.key === 'student' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[120px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('hostel')}>HOSTEL {sortConfig?.key === 'hostel' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[100px]">ROOM</th>
                <th className="py-4 px-6 font-bold w-[140px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('category')}>CATEGORY {sortConfig?.key === 'category' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[120px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('priority')}>PRIORITY {sortConfig?.key === 'priority' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[120px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('status')}>STATUS {sortConfig?.key === 'status' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold w-[130px] cursor-pointer hover:bg-gray-200" onClick={() => handleSort('assignedWarden')}>ASSIGNED TO {sortConfig?.key === 'assignedWarden' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                <th className="py-4 px-6 font-bold cursor-pointer hover:bg-gray-200" onClick={() => handleSort('date')}>DATE {sortConfig?.key === 'date' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.map((item, index) => {
                // Priority Styling
                let prioStyle = "bg-gray-100 text-gray-700";
                if (item.priority === 'Emergency') prioStyle = "bg-red-100 text-red-700";
                if (item.priority === 'High') prioStyle = "bg-orange-100 text-orange-700";
                if (item.priority === 'Medium') prioStyle = "bg-yellow-100 text-yellow-700";
                if (item.priority === 'Low') prioStyle = "bg-green-100 text-green-700";

                // Status Styling
                let statusStyle = "bg-gray-100 text-gray-700";
                if (item.status === 'Resolved') statusStyle = "bg-green-100 text-green-700";
                if (item.status === 'In Progress') statusStyle = "bg-yellow-100 text-yellow-700";
                if (item.status === 'Pending') statusStyle = "bg-blue-100 text-blue-700";

                return (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6 font-bold text-gray-900">{item.complaint_id}</td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-gray-800">{item.student}</div>
                      <div className="text-[11px] text-gray-400 italic">Roll ID: {item.id.slice(-6).toUpperCase()}</div>
                    </td>
                    <td className="py-4 px-6 text-gray-500">Block {item.hostel}</td>
                    <td className="py-4 px-6 text-gray-500">{item.room}</td>
                    <td className="py-4 px-6 text-gray-600">{item.category}</td>
                    <td className="py-4 px-6">
                      <span className={`text-[11px] font-semibold px-3 py-1 rounded-full ${prioStyle}`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`text-[11px] font-semibold px-3 py-1 rounded-full ${statusStyle}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-gray-700 font-bold border-b-2 border-indigo-100 pb-0.5">{item.assignedWarden}</span>
                    </td>
                    <td className="py-4 px-6 text-gray-500">{item.date}</td>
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

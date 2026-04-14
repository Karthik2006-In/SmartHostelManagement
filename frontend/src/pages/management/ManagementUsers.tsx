import { useState, useEffect, useCallback } from 'react';
import { UserPlus, RefreshCw, Loader, Search, MoreVertical, KeyRound, Trash2, ToggleLeft, ToggleRight, X, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import { usersAPI } from '../../services/api';

// ─── Types ───────────────────────────────────────────────────────────────────

type UserRole = 'STUDENT' | 'WARDEN' | 'MANAGEMENT';

interface UserRecord {
  _id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  profile?: any;
}

// ─── Default form state ───────────────────────────────────────────────────────

const defaultForm = {
  // Common
  role: 'STUDENT' as UserRole,
  name: '',
  email: '',
  password: '',
  phoneNumber: '',
  // Student
  rollNumber: '',
  roomNumber: '',
  blockWing: '',
  yearOfStudy: '1',
  parentContact: '',
  // Warden
  hostelBlock: '',
  contactNumber: '',
  // Management
  department: '',
  accessLevel: 'STAFF',
};

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ManagementUsers() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [actionMenu, setActionMenu] = useState<string | null>(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [formData, setFormData] = useState(defaultForm);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Reset password modal
  const [resetModal, setResetModal] = useState<{ id: string; name: string } | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPw, setShowNewPw] = useState(false);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await usersAPI.getAll();
      if (res.success) setUsers(res.data || []);
      else setError(res.message || 'Failed to load users');
    } catch {
      setError('Cannot connect to server');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // Close action menu on outside click
  useEffect(() => {
    const handler = () => setActionMenu(null);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    setFormSuccess('');
    try {
      const role = formData.role.toLowerCase();
      let payload: any = {
        name: formData.name,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
      };

      // Only include password for new users or if explicitly changed (though update API doesn't handle it yet)
      if (!selectedUserId) {
        payload.password = formData.password;
      }

      if (formData.role === 'STUDENT') {
        payload = { ...payload, rollNumber: formData.rollNumber, roomNumber: formData.roomNumber, blockWing: formData.blockWing, yearOfStudy: Number(formData.yearOfStudy), parentContact: formData.parentContact };
      } else if (formData.role === 'WARDEN') {
        payload = { ...payload, hostelBlock: formData.hostelBlock, contactNumber: formData.contactNumber || formData.phoneNumber };
      } else if (formData.role === 'MANAGEMENT') {
        payload = { ...payload, department: formData.department, accessLevel: formData.accessLevel };
      }

      const res = selectedUserId 
        ? await usersAPI.update(selectedUserId, payload)
        : await usersAPI.create(role, payload);

      if (res.success) {
        setFormSuccess(selectedUserId ? '✅ User updated successfully!' : `✅ ${formData.role} "${formData.name}" created! They can now login with:\n📧 ${formData.email}\n🔑 ${formData.password}`);
        fetchUsers();
        setTimeout(() => {
          setShowModal(false);
          setFormData(defaultForm);
          setSelectedUserId(null);
          setFormSuccess('');
        }, 2000);
      } else {
        setFormError(res.message || 'Failed to save user');
      }
    } catch {
      setFormError('Cannot connect to server');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (u: UserRecord) => {
    setSelectedUserId(u._id);
    setFormData({
      role: u.role,
      name: u.name,
      email: u.email,
      password: '', // Password not editable here
      phoneNumber: u.phoneNumber || '',
      rollNumber: u.profile?.rollNumber || '',
      roomNumber: u.profile?.roomNumber || '',
      blockWing: u.profile?.blockWing || '',
      yearOfStudy: u.profile?.yearOfStudy?.toString() || '1',
      parentContact: u.profile?.parentContact || '',
      hostelBlock: u.profile?.hostelBlock || '',
      contactNumber: u.profile?.contactNumber || '',
      department: u.profile?.department || '',
      accessLevel: u.profile?.accessLevel || 'STAFF',
    });
    setFormError('');
    setFormSuccess('');
    setShowModal(true);
    setActionMenu(null);
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await usersAPI.toggleStatus(id);
      if (res.success) setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !u.isActive } : u));
      else alert(res.message);
    } catch { alert('Error'); }
    setActionMenu(null);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      const res = await usersAPI.delete(id);
      if (res.success) setUsers(prev => prev.filter(u => u._id !== id));
      else alert(res.message);
    } catch { alert('Error'); }
    setActionMenu(null);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModal) return;
    try {
      const res = await usersAPI.resetPassword(resetModal.id, newPassword);
      if (res.success) { alert(`Password reset for ${resetModal.name}`); setResetModal(null); setNewPassword(''); }
      else alert(res.message);
    } catch { alert('Error'); }
  };

  const filtered = users.filter(u => {
    const matchRole = filterRole === 'All' || u.role === filterRole;
    const q = searchTerm.toLowerCase();
    const matchSearch = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.profile?.rollNumber?.toLowerCase().includes(q);
    return matchRole && matchSearch;
  });

  const roleColor = (r: string) => ({ STUDENT: 'bg-blue-50 text-blue-700', WARDEN: 'bg-purple-50 text-purple-700', MANAGEMENT: 'bg-indigo-50 text-indigo-700' }[r] || 'bg-gray-100 text-gray-700');

  return (
    <div className="p-6 max-w-[1400px] mx-auto w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">Add, manage, and control all system accounts</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchUsers} className="flex items-center gap-2 px-4 py-2 border border-gray-200 bg-white rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm">
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />Refresh
          </button>
          <button onClick={() => { setShowModal(true); setSelectedUserId(null); setFormData(defaultForm); setFormError(''); setFormSuccess(''); }}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium shadow-sm">
            <UserPlus className="w-4 h-4" />Add User
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search by name, email or roll no..."
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full focus:ring-2 focus:ring-gray-900 outline-none" />
        </div>
        <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 bg-white text-sm outline-none focus:border-gray-400 cursor-pointer">
          <option value="All">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="WARDEN">Wardens</option>
          <option value="MANAGEMENT">Management</option>
        </select>
        <span className="text-sm text-gray-500">{filtered.length} user{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex flex-col items-center text-gray-400">
            <Loader className="w-8 h-8 animate-spin mb-3" />
            <p>Loading users...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-8 h-8 mx-auto text-red-400 mb-2" />
            <p className="text-red-500 font-medium">{error}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100">
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">Email</th>
                  <th className="py-4 px-6">Role</th>
                  <th className="py-4 px-6">Details</th>
                  <th className="py-4 px-6">Phone</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Joined</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="py-12 text-center text-gray-400">No users found.</td></tr>
                ) : filtered.map(u => (
                  <tr key={u._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-gray-900">{u.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-500 text-sm">{u.email}</td>
                    <td className="py-4 px-6">
                      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-md ${roleColor(u.role)}`}>{u.role}</span>
                    </td>
                    <td className="py-4 px-6 text-gray-500 text-sm">
                      {u.role === 'STUDENT' && u.profile && (
                        <span>{u.profile.rollNumber} • Room {u.profile.roomNumber}</span>
                      )}
                      {u.role === 'WARDEN' && u.profile && (
                        <span>{u.profile.hostelBlock}</span>
                      )}
                      {u.role === 'MANAGEMENT' && u.profile && (
                        <span>{u.profile.department} • {u.profile.accessLevel}</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-gray-500 text-sm">{u.phoneNumber || '—'}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${u.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                        <span className={`text-xs font-semibold ${u.isActive ? 'text-green-700' : 'text-gray-500'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-400 text-xs">
                      {new Date(u.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="relative" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setActionMenu(actionMenu === u._id ? null : u._id)}
                          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-700">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {actionMenu === u._id && (
                          <div className="absolute right-0 mt-1 w-44 bg-white border border-gray-100 shadow-xl rounded-xl z-50 flex flex-col p-1.5 text-sm">
                            <button onClick={() => openEditModal(u)}
                              className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg font-medium">
                              <Eye className="w-4 h-4" />
                              Edit Details
                            </button>
                            <button onClick={() => handleToggle(u._id)}
                              className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg font-medium">
                              {u.isActive ? <ToggleLeft className="w-4 h-4" /> : <ToggleRight className="w-4 h-4" />}
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button onClick={() => { setResetModal({ id: u._id, name: u.name }); setActionMenu(null); }}
                              className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg font-medium">
                              <KeyRound className="w-4 h-4" />
                              Reset Password
                            </button>
                            <div className="h-px bg-gray-100 my-1" />
                            <button onClick={() => handleDelete(u._id, u.name)}
                              className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg font-bold">
                              <Trash2 className="w-4 h-4" />
                              Delete User
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Add User Modal ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 sticky top-0">
              <div>
                <h2 className="font-bold text-gray-900 text-lg">{selectedUserId ? 'Edit User Details' : 'Add New User'}</h2>
                <p className="text-xs text-gray-500 mt-0.5">{selectedUserId ? 'Update account and profile information' : 'Creates a login account in the system'}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-5">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex gap-2 text-red-700 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{formError}
                </div>
              )}
              {formSuccess && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm">
                  <CheckCircle className="w-5 h-5 mb-2 text-green-600" />
                  <pre className="whitespace-pre-wrap font-medium">{formSuccess}</pre>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className={selectedUserId ? 'opacity-60 pointer-events-none' : ''}>
                  <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Role *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['STUDENT', 'WARDEN', 'MANAGEMENT'] as UserRole[]).map(r => (
                      <button key={r} type="button"
                        onClick={() => setFormData(prev => ({ ...prev, role: r }))}
                        className={`py-2.5 px-3 rounded-lg text-sm font-semibold border-2 transition-all ${formData.role === r ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}>
                        {r.charAt(0) + r.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Common fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Full Name *</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Ravi Kumar" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Phone Number</label>
                  <input type="text" value={formData.phoneNumber} onChange={e => setFormData(p => ({ ...p, phoneNumber: e.target.value }))}
                    placeholder="+91 9876543210" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Email Address *</label>
                <input required type="email" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                  placeholder="user@college.edu" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
              </div>

              {!selectedUserId && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Password *</label>
                  <div className="relative">
                    <input required type={showPassword ? 'text' : 'password'} value={formData.password}
                      onChange={e => setFormData(p => ({ ...p, password: e.target.value }))}
                      placeholder="Min 6 characters" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    <button type="button" onClick={() => setShowPassword(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Make a note of this password — the user will use it to login.</p>
                </div>
              )}

              {/* Student-specific fields */}
              {formData.role === 'STUDENT' && (
                <div className="border border-blue-100 bg-blue-50/50 rounded-xl p-4 space-y-4">
                  <p className="text-xs font-bold text-blue-700 uppercase tracking-wide">Student Details</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Roll Number *</label>
                      <input required type="text" value={formData.rollNumber} onChange={e => setFormData(p => ({ ...p, rollNumber: e.target.value }))}
                        placeholder="e.g. CS2021001" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Room Number *</label>
                      <input required type="text" value={formData.roomNumber} onChange={e => setFormData(p => ({ ...p, roomNumber: e.target.value }))}
                        placeholder="e.g. A101" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Block / Wing</label>
                      <input type="text" value={formData.blockWing} onChange={e => setFormData(p => ({ ...p, blockWing: e.target.value }))}
                        placeholder="e.g. Block A" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Year of Study</label>
                      <select value={formData.yearOfStudy} onChange={e => setFormData(p => ({ ...p, yearOfStudy: e.target.value }))}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900">
                        {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Parent Contact</label>
                      <input type="text" value={formData.parentContact} onChange={e => setFormData(p => ({ ...p, parentContact: e.target.value }))}
                        placeholder="+91 9876543210" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                  </div>
                </div>
              )}

              {/* Warden-specific fields */}
              {formData.role === 'WARDEN' && (
                <div className="border border-purple-100 bg-purple-50/50 rounded-xl p-4 space-y-4">
                  <p className="text-xs font-bold text-purple-700 uppercase tracking-wide">Warden Details</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Hostel Block</label>
                      <input type="text" value={formData.hostelBlock} onChange={e => setFormData(p => ({ ...p, hostelBlock: e.target.value }))}
                        placeholder="e.g. Block A" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Office Contact</label>
                      <input type="text" value={formData.contactNumber} onChange={e => setFormData(p => ({ ...p, contactNumber: e.target.value }))}
                        placeholder="+91 9876543210" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                  </div>
                </div>
              )}

              {/* Management-specific fields */}
              {formData.role === 'MANAGEMENT' && (
                <div className="border border-indigo-100 bg-indigo-50/50 rounded-xl p-4 space-y-4">
                  <p className="text-xs font-bold text-indigo-700 uppercase tracking-wide">Management Details</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Department</label>
                      <input type="text" value={formData.department} onChange={e => setFormData(p => ({ ...p, department: e.target.value }))}
                        placeholder="e.g. Hostel Administration" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Access Level</label>
                      <select value={formData.accessLevel} onChange={e => setFormData(p => ({ ...p, accessLevel: e.target.value }))}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900">
                        <option value="STAFF">Staff</option>
                        <option value="SUPERVISOR">Supervisor</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-bold text-sm hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting}
                  className="flex-1 px-4 py-2.5 bg-gray-900 text-white rounded-lg font-bold text-sm hover:bg-gray-800 transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-60">
                  {isSubmitting && <Loader className="w-4 h-4 animate-spin" />}
                  {isSubmitting ? (selectedUserId ? 'Updating...' : 'Creating...') : (selectedUserId ? 'Update User' : 'Create User')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Reset Password Modal ── */}
      {resetModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="font-bold text-gray-900">Reset Password</h2>
                <p className="text-xs text-gray-500 mt-0.5">For: {resetModal.name}</p>
              </div>
              <button onClick={() => setResetModal(null)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleResetPassword} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">New Password *</label>
                <div className="relative">
                  <input required type={showNewPw ? 'text' : 'password'} value={newPassword}
                    onChange={e => setNewPassword(e.target.value)} minLength={6}
                    placeholder="Min 6 characters" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900" />
                  <button type="button" onClick={() => setShowNewPw(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setResetModal(null)}
                  className="flex-1 border border-gray-300 text-gray-700 rounded-lg py-2.5 text-sm font-bold hover:bg-gray-50">Cancel</button>
                <button type="submit"
                  className="flex-1 bg-gray-900 text-white rounded-lg py-2.5 text-sm font-bold hover:bg-gray-800">Reset</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

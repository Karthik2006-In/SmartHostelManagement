import { useState, useEffect } from 'react';
import { Save, Phone, Loader, CheckCircle, AlertCircle, Plus, Trash2, Edit2, Check, X } from 'lucide-react';
import { settingsAPI } from '../../services/api';

interface EmergencyNumber {
  label: string;
  number: string;
}

const defaultNumbers: EmergencyNumber[] = [
  { label: 'Ambulance', number: '108' },
  { label: 'Police', number: '100' },
  { label: 'Fire', number: '101' },
  { label: 'Hostel Office', number: '' },
];

const ManagementSettings = () => {
  const [numbers, setNumbers] = useState<EmergencyNumber[]>(defaultNumbers);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState<EmergencyNumber>({ label: '', number: '' });
  const [addingNew, setAddingNew] = useState(false);
  const [newEntry, setNewEntry] = useState<EmergencyNumber>({ label: '', number: '' });

  // Load from backend
  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await settingsAPI.get('emergency-numbers');
        if (res.success && res.value) {
          const parsed = JSON.parse(res.value);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setNumbers(parsed);
          }
        }
      } catch {
        // use defaults
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const saveAll = async () => {
    setIsSaving(true);
    setSuccess('');
    setError('');
    try {
      // Save full list
      const res = await settingsAPI.update('emergency-numbers', JSON.stringify(numbers));
      // Also save the primary ambulance number separately for student dashboard
      const ambulance = numbers.find(n => n.label.toLowerCase().includes('ambulance'));
      if (ambulance?.number) {
        await settingsAPI.update('emergency-ambulance', `${ambulance.label}: ${ambulance.number}`);
      }
      if (res.success) {
        setSuccess('Emergency contacts saved successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(res.message || 'Failed to save');
      }
    } catch {
      setError('Cannot connect to server');
    } finally {
      setIsSaving(false);
    }
  };

  const startEdit = (index: number) => {
    setEditingIndex(index);
    setEditValue({ ...numbers[index] });
  };

  const confirmEdit = (index: number) => {
    const updated = [...numbers];
    updated[index] = { ...editValue };
    setNumbers(updated);
    setEditingIndex(null);
  };

  const cancelEdit = () => setEditingIndex(null);

  const deleteEntry = (index: number) => {
    setNumbers(prev => prev.filter((_, i) => i !== index));
  };

  const addNew = () => {
    if (!newEntry.label.trim() || !newEntry.number.trim()) return;
    setNumbers(prev => [...prev, { ...newEntry }]);
    setNewEntry({ label: '', number: '' });
    setAddingNew(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage hostel emergency contact numbers</p>
        </div>
        <button onClick={saveAll} disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-semibold shadow-sm disabled:opacity-60">
          {isSaving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {/* Alerts */}
      {success && (
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium text-sm">{success}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium text-sm">{error}</span>
        </div>
      )}

      {/* Emergency Numbers Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center">
              <Phone className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Emergency Contact Numbers</h2>
              <p className="text-xs text-gray-400 mt-0.5">These appear in the Student Portal SOS button</p>
            </div>
          </div>
          {isLoading && <Loader className="w-4 h-4 animate-spin text-gray-400" />}
        </div>

        <div className="p-4 space-y-2">
          {numbers.map((item, index) => (
            <div key={index} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-200 bg-gray-50/50 transition-all">
              {editingIndex === index ? (
                // Edit mode
                <>
                  <input
                    type="text"
                    value={editValue.label}
                    onChange={e => setEditValue(p => ({ ...p, label: e.target.value }))}
                    placeholder="Label (e.g. Ambulance)"
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
                  />
                  <input
                    type="tel"
                    value={editValue.number}
                    onChange={e => setEditValue(p => ({ ...p, number: e.target.value }))}
                    placeholder="Number (e.g. 108)"
                    className="w-44 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 outline-none font-mono"
                  />
                  <button onClick={() => confirmEdit(index)}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={cancelEdit}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                // View mode
                <>
                  <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4 text-red-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                    <p className="text-xs text-gray-400">{item.number || <span className="italic">No number set</span>}</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-lg">
                    {item.number || '—'}
                  </span>
                  <button onClick={() => startEdit(index)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteEntry(index)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          ))}

          {/* Add new entry */}
          {addingNew ? (
            <div className="flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/30">
              <input
                type="text"
                value={newEntry.label}
                onChange={e => setNewEntry(p => ({ ...p, label: e.target.value }))}
                placeholder="Label (e.g. Hospital)"
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
              />
              <input
                type="tel"
                value={newEntry.number}
                onChange={e => setNewEntry(p => ({ ...p, number: e.target.value }))}
                placeholder="Number"
                className="w-44 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 outline-none font-mono"
              />
              <button onClick={addNew}
                className="px-3 py-2 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-colors">
                Add
              </button>
              <button onClick={() => { setAddingNew(false); setNewEntry({ label: '', number: '' }); }}
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={() => setAddingNew(true)}
              className="flex items-center gap-2 px-4 py-3 w-full rounded-xl border-2 border-dashed border-gray-200 text-gray-500 hover:text-gray-800 hover:border-gray-400 transition-all text-sm font-medium">
              <Plus className="w-4 h-4" />
              Add Emergency Contact
            </button>
          )}
        </div>

        <div className="px-6 py-4 bg-amber-50 border-t border-amber-100">
          <p className="text-xs text-amber-700 font-medium">
            💡 The <strong>Ambulance</strong> number is shown in the Student Portal SOS button. Changes take effect after saving.
          </p>
        </div>
      </div>

      {/* Save button at bottom too */}
      <div className="flex justify-end">
        <button onClick={saveAll} disabled={isSaving}
          className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-semibold shadow-sm disabled:opacity-60">
          {isSaving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>
    </div>
  );
};

export default ManagementSettings;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { complaintsAPI } from '../../services/api';

const RaiseComplaint = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: '',
    roomNumber: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const res = await complaintsAPI.create({
        title: formData.title,
        description: formData.description,
        category: formData.category.toUpperCase(),
        priority: formData.priority.toUpperCase(),
        roomNumber: formData.roomNumber,
      });
      if (res.success) {
        setSuccess('Complaint submitted successfully! Redirecting...');
        setTimeout(() => navigate('/student/my-complaints'), 1500);
      } else {
        setError(res.message || 'Failed to submit complaint');
      }
    } catch {
      setError('Cannot connect to server. Please ensure backend is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Raise Complaint</h1>
        <p className="text-slate-600 mt-1">Submit a new issue to hostel management</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}
          {success && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm font-medium">{success}</span>
            </div>
          )}
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Title <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              placeholder="Brief title for your complaint" 
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              maxLength={100}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description <span className="text-red-500">*</span></label>
            <textarea 
              placeholder="Describe your issue in detail..." 
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={5}
              maxLength={2000}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all resize-y"
              required
            ></textarea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Category <span className="text-red-500">*</span></label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-white" required
              >
                <option value="" disabled>--Select Category--</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Technical">Technical</option>
                <option value="Utilities">Utilities</option>
                <option value="Cleanliness">Cleanliness</option>
                <option value="Food">Food</option>
                <option value="Security">Security</option>
                <option value="Others">Others</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Priority <span className="text-red-500">*</span></label>
              <select 
                value={formData.priority}
                onChange={(e) => setFormData({...formData, priority: e.target.value})}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all bg-white" required
              >
                <option value="" disabled>--Select Priority--</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Room Number <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              placeholder="Your room number (e.g., A-102)" 
              value={formData.roomNumber}
              onChange={(e) => setFormData({...formData, roomNumber: e.target.value})}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Upload Image <span className="text-slate-400 font-normal">(Optional)</span></label>
            
            {!image ? (
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 hover:border-blue-400 transition-colors cursor-pointer group relative">
                <input 
                  type="file" 
                  accept=".png, .jpg, .jpeg"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setImage(e.target.files[0]);
                    }
                  }}
                />
                <div className="w-12 h-12 bg-slate-100 group-hover:bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors">
                  <Upload className="w-6 h-6 text-slate-500 group-hover:text-blue-600 transition-colors" />
                </div>
                <p className="text-slate-700 font-medium mb-1">Click to upload or drag and drop</p>
                <p className="text-slate-500 text-sm">PNG, JPG up to 10MB</p>
              </div>
            ) : (
              <div className="relative inline-block border border-slate-200 rounded-xl p-2 bg-slate-50">
                <img 
                  src={URL.createObjectURL(image)} 
                  alt="Preview" 
                  className="max-h-48 rounded-lg object-contain"
                />
                <button 
                  type="button"
                  onClick={() => setImage(null)}
                  className="absolute -top-3 -right-3 w-8 h-8 bg-white border border-slate-200 shadow-sm rounded-full flex items-center justify-center text-slate-500 hover:text-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <p className="text-xs text-slate-500 text-center mt-2 truncate w-full px-2">{image.name}</p>
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row gap-4 justify-end">
            <button 
              type="button" 
              onClick={() => navigate('/student/dashboard')}
              className="px-6 py-3 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors order-2 sm:order-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-sm transition-all shadow-blue-600/20 order-1 sm:order-2 flex items-center gap-2
                ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700 hover:-translate-y-0.5 hover:shadow-md'}`}
            >
              {isSubmitting && <Loader className="w-4 h-4 animate-spin" />}
              {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RaiseComplaint;

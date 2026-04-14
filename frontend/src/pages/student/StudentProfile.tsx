import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Calendar, CreditCard, Download, Loader } from 'lucide-react';
import { authAPI } from '../../services/api';

const StudentProfile = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await authAPI.getMe();
        if (res.success) {
          setProfileData(res);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  const { user, profile } = profileData || {};

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in font-outfit">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Student Profile</h1>
          <p className="text-slate-500 mt-1 text-sm italic">These details are managed by the hostel administration</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 h-32 relative"></div>
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <div className="w-24 h-24 rounded-full border-4 border-white bg-slate-200 flex items-center justify-center overflow-hidden shadow-md">
              <User className="w-12 h-12 text-slate-400" />
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">{user?.name}</h2>
            <p className="text-slate-500 font-medium font-outfit">
              Year {profile?.yearOfStudy || '—'} • {profile?.blockWing || 'Hostel'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Contact Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Contact Information</h3>
              <InfoRow icon={Mail} label="Email Address" value={user?.email} />
              <InfoRow icon={Phone} label="Phone Number" value={user?.phoneNumber || '—'} />
              <InfoRow icon={Phone} label="Parent Contact" value={profile?.parentContact || '—'} />
            </div>

            {/* Hostel Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Hostel Details</h3>
              <InfoRow icon={CreditCard} label="Roll Number" value={profile?.rollNumber || '—'} />
              <InfoRow icon={MapPin} label="Room Number" value={profile?.roomNumber || '—'} />
              <InfoRow icon={Calendar} label="Admission Date" value={profile?.admissionDate ? new Date(profile.admissionDate).toLocaleDateString('en-IN') : '—'} />
            </div>
          </div>
        </div>
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end">
          <button className="flex items-center text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors">
            <Download className="w-4 h-4 mr-2" />
            Download ID Card
          </button>
        </div>
      </div>
    </div>
  );
};

const InfoRow = ({ icon: Icon, label, value }: any) => (
  <div className="flex items-start">
    <div className="mt-0.5">
      <Icon className="w-5 h-5 text-slate-400" />
    </div>
    <div className="ml-3">
      <p className="text-sm text-slate-500 font-medium font-outfit">{label}</p>
      <p className="text-slate-900 font-semibold">{value}</p>
    </div>
  </div>
);

export default StudentProfile;

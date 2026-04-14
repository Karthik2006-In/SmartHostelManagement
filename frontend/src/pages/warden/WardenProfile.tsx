import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Download, Loader, ShieldCheck } from 'lucide-react';
import { authAPI } from '../../services/api';

const WardenProfile = () => {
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
          <h1 className="text-3xl font-bold text-slate-900">Warden Profile</h1>
          <p className="text-slate-500 mt-1 text-sm italic border-l-2 border-purple-500 pl-3">Administrative Role • Verified Profile</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-800 h-32 relative">
          <div className="absolute top-4 right-6 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-2 border border-white/30 text-white text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Warden Access
          </div>
        </div>
        
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <div className="w-24 h-24 rounded-full border-4 border-white bg-slate-200 flex items-center justify-center overflow-hidden shadow-md">
              <User className="w-12 h-12 text-slate-400" />
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">{user?.name}</h2>
            <p className="text-slate-500 font-medium">
              Head of {profile?.hostelBlock || 'Hostel Block'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Contact Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Official Contact</h3>
              <InfoRow icon={Mail} label="Email Address" value={user?.email} />
              <InfoRow icon={Phone} label="Office Extension" value={profile?.contactNumber || user?.phoneNumber || '—'} />
              <InfoRow icon={Phone} label="Personal Phone" value={user?.phoneNumber || '—'} />
            </div>

            {/* Responsibility Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Assigned Area</h3>
              <InfoRow icon={MapPin} label="Hostel Block" value={profile?.hostelBlock || '—'} />
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 mt-6">
                <p className="text-xs font-bold text-purple-700 uppercase mb-2">Notice</p>
                <p className="text-xs text-purple-600 leading-relaxed font-medium"> You are responsible for approving outpasses and managing complaints for the assigned block. Contact management if you need to change your block assignment.</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end">
          <button className="flex items-center text-sm font-semibold text-purple-600 hover:text-purple-800 transition-colors">
            <Download className="w-4 h-4 mr-2" />
            Download Appointment Letter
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
      <p className="text-sm text-slate-500 font-medium">{label}</p>
      <p className="text-slate-900 font-semibold">{value}</p>
    </div>
  </div>
);

export default WardenProfile;

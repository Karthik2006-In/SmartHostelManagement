import { createContext, useState, useEffect, useContext, type ReactNode } from 'react';
import { complaintsAPI, outpassAPI, settingsAPI } from '../services/api';

export type Complaint = {
  id: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  date: string;
  description?: string;
  roomNumber?: string;
  assignedWarden?: string;
};

export type Outpass = {
  id: string;
  purpose: string;
  date: string;
  outTime: string;
  inTime: string;
  status: string;
  destination?: string;
  uniqueCode?: string;
};

interface StudentContextType {
  complaints: Complaint[];
  addComplaint: (c: Omit<Complaint, 'id' | 'status' | 'date' | 'assignedWarden'>) => Promise<void>;
  updateComplaintStatus: (id: string, status: string) => void;
  outpasses: Outpass[];
  addOutpass: (o: Omit<Outpass, 'id' | 'status' | 'uniqueCode'>) => Promise<void>;
  updateOutpassStatus: (id: string, status: string) => void;
  emergencyContact: string;
  updateEmergencyContactLocally: (val: string) => void;
  isLoading: boolean;
  refreshData: () => void;
}

const StudentPortalContext = createContext<StudentContextType | undefined>(undefined);

const mapComplaint = (c: any): Complaint => ({
  id: c._id || c.id,
  title: c.title,
  category: c.category,
  priority: c.priority,
  status: c.status,
  date: c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-GB').replace(/\//g, '-') : '',
  description: c.description,
  roomNumber: c.roomNumber,
  assignedWarden: c.assignedToId?.userId?.name || c.assignedWarden || 'Pending Assignment',
});

const mapOutpass = (o: any): Outpass => ({
  id: o._id || o.id,
  purpose: o.purpose,
  date: o.outDate ? new Date(o.outDate).toLocaleDateString('en-GB').replace(/\//g, '-') : o.date,
  outTime: o.outTime,
  inTime: o.inTime,
  status: o.status,
  destination: o.destination,
  uniqueCode: o.uniqueCode,
});

export const StudentPortalProvider = ({ children }: { children: ReactNode }) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [outpasses, setOutpasses] = useState<Outpass[]>([]);
  const [emergencyContact, setEmergencyContact] = useState<string>('+91 108');
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) return;

    const user = JSON.parse(userStr);
    if (user.role !== 'STUDENT') return;

    setIsLoading(true);
    try {
      const [cRes, oRes] = await Promise.all([
        complaintsAPI.getMy(),
        outpassAPI.getMy(),
      ]);
      if (cRes.success) setComplaints((cRes.data || []).map(mapComplaint));
      if (oRes.success) setOutpasses((oRes.data || []).map(mapOutpass));
    } catch (err) {
      console.warn('Could not fetch data from backend:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await settingsAPI.get('emergency-ambulance');
      if (res.success && res.value) setEmergencyContact(res.value);
    } catch {
      // use default
    }
  };

  useEffect(() => {
    fetchData();
    fetchSettings();
    const interval = setInterval(fetchSettings, 15000);
    return () => clearInterval(interval);
  }, []);

  const addComplaint = async (c: Omit<Complaint, 'id' | 'status' | 'date' | 'assignedWarden'>) => {
    const res = await complaintsAPI.create({
      title: c.title,
      description: c.description,
      category: c.category.toUpperCase(),
      priority: c.priority.toUpperCase(),
      roomNumber: c.roomNumber,
    });
    if (res.success) {
      setComplaints(prev => [mapComplaint(res.data), ...prev]);
    } else {
      throw new Error(res.message || 'Failed to submit complaint');
    }
  };

  const addOutpass = async (o: Omit<Outpass, 'id' | 'status' | 'uniqueCode'>) => {
    const res = await outpassAPI.apply({
      purpose: o.purpose,
      outDate: o.date,
      outTime: o.outTime,
      inTime: o.inTime,
      destination: o.destination,
      emergencyContact: '+91 9999999999',
    });
    if (res.success) {
      setOutpasses(prev => [mapOutpass(res.data), ...prev]);
    } else {
      throw new Error(res.message || 'Failed to submit outpass');
    }
  };

  const updateComplaintStatus = (id: string, status: string) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const updateOutpassStatus = (id: string, status: string) => {
    setOutpasses(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  };

  const updateEmergencyContactLocally = (val: string) => {
    setEmergencyContact(val);
  };

  return (
    <StudentPortalContext.Provider value={{
      complaints, addComplaint, updateComplaintStatus,
      outpasses, addOutpass, updateOutpassStatus,
      emergencyContact, updateEmergencyContactLocally,
      isLoading, refreshData: fetchData,
    }}>
      {children}
    </StudentPortalContext.Provider>
  );
};

export const useStudentPortal = () => {
  const context = useContext(StudentPortalContext);
  if (!context) throw new Error('useStudentPortal must be used within provider');
  return context;
};

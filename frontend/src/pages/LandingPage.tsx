
import { Link } from 'react-router-dom';
import { Building2, ClipboardList, DoorOpen, ShieldCheck, UserCheck } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="text-primary w-8 h-8" />
            <span className="font-bold text-xl tracking-tight text-slate-900">SmartHostel</span>
          </div>
          <nav className="hidden md:flex gap-6 font-medium text-slate-600">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#login" className="hover:text-primary transition-colors">Portals</a>
            <Link to="/security-login" className="text-primary font-semibold hover:text-primary/80 transition-colors">
              Gate Verification
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 to-white py-20 px-4 pt-28">
        <div className="max-w-5xl mx-auto text-center space-y-8 animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 leading-tight">
            Next-Generation <span className="text-primary">Hostel Management</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Streamline your hostel operations with our comprehensive digital platform. Efficiently manage complaints, automate outpass requests, and secure your premises seamlessly.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-6">
            <a href="#login" className="px-8 py-4 bg-primary text-white font-semibold rounded-lg shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all transform hover:-translate-y-1">
              Access Portals
            </a>
            <Link to="/security-login" className="px-8 py-4 bg-white text-slate-700 font-semibold rounded-lg border border-slate-200 shadow-sm hover:bg-slate-50 transition-all">
              Security Login
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Core Features</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Everything you need to manage a modern hostel environment digitally and efficiently.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:shadow-xl hover:border-blue-100 transition-all group">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 shadow-sm ${feature.bgColor}`}>
                  <feature.icon className={`w-7 h-7 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-900">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Login Options Section */}
      <section id="login" className="py-24 px-4 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Choose Your Portal</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Access your custom dashboard based on your role in the institution.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {portals.map((portal, idx) => (
              <Link to={portal.path} key={idx} className="block group">
                <div className="p-8 rounded-2xl bg-slate-800 border border-slate-700 hover:bg-slate-800/80 hover:border-primary/50 transition-all text-center h-full flex flex-col justify-center items-center">
                  <div className="w-20 h-20 rounded-full bg-slate-700 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <portal.icon className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{portal.title}</h3>
                  <p className="text-slate-400">{portal.desc}</p>
                  <span className="mt-6 font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">Login Now &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 opacity-80">
            <Building2 className="text-slate-600 w-6 h-6" />
            <span className="font-bold text-slate-900 tracking-tight">SmartHostel</span>
          </div>
          <div className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} Smart Hostel Management System. All rights reserved.
          </div>
          <div className="flex gap-4 text-sm font-medium text-slate-500">
            <a href="#" className="hover:text-primary">Contact Support</a>
            <a href="#" className="hover:text-primary">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

const features = [
  {
    title: "Complaint Management",
    description: "Submit, track, and resolve maintenance or facility issues smoothly.",
    icon: ClipboardList,
    color: "text-blue-600",
    bgColor: "bg-blue-100"
  },
  {
    title: "Outpass Management",
    description: "Digital workflows for requesting and managing leave permissions.",
    icon: DoorOpen,
    color: "text-green-600",
    bgColor: "bg-green-100"
  },
  {
    title: "Student Tracking",
    description: "Real-time visibility into outpass activities and student whereabouts.",
    icon: UserCheck,
    color: "text-purple-600",
    bgColor: "bg-purple-100"
  },
  {
    title: "Security Verification",
    description: "Quick, reliable QR-based gate verification for outpass validation.",
    icon: ShieldCheck,
    color: "text-orange-600",
    bgColor: "bg-orange-100"
  }
];

const portals = [
  {
    title: "Student",
    desc: "Raise complaints, apply for outpasses",
    icon: UserCheck,
    path: "/auth/student"
  },
  {
    title: "Warden",
    desc: "Manage approvals and complaints",
    icon: ShieldCheck,
    path: "/auth/warden"
  },
  {
    title: "Management",
    desc: "Oversee operations and analytics",
    icon: Building2,
    path: "/auth/management"
  }
];

export default LandingPage;

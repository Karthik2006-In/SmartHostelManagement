export const mockDashboardData = {
  admin: {
    name: "Admin Name",
    email: "admin@hostel.ac.in",
    department: "Hostel Administration",
    access_level: "Full"
  },
  stats: {
    total_complaints: 259,
    pending_complaints: 18,
    in_progress: 26,
    resolved_this_month: 215,
    resolution_rate: 83,
    hostel_rating: 4.5,
    total_reviews: 150,
    avg_resolution_days: 2.4,
    fastest_resolution: "2 hours",
    slowest_resolution: "12 days",
    sla_compliance: 87,
    pending_outpasses: 11
  },
  monthly_trend: [
    { month: "Jan", total: 38, resolved: 30 },
    { month: "Feb", total: 42, resolved: 35 },
    { month: "Mar", total: 55, resolved: 44 },
    { month: "Apr", total: 49, resolved: 41 },
    { month: "May", total: 43, resolved: 38 },
    { month: "Jun", total: 32, resolved: 27 }
  ],
  category_breakdown: [
    { category: "Maintenance", count: 116, percentage: 45, color: "#3B82F6" },
    { category: "Technical", count: 65, percentage: 25, color: "#8B5CF6" },
    { category: "Utilities", count: 39, percentage: 15, color: "#F97316" },
    { category: "Cleanliness", count: 21, percentage: 8, color: "#22C55E" },
    { category: "Food", count: 10, percentage: 4, color: "#EAB308" },
    { category: "Others", count: 8, percentage: 3, color: "#9CA3AF" }
  ],
  priority_breakdown: {
    emergency: 5,
    high: 34,
    medium: 120,
    low: 100
  },
  block_overview: [
    { name: "A", complaints: 68, warden_name: "Warden Name" },
    { name: "B", complaints: 72, warden_name: "Warden Name" },
    { name: "C", complaints: 61, warden_name: "Warden Name" },
    { name: "D", complaints: 58, warden_name: "Warden Name" }
  ],
  recent_complaints: [
    {
      _id: "60c72b2f9b1e8a001c8e4a90",
      complaint_id: "C001",
      title: "Broken window handle",
      description: "Window handle is broken and cannot be closed properly, letting cold air in.",
      category: "Maintenance",
      priority: "Medium",
      status: "Pending",
      room_number: "101",
      block: "A",
      image_url: null,
      resolution_notes: null,
      created_at: "2026-03-31T10:30:00Z",
      resolved_date: null,
      student: {
        name: "Rahul Kumar",
        roll_number: "CS2024001",
        course: "B.Tech CSE",
        year_of_study: "2nd Year",
        parent_contact: "9876543210"
      },
      assigned_warden: {
        name: "Warden Sharma"
      }
    },
    {
      _id: "60c72b2f9b1e8a001c8e4a91",
      complaint_id: "C002",
      title: "Geyser not heating",
      description: "The water heater in the common washroom is not functioning.",
      category: "Utilities",
      priority: "High",
      status: "In Progress",
      room_number: "205",
      block: "B",
      image_url: null,
      resolution_notes: null,
      created_at: "2026-03-30T08:15:00Z",
      resolved_date: null,
      student: {
        name: "Siddharth Verma",
        roll_number: "ME2023045",
        course: "B.Tech Mech",
        year_of_study: "3rd Year",
        parent_contact: "9988776655"
      },
      assigned_warden: {
        name: "Warden Gupta"
      }
    },
    {
      _id: "60c72b2f9b1e8a001c8e4a92",
      complaint_id: "C003",
      title: "Wi-Fi Router down",
      description: "No internet connection on the entire 3rd floor.",
      category: "Technical",
      priority: "Emergency",
      status: "Resolved",
      room_number: "302",
      block: "A",
      image_url: null,
      resolution_notes: "Router restarted and configurations refreshed. Tested by students.",
      created_at: "2026-03-29T14:20:00Z",
      resolved_date: "2026-03-29T16:45:00Z",
      student: {
        name: "Anjali Gupta",
        roll_number: "EE2025112",
        course: "B.Tech EE",
        year_of_study: "1st Year",
        parent_contact: "8877665544"
      },
      assigned_warden: {
        name: "Warden Sharma"
      }
    },
    {
      _id: "60c72b2f9b1e8a001c8e4a93",
      complaint_id: "C004",
      title: "Fan making noise",
      description: "Ceiling fan makes a loud grinding noise when turned on.",
      category: "Maintenance",
      priority: "Low",
      status: "Pending",
      room_number: "410",
      block: "C",
      image_url: null,
      resolution_notes: null,
      created_at: "2026-04-01T09:00:00Z",
      resolved_date: null,
      student: {
        name: "Vikram Singh",
        roll_number: "CE2022089",
        course: "B.Tech Civil",
        year_of_study: "4th Year",
        parent_contact: "7766554433"
      },
      assigned_warden: {
        name: "Warden Das"
      }
    },
    {
      _id: "60c72b2f9b1e8a001c8e4a94",
      complaint_id: "C005",
      title: "Poor food quality today",
      description: "The dal served during lunch was excessively salty and uncooked.",
      category: "Food",
      priority: "Medium",
      status: "Resolved",
      room_number: "Mess",
      block: "D",
      image_url: null,
      resolution_notes: "Addressed with mess contractor immediately. Replaced food batch.",
      created_at: "2026-03-28T13:30:00Z",
      resolved_date: "2026-03-28T14:00:00Z",
      student: {
        name: "Priya Menon",
        roll_number: "CS2023005",
        course: "B.Tech CSE",
        year_of_study: "3rd Year",
        parent_contact: "6655443322"
      },
      assigned_warden: {
        name: "Warden Nair"
      }
    }
  ]
};

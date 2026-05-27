import React from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { useNavigate, Link } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import "./AdminDashboard.css";

import WeatherWidget from "../../Components/WeatherWidget";
import Grainient from "../../Components/Grainient";
import NewsWidget from "../../Components/NewsWidget";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { complaints, citizens, staff } = useComplaints();

  // Dynamic KPI Calculation
  const totalCitizens = citizens.length;
  const activeStaff = staff.filter(s => s.active).length;
  const totalReports = complaints.length;
  const pendingComplaints = complaints.filter(c => c.status === 'Pending' || c.status === 'In Progress').length;

  const kpis = [
    { title: "Total Citizens", value: totalCitizens.toLocaleString(), icon: "people-fill", color: "var(--blue-600)", bg: "var(--blue-50)", link: "/admin/users/citizens" },
    { title: "Active Staff", value: activeStaff.toLocaleString(), icon: "person-badge-fill", color: "#10b981", bg: "#ecfdf5", link: "/admin/users/staff" },
    { title: "Total Reports", value: totalReports.toLocaleString(), icon: "clipboard-data-fill", color: "var(--blue-500)", bg: "var(--blue-50)", link: "/admin/complaints" },
    { title: "Pending Issues", value: pendingComplaints.toLocaleString(), icon: "exclamation-circle-fill", color: "var(--danger)", bg: "#fef2f2", link: "/admin/complaints" },
  ];

  // Dynamic Department Data (Category Distribution)
  const departmentData = [
    { name: 'Water', value: complaints.filter(c => c.category === 'WaterSupply').length, fill: '#3b82f6' },
    { name: 'Electric', value: complaints.filter(c => c.category === 'Electricity').length, fill: '#fbbf24' },
    { name: 'Sanitation', value: complaints.filter(c => c.category === 'Sanitation').length, fill: '#10b981' },
    { name: 'Roads', value: complaints.filter(c => c.category === 'Roads').length, fill: '#ef4444' },
    { name: 'Health', value: complaints.filter(c => c.category === 'Health').length, fill: '#1d4ed8' },
    { name: 'Parks', value: complaints.filter(c => c.category === 'Parks').length, fill: '#8b5cf6' },
  ];

  // Dynamic Trend Data (Last 7 Days)
  const trendData = React.useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = days[d.getDay()];

      data.push({
        name: dayName,
        complaints: complaints.filter(c => c.date === dateStr).length,
        solved: complaints.filter(c => c.date === dateStr && c.status === 'Resolved').length
      });
    }
    return data;
  }, [complaints]);

  // Dynamic Top Staff Data
  const topStaff = React.useMemo(() => {
    return [...staff]
      .filter(s => s.active) // Only consider active staff
      .map(s => {
        const sId = String(s.id);
        const sName = s.name ? String(s.name).toLowerCase() : '';

        const assignedComplaints = complaints.filter(c => {
          const assignedId = c.assignedStaffId ? String(c.assignedStaffId) : '';
          const assignedTo = c.assignedTo ? String(c.assignedTo).toLowerCase() : '';
          return (assignedId && assignedId === sId) || (assignedTo && assignedTo === sName);
        });

        const resolvedCount = assignedComplaints.filter(c => c.status === 'Resolved').length;

        return {
          ...s,
          resolvedCount,
          totalAssigned: assignedComplaints.length
        };
      })
      .sort((a, b) => b.resolvedCount - a.resolvedCount) // Sort descending by resolved count
      .slice(0, 4);
  }, [staff, complaints]);

  return (
    <div className="container-fluid dashboard-container">

      <div className="row g-4 mb-4 align-items-stretch">
        {/* Welcome Banner */}
        <div className="col-lg-9">
          <div className="dashboard-banner mb-0 p-0 overflow-hidden position-relative" style={{ height: '180px', borderRadius: '20px' }}>
            <Grainient
              color1="#03055b"
              color2="#5227FF"
              color3="#03055b"
              timeSpeed={0.25}
              colorBalance={0}
              warpStrength={1}
              warpFrequency={5}
              warpSpeed={2}
              warpAmplitude={50}
              blendAngle={0}
              blendSoftness={0.05}
              rotationAmount={500}
              noiseScale={2}
              grainAmount={0.1}
              grainScale={2}
              grainAnimated={false}
              contrast={1.5}
              gamma={1}
              saturation={1}
              centerX={0}
              centerY={0}
              zoom={0.9}
            />
            <div className="position-absolute top-50 start-0 translate-middle-y px-4 z-2">
              <h2 className="dashboard-banner-title mb-0 text-white" style={{ fontSize: '1.5rem', fontWeight: 800 }}>Dashboard Overview</h2>
              <p className="dashboard-banner-subtitle text-white opacity-90 small">Welcome back, Administrator. The system is running smoothly.</p>
            </div>
          </div>
        </div>
        {/* Weather Widget */}
        <div className="col-lg-3">
          <div className="h-100">
            <WeatherWidget />
          </div>
        </div>
      </div>

      {/* ================= KPI CARDS ================= */}
      <div className="row g-4 mb-5">
        {kpis.map((item, i) => (
          <div className="col-xl-3 col-md-6" key={i}>
            <div
              className="kpi-card ripple"
              onClick={() => navigate(item.link)}
            >
              <div>
                <p className="kpi-label">{item.title}</p>
                <h3 className="kpi-value">{item.value}</h3>
              </div>
              <div className="kpi-icon-wrapper">
                <i className={`bi bi-${item.icon}`}></i>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mb-4">
        {/* Trend Chart */}
        <div className="col-lg-8">
          <div className="dashboard-content-card">
            <div className="dashboard-card-header">
              <h5 className="dashboard-card-title">
                <i className="bi bi-graph-up-arrow"></i> Weekly Report Trends
              </h5>
              <select className="form-select w-auto border-0 bg-light fw-bold text-muted">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
              </select>
            </div>
            <div className="admin-dashboard-chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorSolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend iconType="circle" />
                  <Area type="monotone" dataKey="complaints" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorComplaints)" name="New Reports" />
                  <Area type="monotone" dataKey="solved" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorSolved)" name="Resolved" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Department Performance */}
        <div className="col-lg-4">
          <div className="dashboard-content-card">
            <div className="dashboard-card-header">
              <h5 className="dashboard-card-title">
                <i className="bi bi-pie-chart-fill"></i> Field Efficiency
              </h5>
            </div>
            <div className="admin-dashboard-chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={departmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Top Staff */}
      <div className="row g-4">
        <div className="col-12">
          <div className="dashboard-content-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="dashboard-card-title mb-0">
                <i className="bi bi-trophy-fill text-warning"></i> Top Performing Staff
              </h5>
              <Link to="/admin/users/staff" className="btn btn-sm btn-outline-primary rounded-pill px-4 fw-bold">View All</Link>
            </div>

            <div className="row g-3">
              {topStaff.map((s, i) => (
                <div className="col-md-3" key={s.id || i}>
                  <div className="admin-dashboard-staff-item bg-white border h-100 flex-column text-center p-4">
                    <div className="admin-dashboard-staff-avatar mx-auto mb-3" style={{ width: 60, height: 60, fontSize: '1.5rem', background: '#dbeafe', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
                      {s.name?.charAt(0) || '?'}
                    </div>
                    <h6 className="admin-dashboard-staff-name mb-1">{s.name}</h6>
                    <p className="admin-dashboard-staff-role mb-3">{s.role || "Staff Member"}</p>
                    <div className="d-flex justify-content-center gap-3">
                      <span className="badge bg-light text-dark border" title="Resolved Tasks">
                        <i className="bi bi-briefcase-fill text-primary me-1"></i>{s.resolvedCount} Resolved
                      </span>
                      <span className="badge bg-success-subtle text-success border border-success-subtle">Active</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Real-Time News Row */}
      <div className="row g-4 mt-1">
        <div className="col-12">
          <NewsWidget />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

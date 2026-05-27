import { Link } from "react-router-dom";
import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useComplaints } from "../../context/ComplaintContext";
import NewsWidget from "../../Components/NewsWidget";
import "./StaffDashboard.css";

const StaffDashboard = () => {
  const { complaints, alerts, news, currentUser } = useComplaints();

  const myReports = useMemo(() => {
    if (!currentUser || !complaints) return []; // Guard against null complaints
    const lowerName = currentUser.name ? currentUser.name.toLowerCase() : '';
    const lowerEmail = currentUser.email ? currentUser.email.toLowerCase() : '';
    const userId = currentUser.id ? String(currentUser.id) : '';

    return complaints.filter(c => {
      const assignedTo = c.assignedTo ? String(c.assignedTo).toLowerCase() : '';
      const assignedId = c.assignedStaffId ? String(c.assignedStaffId) : '';

      return (
        (assignedTo && (assignedTo === lowerName || assignedTo === lowerEmail || assignedTo === userId)) ||
        (assignedId && (assignedId === userId || assignedId.toLowerCase() === lowerName))
      );
    });
  }, [complaints, currentUser]);

  // Combine Alerts and News for the dashboard feed
  const cityUpdates = useMemo(() => {
    const combined = [
      ...alerts.map(a => ({ ...a, feedType: 'alert' })),
      ...news.map(n => ({ ...n, feedType: 'news' }))
    ];
    return combined.sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
  }, [alerts, news]);

  const kpis = useMemo(() => {
    const total = myReports.length;
    const resolved = myReports.filter(r => r.status === 'Resolved').length;
    const pending = myReports.filter(r => r.status !== 'Resolved').length;
    const performance = total > 0 ? `${Math.round((resolved / total) * 100)}%` : "0%";

    // Calculate average rating from feedback
    const ratedTasks = myReports.filter(c => c.rating != null && c.rating > 0);
    const avgRating = ratedTasks.length > 0
      ? (ratedTasks.reduce((acc, curr) => acc + Number(curr.rating), 0) / ratedTasks.length).toFixed(1)
      : "N/A";

    return [
      { label: "Total Assigned", value: total, icon: "briefcase-fill", type: "primary" },
      { label: "Resolved", value: resolved, icon: "check-circle-fill", type: "success" },
      { label: "Pending", value: pending, icon: "hourglass-split", type: "danger" },
      { label: "Performance", value: performance, icon: "graph-up-arrow", type: "info" },
      { label: "Public Rating", value: avgRating, icon: "star-fill", type: "warning" },
    ];
  }, [myReports]);

  const pendingCount = kpis.find(k => k.label === "Pending")?.value || 0;

  const weeklyData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (6 - i));
      return {
        name: days[d.getDay()],
        date: d.toISOString().split('T')[0],
        assigned: 0,
        completed: 0
      };
    });

    myReports.forEach(r => {
      const rDate = r.date || r.createdAt?.split('T')[0];
      const dayStat = last7Days.find(d => d.date === rDate);
      if (dayStat) {
        dayStat.assigned++;
        if (r.status === 'Resolved') dayStat.completed++;
      }
    });

    return last7Days;
  }, [myReports]);

  // Ensure content renders even if data is loading
  if (!currentUser) {
    return <div className="p-5 text-center">Loading Dashboard...</div>;
  }

  return (
    <div className="container-fluid staff-dashboard-container animate-fade-in">
      {/* Welcome Banner */}
      <div className="staff-dashboard-welcome">
        <div>
          <h2 className="staff-dashboard-welcome-title">My Dashboard</h2>
          <p className="staff-dashboard-welcome-subtitle">You have <span className="fw-bold text-white">{pendingCount} pending</span> tasks requiring attention today.</p>
        </div>
        <div>
          <Link to="/staff/complaints" className="btn btn-light text-primary fw-bold shadow-sm">
            <i className="bi bi-list-check me-2"></i> View Tasks
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-5 g-4 mb-4 justify-content-center">
        {kpis.map((kpi, idx) => (
          <div className="col" key={idx}>
            <div className="staff-dashboard-kpi-card h-100">
              <div>
                <p className="staff-dashboard-kpi-label">{kpi.label}</p>
                <h2 className="staff-dashboard-kpi-value">{kpi.value}</h2>
              </div>
              <div className="staff-dashboard-kpi-icon-wrapper">
                <i className={`bi bi-${kpi.icon} fs-3`}></i>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Stats & Chart Row */}
      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="staff-dashboard-chart-card">
            <h5 className="staff-dashboard-chart-title">Weekly Performance</h5>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAssigned" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--blue-500)" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="var(--blue-500)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="assigned" name="Assigned" fill="var(--blue-400)" radius={[4, 4, 0, 0]} barSize={30} />
                <Bar dataKey="completed" name="Resolved" fill="var(--blue-700)" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-lg-4 d-flex flex-column gap-4">
          <div className="staff-dashboard-schedule-card text-start">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="staff-dashboard-card-title mb-0">Today's Schedule</h5>
              <Link to="/staff/schedule" className="staff-dashboard-view-all">Manage</Link>
            </div>

            <div className="staff-dashboard-timeline">
              <div className="text-center py-5 px-4">
                <div className="mb-3 text-muted opacity-50">
                  <i className="bi bi-calendar-range" style={{ fontSize: '3rem' }}></i>
                </div>
                <h6 className="fw-bold text-secondary">No urgent meetings</h6>
                <p className="small text-muted mb-3">Your calendar is clear for field work.</p>
                <Link to="/staff/schedule" className="btn btn-sm btn-outline-primary rounded-pill px-4">
                  View Full Calendar
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Task Grid */}
      <div className="row g-4">
        <div className="col-12">
          <div className="staff-dashboard-tasks-card">
            <div className="staff-dashboard-card-header text-start">
              <h5 className="staff-dashboard-card-title">Recent Assignments</h5>
              <Link to="/staff/complaints" className="staff-dashboard-view-all">View All Tasks</Link>
            </div>
            <div className="table-responsive">
              <table className="table staff-dashboard-table align-middle">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th className="text-center">Priority</th>
                    <th className="text-center">Status</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody className="text-start">
                  {myReports.slice(0, 5).map((task, i) => (
                    <tr key={i}>
                      <td className="staff-dashboard-id-cell">{task.displayId || task.id}</td>
                      <td>
                        <div className="d-flex align-items-center">
                          <span className="p-2 bg-light rounded-circle me-2 text-primary">
                            <i className={`bi bi-${task.category === 'Water' ? 'droplet' : 'lightning'}-fill`}></i>
                          </span>
                          <span className="fw-medium">{task.category}</span>
                        </div>
                      </td>
                      <td className="text-muted small">{task.location}</td>
                      <td className="text-center">
                        <span className="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill px-3">High</span>
                      </td>
                      <td className="text-center">
                        <span className={`staff-dashboard-status-dot ${task.status === 'Resolved' ? 'success' : 'warning'}`}></span>
                        <span className="small fw-bold">{task.status}</span>
                      </td>
                      <td className="text-end">
                        <Link to={`/staff/complaints/${task.id}`} className="btn btn-sm btn-light text-primary fw-bold">
                          Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {myReports.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-5 text-muted">
                        <i className="bi bi-inbox fs-4 d-block mb-2 opacity-50"></i>
                        No active tasks assigned to you.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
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
export default StaffDashboard;

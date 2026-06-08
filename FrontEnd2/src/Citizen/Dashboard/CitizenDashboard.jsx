import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useComplaints } from "../../context/ComplaintContext";
import WeatherWidget from "../../Components/WeatherWidget";
import Grainient from "../../Components/Grainient";
import NewsWidget from "../../Components/NewsWidget";
import "./CitizenDashboard.css";

const CATEGORIES_MAP = {
  WaterSupply: { icon: "droplet-fill", color: "#0ea5e9" },
  Electricity: { icon: "lightning-charge-fill", color: "#f59e0b" },
  Sanitation: { icon: "trash3-fill", color: "#10b981" },
  Roads: { icon: "cone-striped", color: "#f97316" },
  Drainage: { icon: "moisture", color: "#6366f1" },
  Parks: { icon: "tree-fill", color: "#22c55e" },
  Health: { icon: "heart-pulse-fill", color: "#ef4444" },
};

const getStatusClass = (status) => {
  const s = String(status).toLowerCase();
  if (s === 'resolved') return 'success';
  if (s === 'pending') return 'danger';
  return 'warning';
};

const QUICK_ACTIONS = [
  { icon: "file-earmark-plus-fill", label: "Report Issue", sub: "File a new complaint", to: "/citizen/raise-complaint", color: "#3B82F6", bg: "#EFF6FF" },
  { icon: "lightning-charge-fill", label: "Book Service", sub: "Utility & municipal", to: "/citizen/services", color: "#8B5CF6", bg: "#F5F3FF" },
  { icon: "bell-fill", label: "City Alerts", sub: "Emergencies & notices", to: "/citizen/alerts", color: "#EF4444", bg: "#FEF2F2" },
  { icon: "newspaper", label: "News Feed", sub: "Latest city updates", to: "/citizen/news", color: "#F59E0B", bg: "#FFFBEB" },
];

const CitizenDashboard = () => {
  const { complaints, alerts, news, currentUser } = useComplaints();
  const navigate = useNavigate();

  const myComplaints = React.useMemo(() => {
    if (!currentUser) return [];
    return complaints.filter(c => c.citizenId?.toString() === currentUser.id?.toString() || c.citizenEmail === currentUser.email);
  }, [complaints, currentUser]);

  const recentReports = React.useMemo(() => {
    return [...myComplaints].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 3);
  }, [myComplaints]);

  const cityUpdates = React.useMemo(() => {
    const combined = [
      ...alerts.map(a => ({ ...a, feedType: 'alert' })),
      ...news.map(n => ({ ...n, feedType: 'news' }))
    ];
    return combined.sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
  }, [alerts, news]);

  const chartData = React.useMemo(() => {
    const data = [
      { name: 'Jan', complaints: 0 }, { name: 'Feb', complaints: 0 }, { name: 'Mar', complaints: 0 },
      { name: 'Apr', complaints: 0 }, { name: 'May', complaints: 0 }, { name: 'Jun', complaints: 0 }
    ];
    myComplaints.forEach(c => {
      const month = new Date(c.date).getMonth();
      if (month < 6) data[month].complaints += 1;
    });
    return data;
  }, [myComplaints]);

  const stats = {
    total: myComplaints.length,
    open: myComplaints.filter(c => c.status !== 'Resolved').length,
    resolved: myComplaints.filter(c => c.status === 'Resolved').length,
    alerts: alerts.length
  };

  const firstName = (currentUser?.name || 'Citizen').split(' ')[0];

  const KPI_CARDS = [
    { label: "Total Reports", value: stats.total, icon: "file-earmark-text-fill", color: "#3B82F6", bg: "#DBEAFE", trend: null },
    { label: "In Progress", value: stats.open, icon: "hourglass-split", color: "#F59E0B", bg: "#FEF3C7", trend: null },
    { label: "Resolved", value: stats.resolved, icon: "check-circle-fill", color: "#10B981", bg: "#D1FAE5", trend: null },
    { label: "City Alerts", value: stats.alerts, icon: "megaphone-fill", color: "#EF4444", bg: "#FEE2E2", trend: null },
  ];

  const alertTypeConfig = {
    danger: { icon: "exclamation-triangle-fill", color: "#EF4444", bg: "#FEE2E2", label: "Emergency" },
    warning: { icon: "cone-striped", color: "#F59E0B", bg: "#FEF3C7", label: "Maintenance" },
    info: { icon: "info-circle-fill", color: "#3B82F6", bg: "#DBEAFE", label: "Info" },
    news: { icon: "newspaper", color: "#8B5CF6", bg: "#EDE9FE", label: "News" },
  };

  return (
    <div className="container-fluid cdb-page animate-fade-in">

      {/* ── Welcome Banner ────────────────────────────────────── */}
      <div className="cdb-banner mb-4">
        <Grainient
          color1="#03055b" color2="#5227FF" color3="#03055b"
          timeSpeed={0.25} colorBalance={0} warpStrength={1} warpFrequency={5}
          warpSpeed={2} warpAmplitude={50} blendAngle={0} blendSoftness={0.05}
          rotationAmount={500} noiseScale={2} grainAmount={0.1} grainScale={2}
          grainAnimated={false} contrast={1.5} gamma={1} saturation={1}
          centerX={0} centerY={0} zoom={0.9}
        />
        <div className="cdb-banner-content">
          <div>
            <div className="cdb-banner-greeting">Good day 👋</div>
            <h2 className="cdb-banner-name">Welcome back, {firstName}!</h2>
            <p className="cdb-banner-sub">
              {stats.open > 0
                ? `You have ${stats.open} active report${stats.open > 1 ? 's' : ''} in progress.`
                : "All your reports have been resolved. Great!"}
            </p>
          </div>
          <button className="cdb-banner-cta" onClick={() => navigate("/citizen/raise-complaint")}>
            <i className="bi bi-plus-lg me-2"></i>New Report
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {/* ── KPI Cards ─────────────────────────────────────── */}
        {KPI_CARDS.map((k, i) => (
          <div className="col-6 col-lg-3" key={i}>
            <div className="cdb-kpi-card">
              <div className="cdb-kpi-icon" style={{ background: k.bg, color: k.color }}>
                <i className={`bi bi-${k.icon}`}></i>
              </div>
              <div className="cdb-kpi-value">{k.value}</div>
              <div className="cdb-kpi-label">{k.label}</div>
              <div className="cdb-kpi-bar" style={{ background: `${k.color}20` }}>
                <div className="cdb-kpi-bar-fill" style={{ background: k.color, width: `${Math.min(100, k.value * 25)}%` }}></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Quick Actions Row ──────────────────────────────── */}
      <div className="row g-3 mb-4">
        {QUICK_ACTIONS.map((a) => (
          <div className="col-6 col-lg-3" key={a.to}>
            <div className="cdb-action-card" onClick={() => navigate(a.to)}>
              <div className="cdb-action-icon" style={{ background: a.bg, color: a.color }}>
                <i className={`bi bi-${a.icon}`}></i>
              </div>
              <div>
                <div className="cdb-action-label">{a.label}</div>
                <div className="cdb-action-sub">{a.sub}</div>
              </div>
              <i className="bi bi-arrow-right cdb-action-arrow"></i>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        {/* Left Side: Chart, Recent Reports, City Updates */}
        <div className="col-lg-8">
          
          {/* ── Chart ──────────────────────────────── */}
          <div className="cdb-card cdb-chart-card mb-4">
            <div className="cdb-card-header">
              <div className="cdb-card-title">
                <i className="bi bi-graph-up-arrow me-2" style={{ color: '#3B82F6' }}></i>
                Reports Trend
              </div>
              <span className="cdb-card-badge">Last 6 months</span>
            </div>
            <div style={{ position: 'relative', width: '100%' }}>
              {myComplaints.length === 0 && (
                <div className="cdb-chart-placeholder-overlay" style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255, 255, 255, 0.7)',
                  backdropFilter: 'blur(4px)',
                  zIndex: 5,
                  borderRadius: '16px',
                  textAlign: 'center',
                  padding: '1.5rem'
                }}>
                  <div className="mb-2" style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.08)', color: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.35rem' }}>
                    <i className="bi bi-graph-up-arrow"></i>
                  </div>
                  <h6 style={{ fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px 0', fontSize: '0.95rem' }}>No Activity Trend</h6>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: 0, maxWidth: '280px', fontWeight: 500, lineHeight: 1.4 }}>
                    Your monthly reporting statistics will visualize here once you file a complaint.
                  </p>
                </div>
              )}
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', padding: '10px 14px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                    itemStyle={{ color: '#0D1B3E', fontWeight: 700 }}
                  />
                  <Area type="monotone" dataKey="complaints" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorComplaints)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
 
          {/* ── Recent Reports ──────────────────────────────── */}
          <div className="cdb-card mb-4">
            <div className="cdb-card-header">
              <div className="cdb-card-title">
                <i className="bi bi-clock-history me-2 text-primary"></i>
                Recent Reports
              </div>
              <Link to="/citizen/my-complaints" className="cdb-view-all">View All</Link>
            </div>
 
            <div className="cdb-reports-list">
              {recentReports.length > 0 ? recentReports.map(report => (
                <div key={report.id} className="cdb-report-item" onClick={() => navigate('/citizen/my-complaints')}>
                  <div className="cdb-report-icon-box" style={{ background: `${CATEGORIES_MAP[report.category]?.color || 'var(--primary)'}12`, color: CATEGORIES_MAP[report.category]?.color || 'var(--primary)' }}>
                    <i className={`bi bi-${CATEGORIES_MAP[report.category]?.icon || 'bookmark-fill'}`}></i>
                  </div>
                  <div className="cdb-report-info">
                    <div className="cdb-report-desc">{report.description}</div>
                    <div className="cdb-report-meta">
                      <span>{report.location}</span>
                      <span className="cdb-meta-dot">•</span>
                      <span>{report.date}</span>
                    </div>
                  </div>
                  <div className="cdb-report-status-wrap">
                    <span className={`badge-pill badge-soft-${getStatusClass(report.status)}`}>
                      {report.status}
                    </span>
                  </div>
                </div>
              )) : (
                <div className="cdb-empty-state">
                  <div className="cdb-empty-icon-wrapper" style={{ background: 'rgba(37, 99, 235, 0.08)', color: '#3B82F6' }}>
                    <i className="bi bi-file-earmark-text-fill"></i>
                  </div>
                  <div className="cdb-empty-title">No Reports Filed Yet</div>
                  <div className="cdb-empty-text">If you notice a civic issue like water leakage, street light failure, or road damage, let us know!</div>
                  <button className="btn btn-primary rounded-pill px-4 btn-sm" onClick={() => navigate("/citizen/raise-complaint")}>
                    <i className="bi bi-plus-lg me-2"></i>File New Report
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ── City Updates Feed ──────────────────────────── */}
          <div className="cdb-card mb-4">
            <div className="cdb-card-header">
              <div className="cdb-card-title">
                <i className="bi bi-broadcast me-2" style={{ color: '#EF4444' }}></i>
                City Updates
              </div>
              <Link to="/citizen/alerts" className="cdb-view-all">View All</Link>
            </div>
 
            <div className="cdb-updates-grid">
              {cityUpdates.length > 0 ? cityUpdates.map(u => {
                const cfg = alertTypeConfig[u.feedType === 'news' ? 'news' : (u.type || 'info')];
                return (
                  <div key={`${u.feedType}-${u.id}`} className="cdb-update-item">
                    <div className="cdb-update-icon" style={{ background: cfg.bg, color: cfg.color }}>
                      <i className={`bi bi-${cfg.icon}`}></i>
                    </div>
                    <div className="cdb-update-body">
                      <div className="cdb-update-type" style={{ color: cfg.color }}>{cfg.label}</div>
                      <div className="cdb-update-title">{u.title}</div>
                      <div className="cdb-update-msg">{u.feedType === 'news' ? (u.desc || u.message) : u.message}</div>
                    </div>
                    <div className="cdb-update-date">{u.date}</div>
                  </div>
                );
              }) : (
                <div className="cdb-empty-state w-100">
                  <div className="cdb-empty-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.08)', color: '#10B981' }}>
                    <i className="bi bi-shield-check-fill"></i>
                  </div>
                  <div className="cdb-empty-title">All Quiet in the City</div>
                  <div className="cdb-empty-text">There are no active emergency alerts, maintenance schedules, or service notifications broadcasted at the moment.</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Weather, News Feed */}
        <div className="col-lg-4">
          {/* Weather Widget */}
          <div className="mb-4">
            <WeatherWidget />
          </div>
          {/* News Feed */}
          <NewsWidget />
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;

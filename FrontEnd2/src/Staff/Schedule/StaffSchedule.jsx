import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import Pagination from "../../Components/Pagination";
import "./StaffSchedule.css";

const categoryIcons = {
    WaterSupply: "droplet-fill",
    Electricity: "lightning-charge-fill",
    Sanitation: "trash3-fill",
    Roads: "cone-striped",
    Drainage: "moisture",
    Parks: "tree-fill",
    Health: "heart-pulse-fill",
};

const statusConfig = {
    "Pending": { color: "#ef4444", badge: "bg-danger", icon: "hourglass-split", light: "rgba(239,68,68,0.1)" },
    "In Progress": { color: "#f59e0b", badge: "bg-warning text-dark", icon: "arrow-repeat", light: "rgba(245,158,11,0.1)" },
    "Resolved": { color: "#10b981", badge: "bg-success", icon: "check2-all", light: "rgba(16,185,129,0.1)" },
    "Rejected": { color: "#64748b", badge: "bg-secondary", icon: "x-circle", light: "rgba(100,116,139,0.1)" },
};

const STATUS_PILLS = ["All", "Pending", "In Progress", "Resolved"];

const StaffSchedule = () => {
    const navigate = useNavigate();
    const { complaints, updateComplaint, resolveComplaint, showToast, currentUser } = useComplaints();

    const myTasks = useMemo(() => {
        if (!currentUser) return [];
        const id = String(currentUser.id || "");
        const name = (currentUser.name || "").toLowerCase();
        const email = (currentUser.email || "").toLowerCase();
        return complaints.filter(c => {
            const at = String(c.assignedTo || "").toLowerCase();
            const aid = String(c.assignedStaffId || "");
            return (at && (at === name || at === email || at === id)) ||
                (aid && (aid === id || aid.toLowerCase() === name));
        });
    }, [complaints, currentUser]);

    const [currentPage, setCurrentPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState("All");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [reportingTask, setReportingTask] = useState(null);
    const [reportData, setReportData] = useState({ notes: "", image: null, imageFile: null });
    const [submitting, setSubmitting] = useState(false);

    const ITEMS_PER_PAGE = 6;

    const filteredTasks = myTasks.filter(t =>
        (statusFilter === "All" || t.status === statusFilter) &&
        (categoryFilter === "All" || t.category === categoryFilter)
    );
    const sorted = [...filteredTasks].sort((a, b) => b.id > a.id ? 1 : -1);
    const totalPages = Math.ceil(sorted.length / ITEMS_PER_PAGE);
    const slice = sorted.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const stats = [
        { label: "All Tasks", value: myTasks.length, filter: "All", color: "#2563eb", icon: "briefcase-fill" },
        { label: "Pending", value: myTasks.filter(t => t.status === "Pending").length, filter: "Pending", color: "#ef4444", icon: "hourglass-split" },
        { label: "In Progress", value: myTasks.filter(t => t.status === "In Progress").length, filter: "In Progress", color: "#f59e0b", icon: "arrow-repeat" },
        { label: "Resolved", value: myTasks.filter(t => t.status === "Resolved").length, filter: "Resolved", color: "#10b981", icon: "check2-all" },
    ];

    const today = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

    const handleStart = (task) => {
        updateComplaint(task.id, { status: "In Progress" });
        showToast("Work started on " + (task.displayId || task.id), "success");
    };

    const handleReportSubmit = async (e) => {
        e.preventDefault();
        if (!reportData.notes) return showToast("Please add completion notes.", "warning");
        if (!reportData.imageFile) return showToast("Please upload proof of work.", "warning");
        setSubmitting(true);
        try {
            await resolveComplaint(reportingTask.id, reportData.notes, reportData.imageFile);
            setReportingTask(null);
        } catch (err) { console.error(err); }
        finally { setSubmitting(false); }
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (file) setReportData({ ...reportData, image: URL.createObjectURL(file), imageFile: file });
    };

    const openComplete = (task) => {
        setReportingTask(task);
        setReportData({ notes: "", image: null, imageFile: null });
    };

    const changePage = (p) => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); };
    const changeStatus = (f) => { setStatusFilter(f); setCurrentPage(1); };
    const changeCategory = (f) => { setCategoryFilter(f); setCurrentPage(1); };

    return (
        <div className="ts-page ts-animate">

            {/* ── PAGE HEADER ─────────────────────────────── */}
            <div className="ts-plain-header">
                <div>
                    <h3 className="ts-plain-title">
                        <i className="bi bi-calendar-check me-2 text-primary"></i>Tasks &amp; Schedule
                    </h3>
                    <p className="ts-plain-subtitle">View, manage, and complete all your assigned field tasks.</p>
                </div>
                <div className="ts-plain-date">
                    <small>Today</small>
                    <span>{today}</span>
                </div>
            </div>

            {/* ── STATS STRIP ─────────────────────────────── */}
            <div className="ts-stats-strip">
                {stats.map((s, i) => (
                    <div
                        key={i}
                        className={`ts-stat-item ${statusFilter === s.filter ? "active" : ""}`}
                        style={{ "--stat-color": s.color }}
                        onClick={() => changeStatus(s.filter)}
                    >
                        <div className="ts-stat-icon" style={{ background: `${s.color}15`, color: s.color }}>
                            <i className={`bi bi-${s.icon}`}></i>
                        </div>
                        <div className="ts-stat-num" style={{ color: s.color }}>{s.value}</div>
                        <div className="ts-stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* ── MAIN CONTENT ────────────────────────────── */}
            <div className="ts-content">

                {/* ── FILTER BAR ────────────────────────────── */}
                <div className="ts-filter-bar">
                    <span className="ts-filter-label">Status</span>
                    <div className="ts-filter-pills">
                        {STATUS_PILLS.map(p => (
                            <button
                                key={p}
                                className={`ts-pill ${statusFilter === p ? "active" : ""}`}
                                onClick={() => changeStatus(p)}
                            >{p}</button>
                        ))}
                    </div>

                    <div className="ts-divider d-none d-sm-block"></div>

                    <select
                        className="ts-category-select"
                        value={categoryFilter}
                        onChange={e => changeCategory(e.target.value)}
                    >
                        <option value="All">All Categories</option>
                        <option value="WaterSupply">Water Supply</option>
                        <option value="Electricity">Electricity / Lights</option>
                        <option value="Sanitation">Garbage / Sanitation</option>
                        <option value="Roads">Roads / Potholes</option>
                        <option value="Drainage">Drainage</option>
                        <option value="Parks">Parks / Greenery</option>
                        <option value="Health">Health / Sanitation</option>
                    </select>

                    <div className="ts-result-count">
                        <i className="bi bi-list-ul"></i>
                        {filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"}
                    </div>
                </div>

                {/* ── TASK LIST ─────────────────────────────── */}
                <div className="d-flex flex-column gap-3 mb-4">
                    {slice.length > 0 ? slice.map(task => {
                        const cfg = statusConfig[task.status] || statusConfig["Pending"];
                        const catIcon = categoryIcons[task.category] || "wrench";
                        const isResolved = task.status === "Resolved";

                        return (
                            <div key={task.id} className="ts-card">
                                <div className="ts-card-strip" style={{ background: cfg.color }}></div>

                                <div className="ts-card-body">
                                    {/* ── Left: info ── */}
                                    <div className="d-flex gap-3 align-items-start">
                                        <div className="ts-card-icon" style={{ background: cfg.light, color: cfg.color }}>
                                            <i className={`bi bi-${catIcon}`}></i>
                                        </div>
                                        <div className="flex-grow-1">
                                            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                                                <h5 className="ts-card-title">{task.title || `${task.category} Issue`}</h5>
                                                <span className={`ts-card-badge ${cfg.badge}`}>
                                                    <i className={`bi bi-${cfg.icon}`}></i> {task.status}
                                                </span>
                                                <span className="ts-card-id">{task.displayId || task.id}</span>
                                            </div>
                                            <p className="ts-card-desc">{task.description || "No description provided."}</p>
                                            <div className="ts-card-meta">
                                                <span className="ts-meta-chip">
                                                    <i className="bi bi-geo-alt-fill text-danger"></i>{task.location}
                                                </span>
                                                {task.date && (
                                                    <span className="ts-meta-chip">
                                                        <i className="bi bi-calendar3 text-primary"></i>{task.date}
                                                    </span>
                                                )}
                                                {task.citizenName && (
                                                    <span className="ts-meta-chip">
                                                        <i className="bi bi-person-fill text-indigo"></i>{task.citizenName}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* ── Right: actions ── */}
                                    <div className="ts-card-actions">
                                        {task.status === "Pending" && (
                                            <button className="ts-btn ts-btn-primary" onClick={() => handleStart(task)}>
                                                <i className="bi bi-play-circle-fill"></i> Start
                                            </button>
                                        )}
                                        {task.status === "In Progress" && (
                                            <button className="ts-btn ts-btn-success" onClick={() => openComplete(task)}>
                                                <i className="bi bi-check-circle-fill"></i> Complete
                                            </button>
                                        )}
                                        {isResolved && (
                                            <button className="ts-btn ts-btn-done" disabled>
                                                <i className="bi bi-check2-all"></i> Done
                                            </button>
                                        )}
                                        <button className="ts-btn ts-btn-outline" onClick={() => navigate('/staff/complaint-action', { state: { complaint: task } })}>
                                            <i className="bi bi-eye"></i> Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    }) : (
                        <div className="ts-empty">
                            <i className="bi bi-clipboard2-check ts-empty-icon"></i>
                            <h5 className="fw-bold text-dark mb-2">All clear!</h5>
                            <p className="text-muted mb-0">No tasks match your current filters.</p>
                        </div>
                    )}
                </div>

                {totalPages > 1 && (
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={changePage} />
                )}
            </div>

            {/* ── COMPLETION MODAL ────────────────────────── */}
            {reportingTask && (
                <div className="ts-modal-overlay">
                    <div className="ts-modal">

                        {/* head */}
                        <div className="ts-modal-head">
                            <div className="ts-modal-head-icon">
                                <i className="bi bi-clipboard-check-fill"></i>
                            </div>
                            <div>
                                <p className="ts-modal-head-title">Submit Work Report</p>
                                <p className="ts-modal-head-sub">{reportingTask.displayId || reportingTask.id} &bull; {reportingTask.category}</p>
                            </div>
                            <button className="ts-modal-close" onClick={() => setReportingTask(null)}>
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>

                        {/* body */}
                        <form onSubmit={handleReportSubmit}>
                            <div className="ts-modal-body">
                                <div>
                                    <label className="ts-field-label">Resolution Summary <span className="text-danger">*</span></label>
                                    <textarea
                                        className="ts-textarea"
                                        rows={3}
                                        placeholder="Describe the specific action taken to resolve this issue..."
                                        value={reportData.notes}
                                        onChange={e => setReportData({ ...reportData, notes: e.target.value })}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="ts-field-label">Proof of Completion <span className="text-danger">*</span></label>
                                    <div className={`ts-dropzone ${reportData.image ? "filled" : ""}`}>
                                        {reportData.image ? (
                                            <div className="ts-preview-wrap">
                                                <img src={reportData.image} alt="Upload Preview" className="ts-preview-img" />
                                                <button
                                                    type="button"
                                                    className="ts-remove-btn"
                                                    onClick={() => setReportData({ ...reportData, image: null, imageFile: null })}
                                                ><i className="bi bi-x-lg"></i></button>
                                            </div>
                                        ) : (
                                            <label style={{ cursor: "pointer", display: "block" }} className="mb-0">
                                                <i className="bi bi-cloud-arrow-up-fill" style={{ fontSize: "2.5rem", color: "#10b981", opacity: 0.5, display: "block", marginBottom: "10px" }}></i>
                                                <strong style={{ color: "#0f172a" }}>Click to upload photo</strong>
                                                <p className="text-muted small mt-1 mb-0">JPG, PNG — Drag &amp; drop or click</p>
                                                <input type="file" accept="image/*" className="d-none" onChange={handleImageChange} />
                                            </label>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="ts-modal-footer">
                                <button type="button" className="ts-btn ts-btn-action" onClick={() => setReportingTask(null)}>Cancel</button>
                                <button type="submit" className="ts-btn ts-btn-success" disabled={submitting}>
                                    {submitting
                                        ? <><span className="spinner-border spinner-border-sm"></span> Submitting...</>
                                        : <><i className="bi bi-check2-circle"></i> Resolve Task</>
                                    }
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StaffSchedule;

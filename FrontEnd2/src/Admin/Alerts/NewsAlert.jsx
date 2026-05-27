import React, { useState } from "react";
import { useComplaints } from "../../context/ComplaintContext";
import "./NewsAlert.css";

const categoryColors = {
  General: { badge: 'bg-soft-info text-info', icon: 'bi-newspaper' },
  Infrastructure: { badge: 'bg-soft-warning text-warning', icon: 'bi-building-gear' },
  Events: { badge: 'bg-soft-success text-success', icon: 'bi-calendar-event' },
  Technology: { badge: 'bg-soft-primary text-primary', icon: 'bi-cpu' },
  Health: { badge: 'bg-soft-danger text-danger', icon: 'bi-heart-pulse' }
};

const NewsAlert = () => {
  const { news, addNews, deleteNews, updateNews, requestConfirm } = useComplaints();

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    scheduledDate: '',
    category: 'General',
    link: '',
    image: ''
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setFormData({ ...formData, image: imageUrl });
    }
  };

  const handleEditClick = (item) => {
    setIsEditing(true);
    setEditId(item.id);
    setFormData({
      title: item.title,
      content: item.desc,
      scheduledDate: item.scheduledDate || '',
      category: item.category || 'General',
      link: item.link || '',
      image: item.image || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ title: '', content: '', scheduledDate: '', category: 'General', link: '', image: '' });
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.content) return;
    setSubmitting(true);
    try {
      if (isEditing) {
        await updateNews(editId, {
          title: formData.title,
          desc: formData.content,
          scheduledDate: formData.scheduledDate,
          category: formData.category,
          link: formData.link,
          image: formData.image || "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=800",
          date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + " (Edited)"
        });
        handleCancelEdit();
      } else {
        await addNews({
          title: formData.title,
          desc: formData.content,
          category: formData.category,
          link: formData.link,
          scheduledDate: formData.scheduledDate || new Date().toISOString().split('T')[0],
          image: formData.image || "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=800"
        });
        setFormData({ title: '', content: '', scheduledDate: '', category: 'General', link: '', image: '' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-fluid page-container animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h3 className="page-title">
            <i className="bi bi-newspaper me-2 text-primary"></i>
            City News Portal
          </h3>
          <p className="page-subtitle">Publish and manage official announcements and city news for citizens.</p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-soft-primary text-primary px-3 py-2" style={{ borderRadius: '20px', fontSize: '0.8rem' }}>
            <i className="bi bi-journals me-1"></i> {news.length} Articles
          </span>
        </div>
      </div>

      <div className="row g-4">
        {/* Compose Form */}
        <div className="col-xl-5 col-lg-6">
          <div className="dashboard-content-card p-4 h-100">
            <div className="d-flex align-items-center gap-3 mb-4 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
              <div className="rounded-circle d-flex align-items-center justify-content-center text-white"
                style={{ width: '42px', height: '42px', background: isEditing ? 'var(--success)' : 'var(--accent)', flexShrink: 0 }}>
                <i className={`bi ${isEditing ? 'bi-pencil-fill' : 'bi-megaphone-fill'}`}></i>
              </div>
              <div>
                <h6 className="fw-bold mb-0 text-dark">{isEditing ? 'Edit Article' : 'New Publication'}</h6>
                <small className="text-muted">Draft and publish city news to citizens</small>
              </div>
            </div>

            <form onSubmit={handlePublish} className="d-flex flex-column gap-3">
              {/* Category Selection */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Category</label>
                <div className="d-flex flex-wrap gap-2">
                  {Object.entries(categoryColors).map(([cat, cfg]) => (
                    <button
                      key={cat}
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold border ${formData.category === cat ? `${cfg.badge} border-current` : 'btn-light text-secondary border-light'}`}
                      style={{ fontSize: '0.75rem', padding: '4px 14px' }}
                      onClick={() => setFormData(prev => ({ ...prev, category: cat }))}
                    >
                      <i className={`bi ${cfg.icon} me-1`}></i>{cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Headline</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  placeholder="e.g. Municipal Infrastructure Update Q1 2025"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  style={{ borderRadius: '10px', padding: '0.65rem 1rem' }}
                />
              </div>

              {/* Date + Link (side by side) */}
              <div className="row g-2">
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Publish Date</label>
                  <input
                    type="date"
                    name="scheduledDate"
                    className="form-control"
                    value={formData.scheduledDate}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: '10px', padding: '0.65rem 1rem' }}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-muted small text-uppercase mb-2">External Link</label>
                  <input
                    type="url"
                    name="link"
                    className="form-control"
                    placeholder="https://..."
                    value={formData.link}
                    onChange={handleInputChange}
                    style={{ borderRadius: '10px', padding: '0.65rem 1rem' }}
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Cover Image</label>
                <div className="d-flex align-items-center gap-3">
                  {formData.image && (
                    <div className="position-relative flex-shrink-0">
                      <img
                        src={formData.image}
                        alt="Preview"
                        className="rounded-3"
                        style={{ width: '72px', height: '72px', objectFit: 'cover', border: '2px solid var(--border)' }}
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm position-absolute top-0 start-100 translate-middle rounded-circle"
                        onClick={() => setFormData({ ...formData, image: '' })}
                        style={{ width: '20px', height: '20px', padding: 0, fontSize: '0.6rem', lineHeight: 1 }}
                      >✕</button>
                    </div>
                  )}
                  <div className="flex-grow-1">
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control"
                      onChange={handleImageUpload}
                      style={{ borderRadius: '10px' }}
                    />
                    <small className="text-muted mt-1 d-block">JPG, PNG — Default image used if none selected</small>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div>
                <label className="form-label fw-semibold text-muted small text-uppercase mb-2">Article Content</label>
                <textarea
                  name="content"
                  rows="5"
                  className="form-control"
                  placeholder="Write the full announcement for citizens..."
                  value={formData.content}
                  onChange={handleInputChange}
                  required
                  style={{ borderRadius: '10px', padding: '0.65rem 1rem', resize: 'vertical' }}
                />
              </div>

              {/* Submit */}
              <div className="d-flex gap-2 pt-2">
                {isEditing && (
                  <button type="button" className="btn btn-light flex-grow-1 rounded-3" onClick={handleCancelEdit}>
                    <i className="bi bi-x me-1"></i> Cancel
                  </button>
                )}
                <button type="submit" className="btn btn-primary flex-grow-1 rounded-3 shadow-sm" disabled={submitting}>
                  {submitting ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Publishing...</>
                  ) : (
                    <><i className={`bi ${isEditing ? 'bi-check-circle-fill' : 'bi-megaphone-fill'} me-2`}></i>
                      {isEditing ? 'Update Article' : 'Publish News'}</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* News Article Feed */}
        <div className="col-xl-7 col-lg-6">
          <div className="dashboard-content-card p-0 h-100 overflow-hidden">
            <div className="px-4 py-3 d-flex justify-content-between align-items-center" style={{ borderBottom: '1px solid var(--border)' }}>
              <h6 className="fw-bold mb-0">
                <i className="bi bi-clock-history me-2 text-primary"></i>
                Published Articles
              </h6>
              <small className="text-muted">{news.length} total</small>
            </div>

            <div style={{ maxHeight: '560px', overflowY: 'auto', padding: '1rem' }} className="d-flex flex-column gap-3">
              {news.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-newspaper fs-1 d-block mb-3 opacity-25"></i>
                  <p className="mb-0 fw-medium">No articles published yet</p>
                  <small>Use the form to draft and publish your first city news article.</small>
                </div>
              ) : (
                news.map((item) => {
                  const cat = categoryColors[item.category] || categoryColors.General;
                  return (
                    <div key={item.id}
                      className={`p-0 rounded-3 overflow-hidden ${editId === item.id ? 'ring-active' : ''}`}
                      style={{ border: '1.5px solid var(--border)', background: 'var(--card-bg)', transition: 'all 0.2s' }}
                    >
                      {/* Card Image Row */}
                      {item.image && (
                        <div style={{ height: '120px', overflow: 'hidden' }}>
                          <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      )}
                      <div className="p-3">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <span className={`badge rounded-pill px-3 ${cat.badge}`}>
                            <i className={`bi ${cat.icon} me-1`}></i>{item.category || 'General'}
                          </span>
                          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                            <i className="bi bi-calendar-event me-1"></i>{item.date}
                          </span>
                        </div>
                        <p className="fw-bold text-dark mb-1" style={{ lineHeight: '1.3' }}>{item.title}</p>
                        <p className="text-muted small mb-3" style={{ lineHeight: '1.55', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {item.desc}
                        </p>
                        <div className="d-flex gap-2 pt-2" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                          <button
                            className="btn btn-sm btn-outline-primary rounded-3 d-flex align-items-center gap-1"
                            onClick={() => handleEditClick(item)}
                          >
                            <i className="bi bi-pencil-fill"></i> Edit
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger rounded-3 d-flex align-items-center gap-1"
                            disabled={deletingId === item.id}
                            onClick={() => {
                              requestConfirm("retract this story?", async () => {
                                setDeletingId(item.id);
                                try {
                                  await deleteNews(item.id);
                                  if (editId === item.id) handleCancelEdit();
                                } finally {
                                  setDeletingId(null);
                                }
                              });
                            }}
                          >
                            {deletingId === item.id
                              ? <><span className="spinner-border spinner-border-sm"></span> Retracting...</>
                              : <><i className="bi bi-trash3"></i> Retract</>}
                          </button>
                          {item.link && (
                            <a href={item.link} target="_blank" rel="noreferrer" className="btn btn-sm btn-light rounded-3 ms-auto">
                              <i className="bi bi-box-arrow-up-right me-1"></i>View
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsAlert;

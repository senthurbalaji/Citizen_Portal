import React from 'react';
import { useComplaints } from '../context/ComplaintContext';
import { useNavigate } from 'react-router-dom';
import './NewsWidget.css';

const NewsWidget = () => {
    const { news } = useComplaints();
    const navigate = useNavigate();

    // Show only the top 3 most recent news items
    const recentNews = news.slice(0, 3);

    return (
        <div className="cdb-card h-100">
            <div className="cdb-card-header mb-3">
                <div className="cdb-card-title">
                    <i className="bi bi-newspaper me-2" style={{ color: '#F59E0B' }}></i>
                    Latest City News
                </div>
                <button className="cdb-view-all border-0" onClick={() => navigate('/citizen/news')}>
                    View All
                </button>
            </div>

            <div className="news-widget-content">
                {recentNews.length > 0 ? (
                    <div className="d-flex flex-column gap-3">
                        {recentNews.map((item) => (
                            <div key={item.id} className="news-widget-item d-flex gap-3 align-items-center p-3 rounded-4" style={{ background: '#F8FAFF', border: '1px solid #EEF2FF', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => navigate('/citizen/news')}>
                                {item.image ? (
                                    <div className="news-widget-img" style={{ width: '80px', height: '80px', borderRadius: '12px', background: `url(${item.image}) center/cover`, flexShrink: 0 }}></div>
                                ) : (
                                    <div className="news-widget-img d-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px', borderRadius: '12px', background: '#DBEAFE', color: '#3B82F6', flexShrink: 0, fontSize: '1.5rem' }}>
                                        <i className="bi bi-image"></i>
                                    </div>
                                )}
                                <div className="flex-grow-1 min-w-0">
                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                        <span className="badge" style={{ background: 'rgba(59,130,246,0.1)', color: '#3B82F6', fontSize: '0.65rem', fontWeight: 800, padding: '4px 8px' }}>{item.category || 'General'}</span>
                                        <span style={{ fontSize: '0.7rem', color: '#94A3B8', fontWeight: 600 }}>{item.date}</span>
                                    </div>
                                    <h6 className="mb-1 text-truncate" style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0D1B3E' }}>{item.title}</h6>
                                    <p className="mb-0 text-truncate" style={{ fontSize: '0.8rem', color: '#64748B' }}>{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="cdb-empty-state">
                        <div className="cdb-empty-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.08)', color: '#F59E0B' }}>
                            <i className="bi bi-newspaper"></i>
                        </div>
                        <h6 className="cdb-empty-title">No Local News</h6>
                        <p className="cdb-empty-text mb-0">Check back later for official announcements, community events, and updates from your municipality.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NewsWidget;

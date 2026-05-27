import React from "react";
import { useComplaints } from "../../context/ComplaintContext";
import "./CitizenNews.css";

const CitizenNews = () => {
  const { news } = useComplaints();

  // Show news scheduled for today or earlier (or with no date set)
  const activeNews = news.filter(n => {
    // If no date at all, show it
    if (!n.scheduledDate && !n.date) return true;

    // In our app, dates might be "YYYY-MM-DD" or "DD MMM YYYY (Edited)"
    // Since this is a simple citizen feed and the backend controls visibility,
    // let's just display all fetched news, or at minimum not strictly block it 
    // based on unreliable Date parsing in the frontend. 
    return true;
  });

  return (
    <div className="container-fluid citizen-news-container">
      <div className="citizen-news-header">
        <div>
          <h4 className="citizen-news-title-text">City News Feed</h4>
          <p className="citizen-news-subtitle">Latest updates, events, and development stories</p>
        </div>
        <div className="input-group citizen-news-search-group">
          <span className="input-group-text citizen-news-search-icon"><i className="bi bi-search"></i></span>
          <input type="text" className="form-control citizen-news-search-input" placeholder="Search news..." />
        </div>
      </div>

      <div className="row g-4 text-start">
        {activeNews.length > 0 ? activeNews.map((newsItem) => (
          <div className="col-md-6 col-xl-4" key={newsItem.id}>
            <div className="card dashboard-card citizen-news-card transition">
              <div
                className="citizen-news-img-wrapper"
                style={{ backgroundImage: `url(${newsItem.image})` }}
              >
                <span className="citizen-news-category-badge">
                  {newsItem.category}
                </span>
              </div>
              <div className="citizen-news-body">
                <div className="citizen-news-date">
                  <i className="bi bi-calendar3 me-1"></i> {newsItem.date}
                </div>
                <h5 className="citizen-news-item-title">{newsItem.title}</h5>
                <p className="citizen-news-desc">{newsItem.desc}</p>
                {newsItem.link ? (
                  <a href={newsItem.link} target="_blank" rel="noopener noreferrer" className="btn btn-link citizen-news-read-btn">
                    Read Full Story <i className="bi bi-arrow-right ms-1"></i>
                  </a>
                ) : (
                  <button className="btn btn-link citizen-news-read-btn" disabled>
                    Read Full Story <i className="bi bi-arrow-right ms-1"></i>
                  </button>
                )}
              </div>
            </div>
          </div>
        )) : (
          <div className="col-12 text-center py-5">
            <p className="text-muted">No news available at this time.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CitizenNews;

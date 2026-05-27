import { useParams, useNavigate } from "react-router-dom";
import { useComplaints } from "../../context/ComplaintContext";
import "./AssignStaff.css";

const AssignStaff = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { complaints, staff, assignReport } = useComplaints();

  const report = complaints.find(c => c.id === id);

  const handleAssign = (staffName) => {
    assignReport(id, staffName);
    navigate("/admin/complaints");
  };

  if (!report) return <div className="p-5 text-center">Report not found</div>;

  return (
    <div className="container-fluid admin-assignstaff-container">
      <div className="admin-assignstaff-header text-start mb-4">
        <h4 className="admin-assignstaff-title">
          <i className="bi bi-person-plus-fill me-2"></i>
          Assign Report #{id}
        </h4>
        <p className="text-muted small">Select a staff member to handle this {report.category} issue.</p>
      </div>

      <div className="admin-assignstaff-card">
        <div className="row g-3 text-start">
          {staff.map((s) => (
            <div key={s.id} className="col-12">
              <div className="admin-assignstaff-item">
                <div className="d-flex align-items-center">
                  <div className="admin-assignstaff-avatar me-3">
                    {s.name.charAt(0)}
                  </div>
                  <div>
                    <span className="admin-assignstaff-name">{s.name}</span>
                    <div className="admin-assignstaff-dept small text-muted">{s.department}</div>
                    <div className="admin-assignstaff-workload mt-1">
                      Current Capacity: {s.workload} active tasks
                    </div>
                  </div>
                </div>

                <button
                  className="btn btn-primary admin-assignstaff-btn ripple"
                  onClick={() => handleAssign(s.id)}
                >
                  <i className="bi bi-person-check-fill me-1"></i>
                  Delegate Task
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssignStaff;

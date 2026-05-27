import { Outlet } from "react-router-dom";
import StaffSidebar from "./StaffSidebar";
import StaffTopbar from "./StaffTopbar";

import "./StaffLayout.css";

const StaffLayout = () => {
  return (
    <div className="staff-layout-container">
      <StaffSidebar />

      <div className="staff-main-wrapper">
        <StaffTopbar />

        <main className="staff-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StaffLayout;

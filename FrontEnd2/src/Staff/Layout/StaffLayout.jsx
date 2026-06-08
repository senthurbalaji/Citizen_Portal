import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import StaffSidebar from "./StaffSidebar";
import StaffTopbar from "./StaffTopbar";

import "./StaffLayout.css";

const StaffLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="staff-layout-container">
      <StaffSidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      <div className="staff-main-wrapper">
        <StaffTopbar toggleSidebar={toggleSidebar} />

        <main className="staff-main-content">
          <Outlet />
        </main>
      </div>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="d-lg-none position-fixed top-0 start-0 w-100 h-100 bg-dark opacity-50"
          style={{ zIndex: 1040 }}
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default StaffLayout;

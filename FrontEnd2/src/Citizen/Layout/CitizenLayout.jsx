import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import CitizenSidebar from "./CitizenSidebar"; // Ensure this file exists in the same folder
import CitizenTopbar from "./CitizenTopbar";
import "./CitizenLayout.css";

const CitizenLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="citizen-layout-container">
      <CitizenSidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      <div className="citizen-main-wrapper">
        <CitizenTopbar toggleSidebar={toggleSidebar} />

        <main className="citizen-main-content">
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

export default CitizenLayout;

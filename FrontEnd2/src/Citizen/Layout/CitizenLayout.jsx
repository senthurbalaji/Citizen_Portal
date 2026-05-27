import { Outlet } from "react-router-dom";
import CitizenSidebar from "./CitizenSidebar"; // Ensure this file exists in the same folder
import CitizenTopbar from "./CitizenTopbar";
import "./CitizenLayout.css";

const CitizenLayout = () => {
  return (
    <div className="citizen-layout-container">
      <CitizenSidebar />

      <div className="citizen-main-wrapper">
        <CitizenTopbar />

        <main className="citizen-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default CitizenLayout;

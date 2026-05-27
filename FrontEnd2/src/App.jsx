import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

/* PUBLIC PAGES */
import Welcome from "./Pages/WelcomeLogin";
import Login from "./Pages/Login";
import Signup from "./Pages/Signup";

/* ADMIN LAYOUT */
import AdminLayout from "./Admin/Layout/AdminLayout";

/* DASHBOARD */
import AdminDashboard from "./Admin/Dashboard/AdminDashboard";
import AdminProfile from "./Admin/Profile/AdminProfile";

/* USER MANAGEMENT */
import CreateStaff from "./Admin/UserManagement/CreateStaff";
import StaffList from "./Admin/UserManagement/StaffList";
import CitizenList from "./Admin/UserManagement/CitizenList";
import CitizenDetail from "./Admin/UserManagement/CitizenDetail";

/* COMPLAINT CONTROL */
import AllComplaints from "./Admin/ComplaintControl/AllComplaints";
import AssignStaff from "./Admin/ComplaintControl/AssignStaff";

/* UTILITY CONTROL */
import ManageBookings from "./Admin/UtilityControl/ManageBookings";
import AssignBooking from "./Admin/UtilityControl/AssignBooking";
/* DEPARTMENT */


import EmergencyAlert from "./Admin/Department/EmergencyAlert";
import ScheduleAlert from "./Admin/Department/ScheduleAlert";

/* ALERTS */
import SendAlert from "./Admin/Alerts/SendAlert";
import NewsAlert from "./Admin/Alerts/NewsAlert";
import StaffLayout from "./Staff/Layout/StaffLayout";
import StaffDashboard from "./Staff/Dashboard/StaffDashboard";
import AssignedComplaints from "./Staff/Complaints/AssignedComplaints";
import ComplaintAction from "./Staff/Complaints/ComplaintAction";
import StaffProfile from "./Staff/Profile/StaffProfile";
import StaffSchedule from "./Staff/Schedule/StaffSchedule";
import StaffHistory from "./Staff/History/StaffHistory";
import StaffUtility from "./Staff/Utility/StaffUtility";
import ForgotPassword from "./Pages/ForgotPassword";

import ProtectedRoute from "./Components/ProtectedRoute";
import GlobalToast from "./Components/GlobalToast";

// Staff
import CitizenDashboard from "./Citizen/Dashboard/CitizenDashboard";
import RaiseComplaint from "./Citizen/Complaints/RaiseComplaint";
import MyComplaints from "./Citizen/Complaints/MyComplaints";
import UtilityServices from "./Citizen/Services/UtilityServices";
import ServiceHistory from "./Citizen/Services/ServiceHistory";
import CitizenAlerts from "./Citizen/Alerts/CitizenAlerts";
import CitizenNews from "./Citizen/Alerts/CitizenNews";
import CitizenProfile from "./Citizen/Profile/CitizenProfile";
import CitizenLayout from "./Citizen/Layout/CitizenLayout";

import { ComplaintProvider } from "./context/ComplaintContext";

import AboutUs from "./Pages/AboutUs";
import PrivacyPolicy from "./Pages/PrivacyPolicy";
import TermsAndConditions from "./Pages/TermsAndConditions";

function App() {
  console.log("App Rendering...");
  return (
    <ComplaintProvider>
      <BrowserRouter>
        <GlobalToast />
        <Routes>
          <Route path="/" element={<Navigate to="/WelcomeLogin" replace />} />
          {/* ================= PUBLIC ================= */}
          <Route path="/WelcomeLogin" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/admin-login" element={<Login />} />
          <Route path="/forgot-page" element={<ForgotPassword />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsAndConditions />} />


          {/* ================= ADMIN ================= */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>

              {/* DASHBOARD */}
              <Route path="dashboard" element={<AdminDashboard />} />

              {/* USER MANAGEMENT */}
              <Route path="users/create" element={<CreateStaff />} />
              <Route path="users/staff" element={<StaffList />} />
              <Route path="users/citizens" element={<CitizenList />} />
              <Route path="users/citizens/:id" element={<CitizenDetail />} />

              {/* COMPLAINT CONTROL */}
              <Route path="complaints" element={<AllComplaints />} />
              <Route path="complaints/assign/:id" element={<AssignStaff />} />

              {/* UTILITY CONTROL */}
              <Route path="services/bookings" element={<ManageBookings />} />
              <Route path="services/assign/:id" element={<AssignBooking />} />

              {/* DEPARTMENT */}
              <Route path="department/emergency" element={<EmergencyAlert />} />
              <Route path="department/schedule" element={<ScheduleAlert />} />

              {/* ALERTS */}
              <Route path="alerts/send" element={<SendAlert />} />
              <Route path="alerts/news" element={<NewsAlert />} />
              <Route path="profile" element={<AdminProfile />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['staff']} />}>
            <Route path="/staff" element={<StaffLayout />}>
              <Route path="dashboard" element={<StaffDashboard />} />
              <Route path="complaint-action" element={<ComplaintAction />} />
              <Route path="alerts" element={<CitizenAlerts />} />
              <Route path="news" element={<CitizenNews />} />
              <Route path="schedule" element={<StaffSchedule />} />
              <Route path="history" element={<StaffHistory />} />
              <Route path="services" element={<StaffUtility />} />
              <Route path="profile" element={<StaffProfile />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['citizen']} />}>
            <Route path="/citizen" element={<CitizenLayout />}>
              <Route path="dashboard" element={<CitizenDashboard />} />
              <Route path="raise-complaint" element={<RaiseComplaint />} />
              <Route path="my-complaints" element={<MyComplaints />} />
              <Route path="services" element={<UtilityServices />} />
              <Route path="service-history" element={<ServiceHistory />} />
              <Route path="alerts" element={<CitizenAlerts />} />
              <Route path="news" element={<CitizenNews />} />
              <Route path="profile" element={<CitizenProfile />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </ComplaintProvider>
  );
}

export default App;

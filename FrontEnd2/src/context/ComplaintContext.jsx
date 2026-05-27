
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authApi, complaintApi, alertApi, utilityApi, paymentApi } from '../api/api';

export const ComplaintContext = createContext();

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState([]);
  const [staff, setStaff] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [activeCitizenId, setActiveCitizenId] = useState(null);
  const [formatComplaintRef, setFormatComplaintRef] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [alerts, setAlerts] = useState([]);
  const [readAlerts, setReadAlerts] = useState(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        const savedRead = localStorage.getItem(`readAlerts_${user.id || user.email}`);
        return savedRead ? JSON.parse(savedRead) : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [news, setNews] = useState([]);
  const [bookings, setBookings] = useState([]);
  /* Global UI State */
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    message: '',
    onConfirm: null,
    isDanger: true
  });

  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'info' }), 3000);
  };

  const requestConfirm = (message, onConfirmCallback, isDanger = true) => {
    setConfirmDialog({
      isOpen: true,
      message,
      onConfirm: onConfirmCallback,
      isDanger
    });
  };

  const closeConfirm = () => {
    setConfirmDialog(prev => ({ ...prev, isOpen: false }));
  };

  /* API Data Fetching */
  const fetchData = async () => {
    try {
      const [complaintsRes, alertsRes, bookingsRes, newsRes, staffRes, citizensRes] = await Promise.all([
        complaintApi.get('/api/complaints').catch(err => ({ data: [] })),
        alertApi.get('/api/alerts').catch(err => ({ data: [] })),
        utilityApi.get('/api/bookings').catch(err => ({ data: [] })),
        alertApi.get('/api/alerts/news').catch(err => ({ data: [] })),
        authApi.get('/api/auth/users/STAFF').catch(err => ({ data: [] })),
        authApi.get('/api/auth/users/CITIZEN').catch(err => ({ data: [] }))
      ]);

      const complaintsData = complaintsRes?.data || [];
      const alertsData = alertsRes?.data?.value || alertsRes?.data || [];
      const bookingsData = bookingsRes?.data || [];
      const newsData = newsRes?.data?.value || newsRes?.data || [];
      const staffList = staffRes?.data || [];
      const citizenListRaw = citizensRes?.data || [];

      // Map the backend 'active' flag to the frontend 'restricted' flag for citizens
      const citizenList = citizenListRaw.map(c => ({
        ...c,
        restricted: !c.active
      }));

      setStaff(staffList);
      setCitizens(citizenList);

      // Helper to format a single complaint
      const formatComplaint = (c, sList = staffList, cList = citizenList) => {
        const citizen = c.citizenId ? cList.find(cit => cit.id?.toString() === c.citizenId?.toString()) : null;
        const staffMember = sList.find(s => s.id?.toString() === c.assignedStaffId?.toString());

        // Handle image URL construction
        let imgUrl = c.evidenceUrl || c.image;
        if (imgUrl && !imgUrl.startsWith('http') && !imgUrl.startsWith('data:')) {
          let normalizedPath = imgUrl.replace(/\\/g, '/');
          if (!normalizedPath.startsWith('uploads/') && !normalizedPath.startsWith('/uploads/')) {
            normalizedPath = `uploads/${normalizedPath}`;
          }
          imgUrl = `http://localhost:8084/${normalizedPath.startsWith('/') ? normalizedPath.substring(1) : normalizedPath}`;
        }

        // Handle completion image URL construction
        let compImgUrl = c.completionImage;
        if (compImgUrl && !compImgUrl.startsWith('http') && !compImgUrl.startsWith('data:')) {
          let normalizedCompPath = compImgUrl.replace(/\\/g, '/');
          if (!normalizedCompPath.startsWith('uploads/') && !normalizedCompPath.startsWith('/uploads/')) {
            normalizedCompPath = `uploads/${normalizedCompPath}`;
          }
          compImgUrl = `http://localhost:8084/${normalizedCompPath.startsWith('/') ? normalizedCompPath.substring(1) : normalizedCompPath}`;
        }

        return {
          ...c,
          image: imgUrl,
          completionImage: compImgUrl,
          citizenName: c.citizenName || citizen?.name || `Citizen ${c.citizenId || 'Unknown'}`,
          citizenPhone: c.citizenPhone || citizen?.mobileNumber || "N/A",
          displayId: c.id && c.id.toString().length > 10 ? `#${c.id.toString().slice(-6).toUpperCase()}` : `#${c.id}`,
          assignedTo: staffMember ? staffMember.name : (c.assignedStaffId || c.assignedTo),
          date: c.createdAt ? c.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
          status: (c.status === 'PENDING' ? 'Pending' :
            c.status === 'IN_PROGRESS' ? 'In Progress' :
              c.status === 'RESOLVED' ? 'Resolved' :
                c.status === 'REJECTED' ? 'Rejected' :
                  c.status)
        };
      };

      const formattedComplaints = complaintsData.map(c => formatComplaint(c, staffList, citizenList));
      setComplaints(formattedComplaints);

      setFormatComplaintRef(() => formatComplaint);

      const formattedBookings = bookingsData.map(b => ({
        ...b,
        service: b.serviceName || b.service,
        date: b.preferredDate || b.date,
        time: b.timeSlot || b.time,
        location: b.serviceLocation || b.location
      }));
      setBookings(formattedBookings);

      const processedAlerts = alertsData.map(a => {
        if (!a) return null;
        return {
          ...a,
          desc: a.message,
          date: a.scheduledDate || a.date || new Date().toISOString().split('T')[0]
        };
      }).filter(Boolean).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

      const filteredAlerts = processedAlerts.filter(a => {
        // Ensure NEWS type items never show in Alerts feed
        const isNews = a.type === 'news' || a.type === 'NEWS' || a.type?.toUpperCase() === 'NEWS' || (a.category && a.category.toUpperCase() === 'NEWS');
        if (isNews) return false;

        if (a.targetRole === 'ALL' || a.targetRole === 'all') return true;

        if (!currentUser) return a.targetRole === 'CITIZEN';
        if (currentUser.role === 'admin') return true;
        if (currentUser.role === 'staff') return a.targetRole === 'STAFF' || a.targetRole === 'CITIZEN';
        return a.targetRole === 'CITIZEN';
      }).map(a => ({
        ...a,
        type: (a.type === 'Emergency' || a.type === 'danger') ? 'danger' :
          (a.type === 'warning' || a.type === 'Maintenance') ? 'warning' : 'info'
      }));

      setAlerts(filteredAlerts);

      const formattedNews = newsData.map(n => {
        if (!n) return null;
        return {
          ...n,
          desc: n.message || n.content,
          date: n.scheduledDate || n.date || new Date().toISOString().split('T')[0]
        };
      }).filter(Boolean).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

      setNews(formattedNews);

    } catch (error) {
      console.error("Critical error in fetchData:", error);
      showToast("Data loading failed. Please refresh.", "error");
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentUser?.id]);

  useEffect(() => {
    if (currentUser) {
      const userId = currentUser.id || currentUser.email;
      const savedRead = localStorage.getItem(`readAlerts_${userId}`);
      setReadAlerts(savedRead ? JSON.parse(savedRead) : []);
    } else {
      setReadAlerts([]);
    }
  }, [currentUser?.id, currentUser?.email]);

  const fetchAlerts = async () => {
    try {
      const [alertsRes, newsRes] = await Promise.all([
        alertApi.get('/api/alerts').catch(() => ({ data: [] })),
        alertApi.get('/api/alerts/news').catch(() => ({ data: [] }))
      ]);

      const alertsData = alertsRes?.data?.value || alertsRes?.data || [];
      const newsData = newsRes?.data?.value || newsRes?.data || [];

      const processedAlerts = alertsData.map(a => {
        if (!a) return null;
        return {
          ...a,
          desc: a.message,
          date: a.scheduledDate || a.date || new Date().toISOString().split('T')[0]
        };
      }).filter(Boolean).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

      const filteredAlerts = processedAlerts.filter(a => {
        // Ensure NEWS type items never show in Alerts feed
        const isNews = a.type === 'news' || a.type === 'NEWS' || a.type?.toUpperCase() === 'NEWS' || (a.category && a.category.toUpperCase() === 'NEWS');
        if (isNews) return false;

        const target = a.targetRole?.toUpperCase() || 'ALL';
        if (target === 'ALL') return true;
        if (!currentUser) return target === 'CITIZEN';
        if (currentUser.role === 'admin') return true;
        if (currentUser.role === 'staff') return target === 'STAFF' || target === 'CITIZEN';
        return target === 'CITIZEN';
      }).map(a => ({
        ...a,
        type: (a.type === 'Emergency' || a.type === 'danger') ? 'danger' :
          (a.type === 'warning' || a.type === 'Maintenance') ? 'warning' : 'info'
      }));

      setAlerts(prev => {
        if (prev.length > 0 && filteredAlerts.length > 0) {
          const newAlerts = filteredAlerts.filter(a => !prev.some(p => p.id === a.id));
          if (newAlerts.length > 0) {
            showToast(`New Alert: ${newAlerts[0].title || 'Notification'}`, newAlerts[0].type || 'info');
          }
        }
        return filteredAlerts;
      });

      const formattedNews = newsData.map(n => {
        if (!n) return null;
        return {
          ...n,
          desc: n.message || n.content,
          date: n.scheduledDate || n.date || new Date().toISOString().split('T')[0]
        };
      }).filter(Boolean).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

      setNews(formattedNews);
    } catch (err) {
      // Silent fail for polling — don't show toast on background refresh
      console.warn('Alert poll failed:', err);
    }
  };

  useEffect(() => {
    if (!currentUser) return; // Only poll when logged in
    const interval = setInterval(fetchAlerts, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, [currentUser?.id]);

  const updateCitizen = async (id, updates) => {
    try {
      const response = await authApi.put(`/api/auth/users/${id}`, updates);
      setCitizens(prev => prev.map(c => c.id === id ? { ...c, ...response.data } : c));
      showToast("Profile updated successfully.", "success");
    } catch (error) {
      console.error("Error updating citizen:", error);
      showToast("Failed to update profile.", "error");
    }
  };

  const registerCitizen = async (citizenData) => {
    try {
      const response = await authApi.post('/api/auth/register', citizenData);
      showToast("Registration successful! Please login.", "success");
      return response.data;
    } catch (error) {
      console.error("Registration error:", error);
      let msg = "Registration failed";

      if (error.response) {
        // Server responded with a status code
        if (error.response.data) {
          if (typeof error.response.data === 'string') {
            msg = error.response.data; // Plain text error
          } else if (error.response.data.message) {
            msg = error.response.data.message; // JSON ErrorDetails
          }
        } else {
          msg = `Server Error: ${error.response.status}`;
        }
      } else if (error.request) {
        // Request made but no response received
        msg = "No response from server. Check backend connection.";
      } else {
        // Something happened in setting up the request
        msg = error.message;
      }

      showToast(msg, "error");
      throw error;
    }
  };


  /* Alert Logic */

  const markAsRead = (id) => {
    if (!readAlerts.includes(id)) {
      const updated = [...readAlerts, id];
      setReadAlerts(updated);
      const userId = currentUser ? (currentUser.id || currentUser.email) : 'anonymous';
      localStorage.setItem(`readAlerts_${userId}`, JSON.stringify(updated));
      showToast("Alert marked as read", "success");
    }
  };

  const addAlert = async (newAlert) => {
    try {
      // Backend Alert Model: { title, message, targetRole, type, department, priority, category, link }
      const payload = {
        title: newAlert.title || "Emergency Alert",
        message: newAlert.message,
        targetRole: newAlert.targetRole || "ALL",
        type: newAlert.type || "Emergency",
        priority: newAlert.priority || "High",
        department: newAlert.department || "General",
        category: newAlert.category || "Alert",
        link: newAlert.link || ""
      };

      const response = await alertApi.post('/api/alerts', payload);
      const formattedAlert = {
        ...response.data,
        desc: response.data.message,
        date: response.data.scheduledDate || new Date().toISOString().split('T')[0],
        type: response.data.type === 'Emergency' || response.data.type === 'danger' ? 'danger' : (response.data.type?.toLowerCase() || 'info')
      };
      setAlerts([formattedAlert, ...alerts]);
      showToast("Emergency alert dispatched successfully.", "success");
    } catch (error) {
      console.error("Error creating alert:", error);
      showToast("Failed to create alert. Is the Alert Service running?", "error");
      throw error; // Re-throw so SendAlert.jsx can handle it
    }
  };

  const updateAlert = async (id, updates) => {
    try {
      // Mapping frontend state to Backend Alert Model ({ title, message, targetRole, type, department, priority, category, link })
      const payload = {
        title: updates.title,
        message: updates.message || updates.desc, // Map message/desc back to message
        targetRole: updates.targetRole || "ALL",
        type: updates.type || "Emergency",
        priority: updates.priority || "High",
        department: updates.department || "General",
        category: updates.category || "Alert",
        link: updates.link || ""
      };

      const response = await alertApi.put(`/api/alerts/${id}`, payload);

      const formattedUpdate = {
        ...response.data,
        desc: response.data.message,
        date: response.data.scheduledDate || new Date().toISOString().split('T')[0],
        type: response.data.type === 'Emergency' || response.data.type === 'danger' ? 'danger' : (response.data.type?.toLowerCase() || 'info')
      };

      setAlerts(prev => prev.map(a => (a.id === id ? formattedUpdate : a)));
      showToast("Alert updated successfully.", "success");
    } catch (error) {
      console.error("Error updating alert:", error);
      showToast("Failed to update alert", "error");
      throw error;
    }
  };

  const deleteAlert = async (id) => {
    // Optimistic delete: remove from UI immediately
    const previousAlerts = [...alerts];
    setAlerts(prev => prev.filter(a => a.id !== id));
    showToast("Alert retracted successfully.", "success");

    try {
      await alertApi.delete(`/api/alerts/${id}`);
    } catch (error) {
      console.error("Error deleting alert from backend:", error);
      // Rollback on failure
      setAlerts(previousAlerts);
      showToast("Failed to retract alert from server. Changes reverted.", "error");
      throw error;
    }
  };

  /* News Logic */
  /* News Data */

  const addNews = async (newsItem) => {
    try {
      // Backend expects Alert object with type="NEWS"
      const payload = {
        title: newsItem.title,
        message: newsItem.desc, // Map desc to message
        targetRole: "CITIZEN",
        type: "NEWS",
        department: "Public Relations",
        category: newsItem.category || "General",
        link: newsItem.link || "",
        image: newsItem.image || "",
        scheduledDate: newsItem.scheduledDate || new Date().toISOString().split('T')[0]
      };

      const response = await alertApi.post('/api/alerts', payload);

      const formattedNews = {
        ...response.data,
        desc: response.data.message,
        date: response.data.scheduledDate || response.data.date || new Date().toISOString().split('T')[0]
      };

      setNews([formattedNews, ...news]);
      showToast("News scheduled for publication.", "success");
    } catch (error) {
      console.error("Error adding news:", error);
      showToast("Failed to add news", "error");
    }
  };

  const updateNews = async (id, updates) => {
    try {
      const payload = {
        title: updates.title,
        message: updates.desc || updates.message, // Map desc to message
        category: updates.category,
        link: updates.link,
        image: updates.image,
        scheduledDate: updates.scheduledDate,
        type: "NEWS"
      };

      const response = await alertApi.put(`/api/alerts/${id}`, payload);

      const formattedUpdate = {
        ...response.data,
        desc: response.data.message,
        date: response.data.scheduledDate || response.data.date || new Date().toISOString().split('T')[0]
      };

      setNews(prev => prev.map(n => n.id === id ? formattedUpdate : n));
      showToast("News updated successfully.", "success");
    } catch (error) {
      console.error("Error updating news:", error);
      showToast("Failed to update news", "error");
    }
  };

  const deleteNews = async (id) => {
    // Optimistic delete — remove from UI immediately
    const previousNews = [...news];
    setNews(prev => prev.filter(n => n.id !== id));
    showToast("News retracted successfully.", "success");
    try {
      await alertApi.delete(`/api/alerts/${id}`);
    } catch (error) {
      console.error("Error deleting news from backend:", error);
      // Restore the item if backend fails
      setNews(previousNews);
      showToast("Failed to retract news from server. Changes reverted.", "error");
    }
  };

  /* Complaints Actions */
  const addComplaint = async (newComplaint) => {
    try {
      console.log("Submitting complaint with data:", newComplaint);
      const formData = new FormData();
      formData.append("title", `${newComplaint.category} Issue`);
      formData.append("description", newComplaint.description);
      formData.append("category", newComplaint.category);
      formData.append("location", newComplaint.location);
      formData.append("citizenId", activeCitizenId || currentUser?.id || "C999");

      if (newComplaint.imageFile) {
        console.log("Attaching image file:", newComplaint.imageFile.name);
        formData.append("image", newComplaint.imageFile);
      } else {
        console.warn("No image file found in newComplaint");
      }

      const response = await complaintApi.post('/api/complaints', formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      console.log("Complaint submission response:", response.data);
      const formatted = formatComplaintRef ? formatComplaintRef(response.data, staff, citizens) : response.data;
      setComplaints([formatted, ...complaints]);
      showToast("Complaint submitted successfully.", "success");
      return formatted;
    } catch (error) {
      console.error("Error submitting complaint:", error);
      showToast("Failed to submit complaint. Backend error.", "error");
      throw error;
    }
  };

  const updateComplaint = async (id, status) => {
    try {
      // Backend expects: PUT /api/complaints/{id}/status/{status}
      const formattedStatus = status === 'In Progress' ? 'IN_PROGRESS' : status.toUpperCase();
      const response = await complaintApi.put(`/api/complaints/${id}/status/${formattedStatus}`);
      const formatted = formatComplaintRef ? formatComplaintRef(response.data, staff, citizens) : response.data;
      setComplaints(prev => prev.map(c => c.id === id ? formatted : c));
      showToast(`Complaint status updated to ${status}`, "success");
    } catch (error) {
      console.error("Error updating status:", error);
      showToast("Failed to update status", "error");
    }
  };

  const resolveComplaint = async (id, notes, imageFile) => {
    try {
      const formData = new FormData();
      formData.append("notes", notes);
      if (imageFile) {
        formData.append("image", imageFile); // This assumes imageFile is a File object
      }

      const response = await complaintApi.put(`/api/complaints/${id}/resolve`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const formatted = formatComplaintRef ? formatComplaintRef(response.data, staff, citizens) : response.data;
      setComplaints(prev => prev.map(c => c.id === id ? formatted : c));
      showToast("Complaint resolved successfully!", "success");
      return formatted;
    } catch (error) {
      console.error("Error resolving complaint:", error);
      showToast("Failed to resolve complaint.", "error");
      throw error;
    }
  };


  const addStaff = async (staffData) => {
    try {
      // Map frontend form data to backend SignupRequest
      const payload = {
        name: staffData.name,
        email: staffData.email,
        password: staffData.password || "staff123", // Use provided password
        role: "staff",        // Force role to staff
        mobileNumber: staffData.phone,
        department: staffData.department,
        jobTitle: staffData.role
      };

      const response = await authApi.post('/api/auth/register', payload);

      const newStaff = {
        ...response.data,
        ...staffData,
        id: response.data.id || `S${Date.now()}`,
        status: 'Active',
        workload: 0,
        joinDate: new Date().toLocaleDateString('en-GB')
      };

      setStaff([newStaff, ...staff]);
      showToast("Staff member registered successfully.", "success");
      return newStaff;
    } catch (error) {
      console.error("Error adding staff:", error);
      showToast("Failed to add staff. Backend error.", "error");
    }
  };

  const updateStaff = async (id, staffData) => {
    try {
      // Map frontend data to backend UpdateProfileRequest
      const payload = {
        name: staffData.name,
        mobileNumber: staffData.phone,
        department: staffData.department,
        jobTitle: staffData.role,
        address: staffData.address
      };

      const response = await authApi.put(`/api/auth/users/${id}`, payload);

      setStaff(prev => prev.map(s => s.id === id ? { ...s, ...response.data } : s));
      await fetchData(); // Sync name changes instantly
      showToast("Staff updated successfully.", "success");
      return response.data;
    } catch (error) {
      console.error("Error updating staff:", error);
      showToast("Failed to update staff.", "error");
    }
  };

  const updateUser = async (id, updates) => {
    try {
      const response = await authApi.put(`/api/auth/users/${id}`, updates);
      // Update local state if it's in citizens or staff
      setCitizens(prev => prev.map(c => c.id === id ? { ...c, ...response.data } : c));
      setStaff(prev => prev.map(s => s.id === id ? { ...s, ...response.data } : s));
      await fetchData(); // Sync name changes instantly
      showToast("User updated successfully.", "success");
      return response.data;
    } catch (error) {
      console.error("Error updating user:", error);
      showToast("Failed to update user.", "error");
    }
  };

  const deleteComplaint = async (id) => {
    try {
      if (!window.confirm("Are you sure you want to withdraw this complaint?")) return;

      await complaintApi.delete(`/api/complaints/${id}`);
      setComplaints(prev => prev.filter(c => c.id !== id));
      showToast("Complaint withdrawn successfully.", "info");
      return true;
    } catch (error) {
      console.error("Error deleting complaint:", error);
      showToast("Failed to withdraw complaint.", "error");
      throw error;
    }
  };

  const assignReport = async (reportId, staffNameOrId) => {
    try {
      // Try to find staff ID if name provided
      const staffMember = staff.find(s => s.name === staffNameOrId || s.id === staffNameOrId);
      const staffId = staffMember ? staffMember.id : staffNameOrId;

      const response = await complaintApi.put(`/api/complaints/${reportId}/assign/${staffId}`);

      const formatted = formatComplaintRef ? formatComplaintRef(response.data, staff, citizens) : response.data;
      setComplaints(prev => prev.map(c =>
        c.id === reportId ? formatted : c
      ));

      // Refresh staff to get updated workload - REMOVED as users endpoint not supported
      // const staffRes = await api.get('/api/auth/users?role=STAFF');
      // setStaff(staffRes.data);

      showToast(`Report assigned successfully.`, "success");
    } catch (error) {
      console.error("Error assigning report:", error);
      showToast("Failed to assign report", "error");
    }
  };

  const toggleStaffStatus = (id) => {
    const staffMember = staff.find(s => s.id === id);
    if (!staffMember) return;

    requestConfirm(`Are you sure you want to ${staffMember.active ? 'Disable' : 'Enable'} staff member: ${staffMember.name}?`, async () => {
      try {
        const response = await authApi.put(`/api/auth/users/${id}`, { active: !staffMember.active });
        if (response.data) {
          setStaff(prev => prev.map(s => String(s.id) === String(id) ? { ...s, active: response.data.active } : s));
          showToast(`Staff member ${response.data.active ? 'enabled' : 'disabled'} successfully.`, "success");
        }
      } catch (error) {
        console.error("Error toggling staff status:", error);
        showToast("Failed to update staff status", "error");
      }
    });
  };

  const toggleCitizenAccess = (id) => {
    const citizenItem = citizens.find(c => c.id === id);
    if (!citizenItem) return;

    requestConfirm(`Are you sure you want to ${citizenItem.restricted ? 'Enable' : 'Restrict'} citizen: ${citizenItem.name}?`, async () => {
      try {
        // Backend only has 'active' flag. If a citizen is restricted in the frontend, they are inactive in backend.
        const isActive = citizenItem.restricted; // Because if restricted = true, we want to make active = true (enable)
        const response = await authApi.put(`/api/auth/users/${id}`, { active: isActive });
        if (response.data) {
          // Map backend 'active = false' back to frontend 'restricted = true'
          setCitizens(prev => prev.map(c => String(c.id) === String(id) ? { ...c, restricted: !response.data.active } : c));
          showToast(`Citizen access ${response.data.active ? 'enabled' : 'restricted'}.`, "info");
        }
      } catch (error) {
        console.error("Error toggling citizen access:", error);
        showToast("Failed to update citizen access.", "error");
      }
    });
  };


  const verifyComplaint = async (id) => {
    try {
      const response = await complaintApi.put(`/api/complaints/${id}/verify`);
      const formatted = formatComplaintRef ? formatComplaintRef(response.data, staff, citizens) : response.data;
      setComplaints(prev => prev.map(c => c.id === id ? formatted : c));
      showToast(`Complaint verified successfully.`, "success");
    } catch (error) {
      console.error("Error verifying complaint:", error);
      showToast("Failed to verify complaint", "error");
    }
  };

  /* Feedback Logic */
  const submitFeedback = async (id, rating, comments) => {
    try {
      const response = await complaintApi.put(`/api/complaints/${id}/feedback`, { rating, comments });
      setComplaints(prev => prev.map(c =>
        c.id === id ? { ...c, feedback: response.data.feedback || { rating, comments, date: new Date().toISOString() } } : c
      ));
      showToast("Thank you! Your feedback has been submitted.", "success");
    } catch (error) {
      console.error("Error submitting feedback:", error);
      showToast("Failed to submit feedback", "error");
    }
  };


  const login = async (credentials) => {
    try {
      const response = await authApi.post('/api/auth/login', credentials);
      const userData = response.data; // Expecting AuthResponse with token/user info

      // Map backend response to frontend user structure if needed
      // Assuming backend returns { token, email, role, name, id }
      const user = {
        ...userData,
        // Ensure role is normalized if backend sends differently
        role: userData.role ? userData.role.toLowerCase() : 'citizen'
      };

      setCurrentUser(user);
      // Save to localStorage for persistence (optional but recommended)
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', userData.token); // If JWT exists

      showToast(`Welcome back, ${user.name || user.email}`, "success");
      return user;
    } catch (error) {
      console.error("Login error:", error);

      let msg = "Login failed";
      if (error.response && error.response.data) {
        msg = typeof error.response.data === 'string' ? error.response.data : (error.response.data.message || msg);
      }
      showToast(msg, "error");
      throw error;
    }
  };

  const fetchUserProfile = async () => {
    try {
      const response = await authApi.get('/api/auth/profile');
      const normalizedData = {
        ...response.data,
        role: response.data.role?.toLowerCase()
      };
      setCurrentUser(prev => ({ ...prev, ...normalizedData }));
      return normalizedData;
    } catch (error) {
      console.error("Error fetching profile:", error);
      // Fallback to local user data if API fails
      if (currentUser) return currentUser;
      // showToast("Failed to load profile", "error");
    }
  };

  const updateUserProfile = async (profileData) => {
    try {
      const response = await authApi.put('/api/auth/profile', profileData);
      const normalizedData = {
        ...response.data,
        role: response.data.role?.toLowerCase()
      };
      setCurrentUser(prev => ({ ...prev, ...normalizedData }));
      await fetchData(); // Sync name changes instantly
      showToast("Profile updated successfully", "success");
      return normalizedData;
    } catch (error) {
      console.error("Error updating profile:", error);
      showToast("Failed to update profile", "error");
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setCurrentUser(null);
    showToast("Logged out successfully", "info");
  };

  const resetPassword = async (email, newPassword) => {
    try {
      await authApi.post('/api/auth/forgot-password', { email, newPassword });
      showToast("Password reset successfully. Please Login.", "success");
      return true;
    } catch (error) {
      console.error("Reset password error:", error);

      let msg = "Failed to reset password";
      if (error.response && error.response.data) {
        msg = typeof error.response.data === 'string' ? error.response.data : (error.response.data.message || msg);
      }
      showToast(msg, "error");
      throw error;
    }
  };

  /* Booking Logic */

  const addBooking = async (booking) => {
    try {
      // Backend expects Booking object
      // Frontend booking has: { service, date, time, location, citizenName, citizenPhone, citizenId }
      // Backend Booking model: { serviceName, preferredDate, timeSlot, serviceLocation, citizenName, citizenPhone, status, assignedTo }

      const payload = {
        serviceName: booking.service,
        preferredDate: booking.date,
        timeSlot: booking.time,
        serviceLocation: booking.location,
        citizenName: booking.citizenName || currentUser?.name || "Anonymous",
        citizenPhone: booking.citizenPhone || currentUser?.mobileNumber || "N/A",
        paymentId: booking.paymentId,
        amount: booking.amount,
        status: "Pending" // Default status
      };

      const response = await utilityApi.post('/api/bookings', payload);
      const newBookingRaw = response.data;

      // Transform response to frontend format
      const newBooking = {
        ...newBookingRaw,
        service: newBookingRaw.serviceName || booking.service,
        date: newBookingRaw.preferredDate || booking.date,
        time: newBookingRaw.timeSlot || booking.time,
        location: newBookingRaw.serviceLocation || booking.location
      };

      // If it's a paid service and there's a paymentId, save the payment record to the payment microservice
      if (booking.paymentId && booking.paymentId !== 'PAYMENT-BYPASSED-DEV' && booking.amount > 0) {
        try {
          const paymentData = new URLSearchParams();
          paymentData.append('bookingId', newBookingRaw.id);
          paymentData.append('amount', booking.amount);
          paymentData.append('paymentMethod', 'Razorpay');

          await paymentApi.post('/api/payments', paymentData, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
          });
        } catch (payErr) {
          console.error("Payment record creation failed, but booking succeeded:", payErr);
          // Non-blocking: we still want to show the booking as successful to the user
        }
      }

      setBookings(prev => [newBooking, ...prev]);
      showToast("Service booking request submitted.", "success");
      return newBooking;

    } catch (error) {
      console.error("Error creating booking:", error);
      showToast("Failed to create booking. Backend offline?", "error");
      throw error;
    }
  };

  const assignBooking = async (id, staffName) => {
    try {
      // Backend expects: PUT /api/bookings/{id}/assign?staffName={staffName}
      const response = await utilityApi.put(`/api/bookings/${id}/assign`, null, {
        params: { staffName }
      });

      setBookings(prev => prev.map(b => b.id === id ? {
        ...b,
        ...response.data,
        service: response.data.serviceName || b.service,
        date: response.data.preferredDate || b.date,
        time: response.data.timeSlot || b.time,
        location: response.data.serviceLocation || b.location,
        assignedTo: response.data.assignedTo || staffName,
        status: response.data.status || 'ASSIGNED'
      } : b));

      showToast(`Booking assigned to ${staffName}`, "success");
      return response.data;
    } catch (error) {
      console.error("Error assigning booking:", error);
      showToast("Failed to assign booking", "error");
      throw error; // Re-throw so AssignBooking.jsx can catch and display the error
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      // Backend only supports 'complete' via PUT /api/bookings/{id}/complete
      if (status === 'Completed') {
        const response = await utilityApi.put(`/api/bookings/${id}/complete`);
        setBookings(prev => prev.map(b => b.id === id ? response.data : b));
        showToast(`Booking marked as Completed`, "success");
      }
    } catch (error) {
      console.error("Error completing booking:", error);
      showToast("Failed to complete booking", "error");
    }
  };

  const submitRating = async (id, rating, comment = '') => {
    try {
      const response = await complaintApi.put(`/api/complaints/${id}/rate?rating=${rating}&comment=${encodeURIComponent(comment)}`);
      if (response.data) {
        setComplaints(prev => prev.map(c => String(c.id) === String(id) ? { ...c, rating: response.data.rating, ratingComment: response.data.ratingComment } : c));
        showToast(`Thank you for rating this complaint ${rating}⭐`, "success");
      }
    } catch (error) {
      console.error("Error submitting rating:", error);
      showToast("Failed to submit rating", "error");
    }
  };

  return (
    <ComplaintContext.Provider value={{
      complaints, staff, citizens, alerts, news,
      readAlerts, toast, activeCitizenId, currentUser, bookings,
      addComplaint, updateComplaint, deleteComplaint, assignReport, addStaff,
      toggleStaffStatus, toggleCitizenAccess, updateCitizen,
      markAsRead, showToast, requestConfirm, confirmDialog, closeConfirm,
      addNews, deleteNews, updateNews, addAlert, updateAlert, deleteAlert,
      verifyComplaint, submitFeedback, resolveComplaint, submitRating,
      login, logout, resetPassword, addBooking, assignBooking, updateBookingStatus, registerCitizen,
      fetchUserProfile, updateUserProfile, updateStaff, updateUser
    }}>
      {children}
    </ComplaintContext.Provider >
  );
};

export const useComplaints = () => useContext(ComplaintContext);

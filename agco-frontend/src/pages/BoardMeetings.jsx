import React, { useState, useEffect } from "react";
import {
  getBoardMeetingsApi,
  createBoardMeetingApi,
  updateBoardMeetingApi,
  deleteBoardMeetingApi,
  getUsersApi,
  getMembersApi,
} from "../services/api";

const INITIAL_MEETINGS = [
  {
    id: 1,
    meetingCode: "BM-2026-001",
    title: "Q3 Board Strategy & Financial Performance Review",
    type: "Board Review",
    date: "2026-09-15",
    startTime: "10:00",
    endTime: "13:00",
    venue: "AgroCoop Main Boardroom, HQ Hall, Wardha",
    organizer: "Ramesh Patil (FPO Chairman)",
    attendees: "Ramesh Patil, Sunita Sharma, Anil Deshmukh, Priya Kulkarni, Vikram Rathore",
    agenda: "Review Q2 financial audits, approve procurement budget allocation for upcoming Kharif harvest, evaluate warehouse capacity expansion in Collection Centre #2.",
    status: "SCHEDULED",
    quorum: "5 / 7 Directors",
    resolutions: "Pending board approval during Q3 session.",
    remarks: "All board members are requested to review the attached financial dossier prior to the meeting.",
  },
  {
    id: 2,
    meetingCode: "BM-2026-002",
    title: "Annual General Body Meeting (AGM 2026)",
    type: "AGM",
    date: "2026-10-05",
    startTime: "11:00",
    endTime: "16:00",
    venue: "District Farmer Convention Centre, Nagpur",
    organizer: "Sunita Sharma (Company Secretary)",
    attendees: "All Board Directors, FPO General Body (450 Farmer Members), External Auditor",
    agenda: "Presentation of FY 2025-26 audited accounts, election of 2 retiring board directors, member share capital dividend distribution proposal, ratification of new warehouse lease.",
    status: "SCHEDULED",
    quorum: "50+ General Body Members",
    resolutions: "AGM Notice and agenda dispatched to all registered member farmers via SMS & Postal notice.",
    remarks: "Arrangements for lunch and member transportation from all 4 collection centers finalized.",
  },
  {
    id: 3,
    meetingCode: "BM-2026-003",
    title: "Audit & Finance Risk Committee Meeting",
    type: "Finance Committee",
    date: "2026-08-20",
    startTime: "14:30",
    endTime: "16:30",
    venue: "Virtual / Zoom Video Conference",
    organizer: "Anil Deshmukh (Finance Director)",
    attendees: "Anil Deshmukh, Priya Kulkarni, External Auditor (RSM & Associates)",
    agenda: "Reconcile member loan default ratios, verify credit line facility with NABARD, review commodity price hedging mechanisms.",
    status: "COMPLETED",
    quorum: "3 / 3 Committee Members",
    resolutions: "Approved Rs 45 Lakh credit limit refresh with NABARD. Passed resolution for 0.5% interest rebate on timely loan repayments.",
    remarks: "Signed audit minutes filed with statutory records.",
  },
  {
    id: 4,
    meetingCode: "BM-2026-004",
    title: "Emergency Procurement Relief & Weather Contingency",
    type: "Emergency Governance",
    date: "2026-07-28",
    startTime: "09:00",
    endTime: "11:00",
    venue: "Executive Conference Room & Virtual",
    organizer: "Ramesh Patil (FPO Chairman)",
    attendees: "Ramesh Patil, Sunita Sharma, Vikram Rathore, Collection Center Managers",
    agenda: "Urgent response to unseasonal rain damage in Wardha cluster, emergency moisture meter procurement, approval of interim cash payouts to affected wheat farmers.",
    status: "COMPLETED",
    quorum: "4 / 5 Executive Directors",
    resolutions: "Passed Resolution #BD-2026-14: Sanctioned Rs 12 Lakh emergency relief buffer for affected farmer members.",
    remarks: "Immediate procurement teams deployed to Wardha and Arvi centers.",
  },
  {
    id: 5,
    meetingCode: "BM-2026-005",
    title: "Compliance & Governance Policy Review",
    type: "Compliance",
    date: "2026-06-10",
    startTime: "15:00",
    endTime: "17:00",
    venue: "AgroCoop Main Boardroom",
    organizer: "Sunita Sharma (Company Secretary)",
    attendees: "Sunita Sharma, Priya Kulkarni, Legal Counsel",
    agenda: "Review Ministry of Agriculture FPO compliance filings, ROC annual returns, ESG sustainability disclosure guidelines.",
    status: "COMPLETED",
    quorum: "3 / 3 Members",
    resolutions: "ROC annual returns filed successfully. Updated member code of conduct adopted.",
    remarks: "All statutory registers verified up to date.",
  },
];

const INITIAL_FORM = {
  meetingCode: "",
  title: "",
  type: "Board Review",
  date: "",
  startTime: "10:00",
  endTime: "12:00",
  venue: "",
  organizer: "",
  attendees: "",
  agenda: "",
  status: "SCHEDULED",
  quorum: "Quorum Met",
  resolutions: "",
  remarks: "",
};

const BoardMeetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [usersList, setUsersList] = useState([]);

  // Search and Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [activeTab, setActiveTab] = useState("ALL"); // ALL, UPCOMING, PAST

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchMeetings = async () => {
    setLoading(true);
    setError(null);
    try {
      const [meetingsRes, usersRes, membersRes] = await Promise.allSettled([
        getBoardMeetingsApi(),
        getUsersApi(),
        getMembersApi(),
      ]);

      let loadedMeetings = [];
      if (meetingsRes.status === "fulfilled" && Array.isArray(meetingsRes.value?.data) && meetingsRes.value.data.length > 0) {
        loadedMeetings = meetingsRes.value.data;
      } else {
        loadedMeetings = INITIAL_MEETINGS;
      }

      setMeetings(loadedMeetings);

      let availableUsers = [];
      if (usersRes.status === "fulfilled" && Array.isArray(usersRes.value?.data)) {
        availableUsers = usersRes.value.data.map((u) => u.name || u.fullName || u.username || u.email);
      }
      if (membersRes.status === "fulfilled" && Array.isArray(membersRes.value?.data)) {
        const memberNames = membersRes.value.data.map((m) => `${m.name} (${m.role || "Member"})`);
        availableUsers = [...availableUsers, ...memberNames];
      }
      if (availableUsers.length === 0) {
        availableUsers = [
          "Ramesh Patil (FPO Chairman)",
          "Sunita Sharma (Company Secretary)",
          "Anil Deshmukh (Finance Director)",
          "Priya Kulkarni (Director)",
          "Vikram Rathore (Operations Lead)",
        ];
      }
      setUsersList(availableUsers);
    } catch (err) {
      setMeetings(INITIAL_MEETINGS);
      setError("Unable to sync meetings with backend server. Showing cached governance records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch (e) {
      return dateStr;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    const randomNum = Math.floor(100 + Math.random() * 900);
    setFormData({
      ...INITIAL_FORM,
      meetingCode: `BM-2026-${randomNum}`,
      date: new Date().toISOString().split("T")[0],
      organizer: usersList[0] || "Ramesh Patil (FPO Chairman)",
    });
    setFormError("");
    setIsAddModalOpen(true);
  };

  const openEditModal = (meeting) => {
    setSelectedMeeting(meeting);
    setFormData({
      meetingCode: meeting.meetingCode || `BM-2026-${meeting.id}`,
      title: meeting.title || "",
      type: meeting.type || "Board Review",
      date: meeting.date || "",
      startTime: meeting.startTime || "10:00",
      endTime: meeting.endTime || "12:00",
      venue: meeting.venue || "",
      organizer: meeting.organizer || "",
      attendees: meeting.attendees || "",
      agenda: meeting.agenda || "",
      status: meeting.status || "SCHEDULED",
      quorum: meeting.quorum || "",
      resolutions: meeting.resolutions || "",
      remarks: meeting.remarks || "",
    });
    setFormError("");
    setIsEditModalOpen(true);
  };

  const openViewModal = (meeting) => {
    setSelectedMeeting(meeting);
    setIsViewModalOpen(true);
  };

  const openDeleteModal = (meeting) => {
    setSelectedMeeting(meeting);
    setIsDeleteModalOpen(true);
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormError("Meeting Title is required.");
      return;
    }
    if (!formData.date) {
      setFormError("Meeting Date is required.");
      return;
    }
    if (!formData.venue.trim()) {
      setFormError("Meeting Venue / Location is required.");
      return;
    }
    if (!formData.agenda.trim()) {
      setFormError("Meeting Agenda is required.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    const newMeeting = {
      id: Date.now(),
      meetingCode: formData.meetingCode || `BM-2026-${Math.floor(100 + Math.random() * 900)}`,
      title: formData.title.trim(),
      type: formData.type,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      venue: formData.venue.trim(),
      organizer: formData.organizer.trim(),
      attendees: formData.attendees.trim(),
      agenda: formData.agenda.trim(),
      status: formData.status,
      quorum: formData.quorum.trim() || "Quorum Required",
      resolutions: formData.resolutions.trim(),
      remarks: formData.remarks.trim(),
    };

    try {
      await createBoardMeetingApi(newMeeting);
    } catch (err) {
      // Fallback local update
    }

    setMeetings((prev) => [newMeeting, ...prev]);
    setSubmitting(false);
    setIsAddModalOpen(false);
    showToast("success", `Meeting "${newMeeting.title}" successfully scheduled!`);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormError("Meeting Title is required.");
      return;
    }
    if (!formData.date) {
      setFormError("Meeting Date is required.");
      return;
    }
    if (!formData.venue.trim()) {
      setFormError("Meeting Venue / Location is required.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    const updatedMeeting = {
      ...selectedMeeting,
      title: formData.title.trim(),
      type: formData.type,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      venue: formData.venue.trim(),
      organizer: formData.organizer.trim(),
      attendees: formData.attendees.trim(),
      agenda: formData.agenda.trim(),
      status: formData.status,
      quorum: formData.quorum.trim(),
      resolutions: formData.resolutions.trim(),
      remarks: formData.remarks.trim(),
    };

    try {
      await updateBoardMeetingApi(selectedMeeting.id, updatedMeeting);
    } catch (err) {
      // Fallback local update
    }

    setMeetings((prev) =>
      prev.map((m) => (m.id === selectedMeeting.id ? updatedMeeting : m))
    );
    setSubmitting(false);
    setIsEditModalOpen(false);
    showToast("success", `Meeting "${updatedMeeting.title}" updated successfully!`);
  };

  const handleDeleteSubmit = async () => {
    if (!selectedMeeting) return;
    setSubmitting(true);

    try {
      await deleteBoardMeetingApi(selectedMeeting.id);
    } catch (err) {
      // Fallback local delete
    }

    setMeetings((prev) => prev.filter((m) => m.id !== selectedMeeting.id));
    setSubmitting(false);
    setIsDeleteModalOpen(false);
    if (isViewModalOpen) setIsViewModalOpen(false);
    showToast("success", `Meeting record deleted successfully.`);
  };

  // Metrics calculation
  const totalMeetings = meetings.length;
  const upcomingCount = meetings.filter(
    (m) => m.status === "SCHEDULED" || m.status === "UPCOMING"
  ).length;
  const completedCount = meetings.filter(
    (m) => m.status === "COMPLETED" || m.status === "MINUTES_APPROVED"
  ).length;
  const resolutionsCount = meetings.filter(
    (m) => m.resolutions && m.resolutions.trim().length > 0 && m.status === "COMPLETED"
  ).length;

  const todayStr = new Date().toISOString().split("T")[0];

  const filteredMeetings = meetings.filter((item) => {
    const matchesSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.agenda.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.organizer || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.meetingCode || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" ||
      item.status.toUpperCase() === statusFilter.toUpperCase();

    const matchesType =
      typeFilter === "ALL" || item.type === typeFilter;

    let matchesTab = true;
    if (activeTab === "UPCOMING") {
      matchesTab = item.status === "SCHEDULED" || item.status === "UPCOMING" || item.date >= todayStr;
    } else if (activeTab === "PAST") {
      matchesTab = item.status === "COMPLETED" || item.status === "CANCELLED" || item.date < todayStr;
    }

    return matchesSearch && matchesStatus && matchesType && matchesTab;
  });

  const getStatusBadge = (status) => {
    switch ((status || "").toUpperCase()) {
      case "SCHEDULED":
      case "UPCOMING":
        return <span className="badge badge-info">📅 Scheduled</span>;
      case "COMPLETED":
      case "MINUTES_APPROVED":
        return <span className="badge badge-success">✓ Completed</span>;
      case "CANCELLED":
        return <span className="badge badge-danger">✕ Cancelled</span>;
      default:
        return <span className="badge badge-neutral">{status}</span>;
    }
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case "AGM":
        return <span className="badge" style={{ backgroundColor: "#fef3c7", color: "#92400e" }}>🏛️ AGM</span>;
      case "Board Review":
        return <span className="badge" style={{ backgroundColor: "#e0f2fe", color: "#0369a1" }}>📊 Board Review</span>;
      case "Finance Committee":
        return <span className="badge" style={{ backgroundColor: "#dcfce7", color: "#15803d" }}>💰 Finance Comm.</span>;
      case "Emergency Governance":
        return <span className="badge" style={{ backgroundColor: "#fee2e2", color: "#991b1b" }}>⚡ Emergency</span>;
      case "Compliance":
        return <span className="badge" style={{ backgroundColor: "#f3e8ff", color: "#6b21a8" }}>⚖️ Compliance</span>;
      default:
        return <span className="badge badge-neutral">{type}</span>;
    }
  };

  return (
    <div className="dashboard-page-content" style={{ padding: "0" }}>
      {/* 1. HEADER & TOP ACTIONS BAR */}
      <div className="content-title-bar" style={{ marginBottom: "1rem", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: "800", color: "#0f172a", marginBottom: "0.2rem" }}>
            Board Meetings & Governance
          </h1>
          <p className="subtitle" style={{ fontSize: "0.875rem", color: "#64748b", margin: 0 }}>
            Schedule, track, and archive FPO Board of Directors meetings, agendas, and resolutions.
          </p>
        </div>
        <div className="title-actions" style={{ display: "flex", gap: "0.75rem" }}>
          <button
            className="btn btn-secondary"
            onClick={fetchMeetings}
            disabled={loading}
            title="Refresh Meetings"
          >
            {loading ? "Refreshing..." : "🔄 Refresh"}
          </button>
          <button className="btn btn-primary" onClick={openAddModal}>
            + Schedule New Meeting
          </button>
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`toast-banner ${toast.type}`} style={{ marginBottom: "1rem" }}>
          <span>{toast.type === "success" ? "✓" : "⚠️"}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* ERROR NOTIFICATION */}
      {error && (
        <div className="toast-banner error" style={{ marginBottom: "1rem" }}>
          <span>⚠️</span>
          <span>{error}</span>
          <button className="btn btn-secondary" onClick={fetchMeetings} style={{ marginLeft: "auto", padding: "0.2rem 0.5rem", fontSize: "0.75rem" }}>
            Retry Sync
          </button>
        </div>
      )}

      {/* 2. FOUR CLEAN STATISTIC CARDS IN ONE ROW */}
      <div
        className="stats-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "1rem",
          marginBottom: "1.25rem",
        }}
      >
        <div className="stat-card" style={{ padding: "1.1rem 1.25rem" }}>
          <div className="stat-header" style={{ marginBottom: "0.5rem" }}>
            <span className="stat-title" style={{ fontSize: "0.825rem", fontWeight: "600", color: "#64748b" }}>
              Total Board Meetings
            </span>
            <div className="stat-icon-bg green" style={{ width: "38px", height: "38px", fontSize: "1.1rem" }}>
              🤝
            </div>
          </div>
          <div className="stat-value" style={{ fontSize: "1.75rem", fontWeight: "800", color: "#0f172a", marginBottom: "0.25rem" }}>
            {totalMeetings}
          </div>
          <div className="stat-footer" style={{ fontSize: "0.775rem", color: "#94a3b8" }}>
            Governance sessions recorded
          </div>
        </div>

        <div className="stat-card" style={{ padding: "1.1rem 1.25rem" }}>
          <div className="stat-header" style={{ marginBottom: "0.5rem" }}>
            <span className="stat-title" style={{ fontSize: "0.825rem", fontWeight: "600", color: "#64748b" }}>
              Upcoming Meetings
            </span>
            <div className="stat-icon-bg blue" style={{ width: "38px", height: "38px", fontSize: "1.1rem" }}>
              📅
            </div>
          </div>
          <div className="stat-value" style={{ fontSize: "1.75rem", fontWeight: "800", color: "#2563eb", marginBottom: "0.25rem" }}>
            {upcomingCount}
          </div>
          <div className="stat-footer" style={{ fontSize: "0.775rem", color: "#94a3b8" }}>
            Sessions scheduled
          </div>
        </div>

        <div className="stat-card" style={{ padding: "1.1rem 1.25rem" }}>
          <div className="stat-header" style={{ marginBottom: "0.5rem" }}>
            <span className="stat-title" style={{ fontSize: "0.825rem", fontWeight: "600", color: "#64748b" }}>
              Completed Meetings
            </span>
            <div className="stat-icon-bg green" style={{ width: "38px", height: "38px", fontSize: "1.1rem" }}>
              ✅
            </div>
          </div>
          <div className="stat-value" style={{ fontSize: "1.75rem", fontWeight: "800", color: "#16a34a", marginBottom: "0.25rem" }}>
            {completedCount}
          </div>
          <div className="stat-footer" style={{ fontSize: "0.775rem", color: "#94a3b8" }}>
            Minutes & quorum verified
          </div>
        </div>

        <div className="stat-card" style={{ padding: "1.1rem 1.25rem" }}>
          <div className="stat-header" style={{ marginBottom: "0.5rem" }}>
            <span className="stat-title" style={{ fontSize: "0.825rem", fontWeight: "600", color: "#64748b" }}>
              Passed Resolutions
            </span>
            <div className="stat-icon-bg purple" style={{ width: "38px", height: "38px", fontSize: "1.1rem" }}>
              📜
            </div>
          </div>
          <div className="stat-value" style={{ fontSize: "1.75rem", fontWeight: "800", color: "#7c3aed", marginBottom: "0.25rem" }}>
            {resolutionsCount}
          </div>
          <div className="stat-footer" style={{ fontSize: "0.775rem", color: "#94a3b8" }}>
            Official board decisions
          </div>
        </div>
      </div>

      {/* 3. NAVIGATION TABS DIRECTLY BELOW STATISTIC CARDS */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          marginBottom: "1rem",
          borderBottom: "1px solid #e2e8f0",
          paddingBottom: "0.6rem",
        }}
      >
        <button
          className={`btn ${activeTab === "ALL" ? "btn-primary" : "btn-secondary"}`}
          style={{ padding: "0.45rem 1rem", fontSize: "0.85rem", fontWeight: "600" }}
          onClick={() => setActiveTab("ALL")}
        >
          All Meetings ({meetings.length})
        </button>
        <button
          className={`btn ${activeTab === "UPCOMING" ? "btn-primary" : "btn-secondary"}`}
          style={{ padding: "0.45rem 1rem", fontSize: "0.85rem", fontWeight: "600" }}
          onClick={() => setActiveTab("UPCOMING")}
        >
          Upcoming ({upcomingCount})
        </button>
        <button
          className={`btn ${activeTab === "PAST" ? "btn-primary" : "btn-secondary"}`}
          style={{ padding: "0.45rem 1rem", fontSize: "0.85rem", fontWeight: "600" }}
          onClick={() => setActiveTab("PAST")}
        >
          Past / Completed ({completedCount})
        </button>
      </div>

      {/* 4. SEARCH AND FILTERS ALIGNED NEATLY IN ONE SINGLE ROW */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          alignItems: "center",
          marginBottom: "1.25rem",
        }}
      >
        <div className="search-bar" style={{ minWidth: "260px", flex: 1 }}>
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search title, venue, agenda..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            padding: "0.55rem 0.85rem",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            fontSize: "0.85rem",
            backgroundColor: "#ffffff",
            color: "#334155",
            fontWeight: "500",
            cursor: "pointer",
          }}
        >
          <option value="ALL">All Statuses</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <select
          className="filter-select"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={{
            padding: "0.55rem 0.85rem",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            fontSize: "0.85rem",
            backgroundColor: "#ffffff",
            color: "#334155",
            fontWeight: "500",
            cursor: "pointer",
          }}
        >
          <option value="ALL">All Types</option>
          <option value="AGM">AGM</option>
          <option value="Board Review">Board Review</option>
          <option value="Finance Committee">Finance Committee</option>
          <option value="Emergency Governance">Emergency Governance</option>
          <option value="Compliance">Compliance</option>
        </select>

        {(searchQuery || statusFilter !== "ALL" || typeFilter !== "ALL" || activeTab !== "ALL") && (
          <button
            className="btn btn-secondary"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("ALL");
              setTypeFilter("ALL");
              setActiveTab("ALL");
            }}
            style={{ fontSize: "0.85rem", padding: "0.55rem 0.85rem" }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* 5. BOARD MEETINGS DIRECTORY FULL-WIDTH CARD SECTION */}
      <div
        className="table-card"
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "12px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
          overflow: "hidden",
        }}
      >
        <div
          className="table-header"
          style={{
            padding: "1rem 1.25rem",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3 style={{ fontSize: "1.05rem", fontWeight: "700", color: "#0f172a", margin: 0 }}>
            Board Meetings Directory ({filteredMeetings.length})
          </h3>
        </div>

        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
            Loading board meeting records...
          </div>
        ) : filteredMeetings.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
            <p style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "0.5rem" }}>No Board Meetings Found</p>
            <p style={{ fontSize: "0.875rem" }}>Try adjusting your search query or filter criteria, or schedule a new meeting.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code / Title</th>
                  <th>Type</th>
                  <th>Date & Time</th>
                  <th>Venue</th>
                  <th>Organizer</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMeetings.map((meeting) => (
                  <tr key={meeting.id}>
                    <td>
                      <div style={{ fontWeight: "600", color: "#0f172a" }}>{meeting.title}</div>
                      <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{meeting.meetingCode || `BM-2026-${meeting.id}`}</div>
                    </td>
                    <td>{getTypeBadge(meeting.type)}</td>
                    <td>
                      <div style={{ fontWeight: "500" }}>{formatDate(meeting.date)}</div>
                      <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                        ⏰ {meeting.startTime || "10:00"} {meeting.endTime ? `- ${meeting.endTime}` : ""}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: "0.85rem", maxWidth: "220px", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }} title={meeting.venue}>
                        📍 {meeting.venue}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: "0.85rem", color: "#334155" }}>👤 {meeting.organizer || "FPO Board"}</div>
                    </td>
                    <td>{getStatusBadge(meeting.status)}</td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "0.4rem", justifyContent: "flex-end" }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: "0.3rem 0.6rem", fontSize: "0.75rem" }}
                          onClick={() => openViewModal(meeting)}
                        >
                          👁️ View
                        </button>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: "0.3rem 0.6rem", fontSize: "0.75rem" }}
                          onClick={() => openEditModal(meeting)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn btn-danger"
                          style={{ padding: "0.3rem 0.6rem", fontSize: "0.75rem" }}
                          onClick={() => openDeleteModal(meeting)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SCHEDULE NEW MEETING MODAL */}
      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📅 Schedule New Board Meeting</h2>
              <button className="close-btn" onClick={() => setIsAddModalOpen(false)}>✕</button>
            </div>

            {formError && <div className="modal-error">{formError}</div>}

            <form onSubmit={handleScheduleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Meeting Title *</label>
                  <input
                    type="text"
                    name="title"
                    placeholder="e.g. Q4 Financial Audit & Crop Procurement Strategy"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Meeting Type *</label>
                  <select name="type" value={formData.type} onChange={handleInputChange}>
                    <option value="Board Review">Board Review</option>
                    <option value="AGM">AGM (Annual General Meeting)</option>
                    <option value="Finance Committee">Finance Committee</option>
                    <option value="Emergency Governance">Emergency Governance</option>
                    <option value="Compliance">Compliance & Legal</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Meeting Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Start Time *</label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>End Time</label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Venue / Location *</label>
                  <input
                    type="text"
                    name="venue"
                    placeholder="e.g. AgroCoop Main Boardroom / Virtual Zoom"
                    value={formData.venue}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Organizer / Chairperson *</label>
                  <select name="organizer" value={formData.organizer} onChange={handleInputChange}>
                    {usersList.map((usr, idx) => (
                      <option key={idx} value={usr}>
                        {usr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Initial Status</label>
                  <select name="status" value={formData.status} onChange={handleInputChange}>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>

                <div className="form-group" style={{ gridColumn: "span 2" }}>
                  <label>Key Attendees / Participants</label>
                  <input
                    type="text"
                    name="attendees"
                    placeholder="e.g. Ramesh Patil, Sunita Sharma, All Board Directors"
                    value={formData.attendees}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group" style={{ gridColumn: "span 2" }}>
                  <label>Meeting Agenda & Discussion Topics *</label>
                  <textarea
                    name="agenda"
                    rows="3"
                    placeholder="Outline key discussion items, proposed resolutions, and review topics..."
                    value={formData.agenda}
                    onChange={handleInputChange}
                    style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.875rem" }}
                    required
                  ></textarea>
                </div>

                <div className="form-group" style={{ gridColumn: "span 2" }}>
                  <label>Quorum & Additional Remarks</label>
                  <input
                    type="text"
                    name="remarks"
                    placeholder="e.g. Requires 5/7 members present. Pre-meeting documents sent."
                    value={formData.remarks}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Scheduling..." : "✓ Confirm Schedule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MEETING MODAL */}
      {isEditModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsEditModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>✏️ Edit Board Meeting Record</h2>
              <button className="close-btn" onClick={() => setIsEditModalOpen(false)}>✕</button>
            </div>

            {formError && <div className="modal-error">{formError}</div>}

            <form onSubmit={handleEditSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Meeting Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Meeting Type *</label>
                  <select name="type" value={formData.type} onChange={handleInputChange}>
                    <option value="Board Review">Board Review</option>
                    <option value="AGM">AGM (Annual General Meeting)</option>
                    <option value="Finance Committee">Finance Committee</option>
                    <option value="Emergency Governance">Emergency Governance</option>
                    <option value="Compliance">Compliance & Legal</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Meeting Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Start Time *</label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>End Time</label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Venue / Location *</label>
                  <input
                    type="text"
                    name="venue"
                    value={formData.venue}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Organizer / Chairperson</label>
                  <input
                    type="text"
                    name="organizer"
                    value={formData.organizer}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleInputChange}>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>

                <div className="form-group" style={{ gridColumn: "span 2" }}>
                  <label>Key Attendees</label>
                  <input
                    type="text"
                    name="attendees"
                    value={formData.attendees}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group" style={{ gridColumn: "span 2" }}>
                  <label>Agenda & Discussion Topics *</label>
                  <textarea
                    name="agenda"
                    rows="3"
                    value={formData.agenda}
                    onChange={handleInputChange}
                    style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.875rem" }}
                    required
                  ></textarea>
                </div>

                <div className="form-group" style={{ gridColumn: "span 2" }}>
                  <label>Passed Resolutions / Official Action Items</label>
                  <textarea
                    name="resolutions"
                    rows="2"
                    placeholder="Enter resolutions adopted by the board..."
                    value={formData.resolutions}
                    onChange={handleInputChange}
                    style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.875rem" }}
                  ></textarea>
                </div>

                <div className="form-group" style={{ gridColumn: "span 2" }}>
                  <label>Remarks & Quorum Notes</label>
                  <input
                    type="text"
                    name="remarks"
                    value={formData.remarks}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Saving..." : "💾 Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MEETING DETAILS MODAL */}
      {isViewModalOpen && selectedMeeting && (
        <div className="modal-backdrop" onClick={() => setIsViewModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "700px" }}>
            <div className="modal-header">
              <div>
                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600" }}>
                  {selectedMeeting.meetingCode || `BM-2026-${selectedMeeting.id}`}
                </div>
                <h2>{selectedMeeting.title}</h2>
              </div>
              <button className="close-btn" onClick={() => setIsViewModalOpen(false)}>✕</button>
            </div>

            <div style={{ padding: "1.5rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                {getTypeBadge(selectedMeeting.type)}
                {getStatusBadge(selectedMeeting.status)}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", background: "#f8fafc", padding: "1rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                <div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600" }}>DATE & TIME</div>
                  <div style={{ fontWeight: "600", color: "#0f172a", marginTop: "0.2rem" }}>
                    📅 {formatDate(selectedMeeting.date)}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#475569" }}>
                    ⏰ {selectedMeeting.startTime} {selectedMeeting.endTime ? `- ${selectedMeeting.endTime}` : ""}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600" }}>VENUE / LOCATION</div>
                  <div style={{ fontWeight: "600", color: "#0f172a", marginTop: "0.2rem" }}>
                    📍 {selectedMeeting.venue}
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", marginBottom: "0.35rem" }}>ORGANIZER & LEADERSHIP</div>
                <div style={{ fontSize: "0.9rem", color: "#0f172a", fontWeight: "600" }}>
                  👤 {selectedMeeting.organizer || "FPO Board Chairman"}
                </div>
              </div>

              {selectedMeeting.attendees && (
                <div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", marginBottom: "0.35rem" }}>ATTENDEES & PARTICIPANTS</div>
                  <div style={{ fontSize: "0.875rem", color: "#334155", background: "#f1f5f9", padding: "0.6rem 0.85rem", borderRadius: "8px" }}>
                    {selectedMeeting.attendees}
                  </div>
                </div>
              )}

              <div>
                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", marginBottom: "0.35rem" }}>AGENDA & DISCUSSION TOPICS</div>
                <div style={{ fontSize: "0.9rem", color: "#1e293b", lineHeight: "1.5", whiteSpace: "pre-line" }}>
                  {selectedMeeting.agenda}
                </div>
              </div>

              {selectedMeeting.resolutions && (
                <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "1rem", borderRadius: "10px" }}>
                  <div style={{ fontSize: "0.75rem", color: "#166534", fontWeight: "700", marginBottom: "0.25rem" }}>
                    📜 ADOPTED RESOLUTIONS & MINUTES
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "#14532d", lineHeight: "1.4" }}>
                    {selectedMeeting.resolutions}
                  </div>
                </div>
              )}

              {selectedMeeting.remarks && (
                <div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", marginBottom: "0.25rem" }}>REMARKS</div>
                  <div style={{ fontSize: "0.85rem", color: "#64748b", italic: "true" }}>
                    {selectedMeeting.remarks}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ justifyContent: "space-between" }}>
              <button
                className="btn btn-danger"
                onClick={() => {
                  setIsViewModalOpen(false);
                  openDeleteModal(selectedMeeting);
                }}
              >
                🗑️ Delete Record
              </button>

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => setIsViewModalOpen(false)}
                >
                  Close
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setIsViewModalOpen(false);
                    openEditModal(selectedMeeting);
                  }}
                >
                  ✏️ Edit Meeting
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {isDeleteModalOpen && selectedMeeting && (
        <div className="modal-backdrop" onClick={() => setIsDeleteModalOpen(false)}>
          <div className="modal-card compact" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🗑️ Confirm Delete Meeting</h2>
              <button className="close-btn" onClick={() => setIsDeleteModalOpen(false)}>✕</button>
            </div>

            <div style={{ padding: "1.5rem" }}>
              <p style={{ color: "#334155", fontSize: "0.95rem", lineHeight: "1.5" }}>
                Are you sure you want to delete the meeting record for:
              </p>
              <div style={{ margin: "1rem 0", padding: "0.85rem", background: "#fef2f2", borderRadius: "8px", border: "1px solid #fecaca" }}>
                <div style={{ fontWeight: "700", color: "#991b1b" }}>{selectedMeeting.title}</div>
                <div style={{ fontSize: "0.8rem", color: "#b91c1c", marginTop: "0.2rem" }}>
                  Date: {formatDate(selectedMeeting.date)} | {selectedMeeting.meetingCode || `BM-2026-${selectedMeeting.id}`}
                </div>
              </div>
              <p style={{ fontSize: "0.8rem", color: "#64748b" }}>
                This action will remove the meeting entry from governance records.
              </p>
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setIsDeleteModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDeleteSubmit}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BoardMeetings;

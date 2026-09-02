import React, { useState, useEffect } from "react";
import {
  getMembersApi,
  createMemberApi,
  updateMemberApi,
  deleteMemberApi,
} from "../services/api";

const INITIAL_FORM = {
  memberId: "",
  name: "",
  phone: "",
  village: "",
  landHoldingAcres: "",
  shareCapital: "",
  joiningDate: new Date().toISOString().split("T")[0],
  status: "ACTIVE",
};

// Colors palette for charts and avatars
const VILLAGE_COLORS = [
  "#15803d", // Deep green
  "#22c55e", // Bright green
  "#86efac", // Mint green
  "#14b8a6", // Teal
  "#059669", // Emerald
  "#84cc16", // Lime
  "#3b82f6", // Blue
];

const CATEGORY_COLORS = [
  "#166534", // Dark forest green
  "#22c55e", // Medium green
  "#86efac", // Light mint
  "#10b981", // Emerald
];

const AVATAR_COLORS = [
  "#16a34a",
  "#9333ea",
  "#0d9488",
  "#d97706",
  "#0284c7",
  "#dc2626",
  "#4f46e5",
  "#059669",
];

// SVG Donut Chart Component
const DonutChart = ({ data, size = 120 }) => {
  const total = data.reduce((sum, d) => sum + d.count, 0);

  if (total === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" style={{ maxWidth: "100%", height: "auto" }}>
        <circle cx="60" cy="60" r="40" fill="none" stroke="#e2e8f0" strokeWidth="16" />
      </svg>
    );
  }

  const activeData = data.filter((item) => item.count > 0);

  if (activeData.length === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" style={{ maxWidth: "100%", height: "auto" }}>
        <circle cx="60" cy="60" r="40" fill="none" stroke={activeData[0].color} strokeWidth="16">
          <title>{`${activeData[0].name}: ${activeData[0].count}`}</title>
        </circle>
      </svg>
    );
  }

  const cx = 60;
  const cy = 60;
  const outerRadius = 48;
  const innerRadius = 32;

  let currentAngle = -90; // Start at 12 o'clock

  const slices = activeData.map((item) => {
    const angle = (item.count / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    const gap = activeData.length > 1 ? 0.5 : 0;
    const rad = Math.PI / 180;
    const x1 = cx + outerRadius * Math.cos(startAngle * rad);
    const y1 = cy + outerRadius * Math.sin(startAngle * rad);
    const x2 = cx + outerRadius * Math.cos((endAngle - gap) * rad);
    const y2 = cy + outerRadius * Math.sin((endAngle - gap) * rad);
    const x3 = cx + innerRadius * Math.cos((endAngle - gap) * rad);
    const y3 = cy + innerRadius * Math.sin((endAngle - gap) * rad);
    const x4 = cx + innerRadius * Math.cos(startAngle * rad);
    const y4 = cy + innerRadius * Math.sin(startAngle * rad);

    const largeArcFlag = angle > 180 ? 1 : 0;

    const pathData = `M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4} Z`;

    return {
      path: pathData,
      color: item.color,
      name: item.name,
      count: item.count,
    };
  });

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ maxWidth: "100%", height: "auto" }}>
      {slices.map((slice, i) => (
        <path key={i} d={slice.path} fill={slice.color}>
          <title>{`${slice.name}: ${slice.count}`}</title>
        </path>
      ))}
    </svg>
  );
};

const Members = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [villageFilter, setVillageFilter] = useState("ALL");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedMember, setSelectedMember] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getMembersApi();
      setMembers(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load members from backend API. Please check server connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.memberId.trim()) return "Member ID is required.";
    if (!formData.name.trim()) return "Member Name is required.";
    if (!formData.phone.trim()) return "Phone number is required.";
    if (!/^\d{10}$/.test(formData.phone.trim())) return "Phone number must be exactly 10 digits.";
    if (!formData.village.trim()) return "Village is required.";

    const land = parseFloat(formData.landHoldingAcres);
    if (isNaN(land) || land <= 0) return "Land Holding must be a positive number (> 0).";

    const capital = parseFloat(formData.shareCapital);
    if (isNaN(capital) || capital < 0) return "Share Capital must be zero or a positive number (>= 0).";

    if (!formData.joiningDate) return "Joining Date is required.";
    if (!formData.status) return "Status is required.";

    return null;
  };

  const openAddModal = () => {
    setFormData(INITIAL_FORM);
    setFormError("");
    setIsAddModalOpen(true);
  };

  const openEditModal = (member) => {
    setSelectedMember(member);
    setFormData({
      memberId: member.memberId || "",
      name: member.name || "",
      phone: member.phone || "",
      village: member.village || "",
      landHoldingAcres: member.landHoldingAcres !== undefined ? String(member.landHoldingAcres) : "",
      shareCapital: member.shareCapital !== undefined ? String(member.shareCapital) : "",
      joiningDate: member.joiningDate || new Date().toISOString().split("T")[0],
      status: member.status || "ACTIVE",
    });
    setFormError("");
    setIsEditModalOpen(true);
  };

  const openViewModal = (member) => {
    setSelectedMember(member);
    setIsViewModalOpen(true);
  };

  const openDeleteModal = (member) => {
    setSelectedMember(member);
    setIsDeleteModalOpen(true);
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    setFormError("");

    const validationMsg = validateForm();
    if (validationMsg) {
      setFormError(validationMsg);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        memberId: formData.memberId.trim(),
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        village: formData.village.trim(),
        landHoldingAcres: parseFloat(formData.landHoldingAcres),
        shareCapital: parseFloat(formData.shareCapital),
        joiningDate: formData.joiningDate,
        status: formData.status,
      };

      await createMemberApi(payload);
      showToast("success", `Member ${payload.name} created successfully!`);
      setIsAddModalOpen(false);
      fetchMembers();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to create member.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateMember = async (e) => {
    e.preventDefault();
    setFormError("");

    const validationMsg = validateForm();
    if (validationMsg) {
      setFormError(validationMsg);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        memberId: formData.memberId.trim(),
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        village: formData.village.trim(),
        landHoldingAcres: parseFloat(formData.landHoldingAcres),
        shareCapital: parseFloat(formData.shareCapital),
        joiningDate: formData.joiningDate,
        status: formData.status,
      };

      await updateMemberApi(selectedMember.id, payload);
      showToast("success", `Member ${payload.name} updated successfully!`);
      setIsEditModalOpen(false);
      fetchMembers();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to update member.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMember = async () => {
    if (!selectedMember) return;
    setSubmitting(true);
    try {
      await deleteMemberApi(selectedMember.id);
      showToast("success", `Member ${selectedMember.name} deleted successfully.`);
      setIsDeleteModalOpen(false);
      fetchMembers();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete member.";
      showToast("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Helper Functions for Data Calculations & Formatting
  const getInitials = (name) => {
    if (!name) return "M";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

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

  const getCropType = (member) => {
    if (member.cropType) return member.cropType;
    if (member.primaryCrop) return member.primaryCrop;
    return "N/A";
  };

  // --- CALCULATION OF SUMMARY METRICS ---
  const totalMembers = members.length;
  const activeMembers = members.filter(
    (m) => (m.status || "").toUpperCase() === "ACTIVE"
  ).length;
  const activePercent =
    totalMembers > 0 ? Math.round((activeMembers / totalMembers) * 100) : 0;

  // New This Month Calculation
  const getNewThisMonthInfo = () => {
    if (members.length === 0) {
      return { count: 0, label: "Registered in April 2024" };
    }
    const now = new Date();
    const currYear = now.getFullYear();
    const currMonth = now.getMonth();

    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const joinedCurrentMonth = members.filter((m) => {
      if (!m.joiningDate) return false;
      const d = new Date(m.joiningDate);
      return d.getFullYear() === currYear && d.getMonth() === currMonth;
    });

    if (joinedCurrentMonth.length > 0) {
      return {
        count: joinedCurrentMonth.length,
        label: `Registered in ${monthNames[currMonth]} ${currYear}`,
      };
    }

    // Fallback to latest month in member joining dates if no members joined this calendar month
    const validDates = members
      .map((m) => m.joiningDate && new Date(m.joiningDate))
      .filter((d) => d && !isNaN(d.getTime()));

    if (validDates.length === 0) {
      return { count: 0, label: `Registered in ${monthNames[currMonth]} ${currYear}` };
    }

    const latestDate = new Date(Math.max(...validDates.map((d) => d.getTime())));
    const lYear = latestDate.getFullYear();
    const lMonth = latestDate.getMonth();

    const countInLatestMonth = members.filter((m) => {
      if (!m.joiningDate) return false;
      const d = new Date(m.joiningDate);
      return d.getFullYear() === lYear && d.getMonth() === lMonth;
    }).length;

    return {
      count: countInLatestMonth,
      label: `Registered in ${monthNames[lMonth]} ${lYear}`,
    };
  };

  const newThisMonth = getNewThisMonthInfo();

  // --- CALCULATION OF ANALYTICS DATA ---
  // 1. Membership by Village
  const villageCountsMap = {};
  members.forEach((m) => {
    const vName = m.village ? m.village.trim() : "Unknown";
    villageCountsMap[vName] = (villageCountsMap[vName] || 0) + 1;
  });

  const villageData = Object.keys(villageCountsMap).map((vName, idx) => ({
    name: vName,
    count: villageCountsMap[vName],
    color: VILLAGE_COLORS[idx % VILLAGE_COLORS.length],
  }));

  // Unique village list for dropdown filter
  const uniqueVillages = Object.keys(villageCountsMap).sort();

  // 2. Farmer Categories by Land Holding
  const categoryCountsMap = {
    "Small (< 2.5 ac)": 0,
    "Marginal (2.5 - 5.0 ac)": 0,
    "Medium (5.0 - 10.0 ac)": 0,
    "Large (> 10.0 ac)": 0,
  };

  members.forEach((m) => {
    const acres = parseFloat(m.landHoldingAcres) || 0;
    if (acres < 2.5) {
      categoryCountsMap["Small (< 2.5 ac)"] += 1;
    } else if (acres >= 2.5 && acres < 5.0) {
      categoryCountsMap["Marginal (2.5 - 5.0 ac)"] += 1;
    } else if (acres >= 5.0 && acres <= 10.0) {
      categoryCountsMap["Medium (5.0 - 10.0 ac)"] += 1;
    } else {
      categoryCountsMap["Large (> 10.0 ac)"] += 1;
    }
  });

  const categoryData = Object.keys(categoryCountsMap)
    .filter((cat) => categoryCountsMap[cat] > 0 || members.length === 0)
    .map((cat, idx) => ({
      name: cat,
      count: categoryCountsMap[cat],
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
    }));

  // Filtering Logic
  const filteredMembers = members.filter((member) => {
    const matchesStatus =
      statusFilter === "ALL" || member.status === statusFilter;

    const matchesVillage =
      villageFilter === "ALL" || member.village === villageFilter;

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (member.memberId && member.memberId.toLowerCase().includes(query)) ||
      (member.name && member.name.toLowerCase().includes(query)) ||
      (member.village && member.village.toLowerCase().includes(query)) ||
      (member.phone && member.phone.includes(query));

    return matchesStatus && matchesVillage && matchesSearch;
  });

  return (
    <div className="members-page-container">
      {/* ================= HEADER BAR ================= */}
      <div className="members-header-bar">
        <div>
          <h1>Member Management</h1>
          <p className="subtitle">Manage and track all registered FPO members</p>
        </div>
        <button className="btn-primary-green" onClick={openAddModal}>
          <span>+</span> Add New Member
        </button>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`toast-banner ${toast.type}`}>
          <span>{toast.type === "success" ? "✅" : "⚠️"} {toast.message}</span>
        </div>
      )}

      {/* API ERROR ALERT */}
      {error && (
        <div className="error-alert">
          <span>⚠️ {error}</span>
          <button onClick={fetchMembers}>Retry</button>
        </div>
      )}

      {/* ================= 3 SUMMARY CARDS ================= */}
      <div className="members-summary-grid">
        {/* CARD 1: TOTAL MEMBERS */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">TOTAL MEMBERS</span>
            <div className="summary-card-icon-wrapper">
              <span>👥</span>
            </div>
          </div>
          <div className="summary-card-value">{totalMembers}</div>
          <div className="summary-card-subtext">Registered farmers</div>
        </div>

        {/* CARD 2: ACTIVE MEMBERS */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">ACTIVE MEMBERS</span>
            <div className="summary-card-icon-wrapper">
              <span>✅</span>
            </div>
          </div>
          <div className="summary-card-value">{activeMembers}</div>
          <div className="summary-card-subtext">{activePercent}% of total</div>
        </div>

        {/* CARD 3: NEW THIS MONTH */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">NEW THIS MONTH</span>
            <div className="summary-card-icon-wrapper">
              <span>👤</span>
            </div>
          </div>
          <div className="summary-card-value">{newThisMonth.count}</div>
          <div className="summary-card-subtext">{newThisMonth.label}</div>
        </div>
      </div>

      {/* ================= MAIN LAYOUT WITH SIDEBAR ================= */}
      <div className="members-main-layout">
        {/* LEFT COLUMN: MAIN CONTENT & TABLE */}
        <div className="members-left-section">
          {/* SEARCH & FILTER CONTROLS BAR */}
          <div className="members-controls-card">
            <div className="members-search-box">
              <span className="members-search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by name, ID or mobile..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="members-filters-group">
              <select
                className="members-filter-select"
                value={villageFilter}
                onChange={(e) => setVillageFilter(e.target.value)}
              >
                <option value="ALL">All Villages</option>
                {uniqueVillages.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>

              <select
                className="members-filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="EXITED">Exited</option>
              </select>

              <span className="members-count-indicator">
                {filteredMembers.length} of {members.length} members
              </span>
            </div>
          </div>

          {/* MAIN MEMBERS DATA TABLE */}
          <div className="panel-card">
            <div className="panel-body" style={{ padding: 0 }}>
              {loading ? (
                <div className="loading-state">Loading members...</div>
              ) : filteredMembers.length > 0 ? (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>MEMBER ID</th>
                        <th>FARMER NAME</th>
                        <th>VILLAGE</th>
                        <th>MOBILE NUMBER</th>
                        <th>LAND (ACRES)</th>
                        <th>CROP TYPE</th>
                        <th>MEMBERSHIP DATE</th>
                        <th>STATUS</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMembers.map((member, index) => (
                        <tr key={member.id}>
                          <td className="font-mono">{member.memberId}</td>
                          <td>
                            <div className="farmer-name-cell">
                              <div
                                className="farmer-avatar"
                                style={{
                                  backgroundColor:
                                    AVATAR_COLORS[index % AVATAR_COLORS.length],
                                }}
                              >
                                {getInitials(member.name)}
                              </div>
                              <span className="font-bold">{member.name}</span>
                            </div>
                          </td>
                          <td>
                            <span className="location-cell">
                              <span className="location-icon">📍</span>
                              <span>{member.village}</span>
                            </span>
                          </td>
                          <td>{member.phone}</td>
                          <td>{member.landHoldingAcres}</td>
                          <td>{getCropType(member)}</td>
                          <td>{formatDate(member.joiningDate)}</td>
                          <td>
                            <span
                              className={`status-badge-dot ${
                                (member.status || "").toLowerCase() === "active"
                                  ? "active"
                                  : (member.status || "").toLowerCase() === "inactive"
                                  ? "inactive"
                                  : "exited"
                              }`}
                            >
                              <span className="dot-indicator"></span>
                              {member.status === "ACTIVE"
                                ? "Active"
                                : member.status === "INACTIVE"
                                ? "Inactive"
                                : member.status}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="action-btn view"
                                title="View Member Details"
                                onClick={() => openViewModal(member)}
                              >
                                👁️ View
                              </button>
                              <button
                                className="action-btn edit"
                                title="Edit Member"
                                onClick={() => openEditModal(member)}
                              >
                                ✏️ Edit
                              </button>
                              <button
                                className="action-btn delete"
                                title="Delete Member"
                                onClick={() => openDeleteModal(member)}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">👥</div>
                  <h3>No Members Found</h3>
                  <p>
                    {members.length === 0
                      ? "No member records found."
                      : "No member matches the current search and filter criteria."}
                  </p>
                  {members.length === 0 && (
                    <button className="btn btn-primary" onClick={openAddModal}>
                      Add First Member
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ANALYTICS CHARTS */}
        <div className="members-right-sidebar">
          {/* CHART 1: MEMBERSHIP BY VILLAGE */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <h3 className="analytics-title">Membership by Village</h3>
              <p className="analytics-subtitle">Distribution across locations</p>
            </div>
            <div className="donut-chart-wrapper">
              <DonutChart data={villageData} size={125} />
            </div>
            <div className="chart-legend-list">
              {villageData.map((item) => (
                <div key={item.name} className="legend-item-row">
                  <div className="legend-item-left">
                    <span
                      className="legend-color-dot"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span>{item.name}</span>
                  </div>
                  <span className="legend-item-count">{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CHART 2: FARMER CATEGORIES */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <h3 className="analytics-title">Farmer Categories</h3>
              <p className="analytics-subtitle">By land holding size</p>
            </div>
            <div className="donut-chart-wrapper">
              <DonutChart data={categoryData} size={125} />
            </div>
            <div className="chart-legend-list">
              {categoryData.map((item) => (
                <div key={item.name} className="legend-item-row">
                  <div className="legend-item-left">
                    <span
                      className="legend-color-dot"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span>{item.name}</span>
                  </div>
                  <span className="legend-item-count">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ================= ADD MEMBER MODAL ================= */}
      {isAddModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Add New FPO Member</h2>
              <button className="close-btn" onClick={() => setIsAddModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleCreateMember}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="add-memberId">Member ID *</label>
                  <input
                    id="add-memberId"
                    name="memberId"
                    type="text"
                    placeholder="e.g. MEM-001"
                    value={formData.memberId}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-name">Full Name *</label>
                  <input
                    id="add-name"
                    name="name"
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-phone">Phone Number (10 digits) *</label>
                  <input
                    id="add-phone"
                    name="phone"
                    type="text"
                    maxLength={10}
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-village">Village *</label>
                  <input
                    id="add-village"
                    name="village"
                    type="text"
                    placeholder="e.g. Rampur"
                    value={formData.village}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-landHoldingAcres">Land Holding (Acres) *</label>
                  <input
                    id="add-landHoldingAcres"
                    name="landHoldingAcres"
                    type="number"
                    step="0.1"
                    min="0.1"
                    placeholder="e.g. 5.5"
                    value={formData.landHoldingAcres}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-shareCapital">Share Capital (₹) *</label>
                  <input
                    id="add-shareCapital"
                    name="shareCapital"
                    type="number"
                    step="100"
                    min="0"
                    placeholder="e.g. 5000"
                    value={formData.shareCapital}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-joiningDate">Joining Date *</label>
                  <input
                    id="add-joiningDate"
                    name="joiningDate"
                    type="date"
                    value={formData.joiningDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-status">Member Status *</label>
                  <select
                    id="add-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="EXITED">EXITED</option>
                  </select>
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
                  {submitting ? "Submitting..." : "Save Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT MEMBER MODAL ================= */}
      {isEditModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Edit Member details: {selectedMember?.memberId}</h2>
              <button className="close-btn" onClick={() => setIsEditModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleUpdateMember}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="edit-memberId">Member ID *</label>
                  <input
                    id="edit-memberId"
                    name="memberId"
                    type="text"
                    value={formData.memberId}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-name">Full Name *</label>
                  <input
                    id="edit-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-phone">Phone Number (10 digits) *</label>
                  <input
                    id="edit-phone"
                    name="phone"
                    type="text"
                    maxLength={10}
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-village">Village *</label>
                  <input
                    id="edit-village"
                    name="village"
                    type="text"
                    value={formData.village}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-landHoldingAcres">Land Holding (Acres) *</label>
                  <input
                    id="edit-landHoldingAcres"
                    name="landHoldingAcres"
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={formData.landHoldingAcres}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-shareCapital">Share Capital (₹) *</label>
                  <input
                    id="edit-shareCapital"
                    name="shareCapital"
                    type="number"
                    step="100"
                    min="0"
                    value={formData.shareCapital}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-joiningDate">Joining Date *</label>
                  <input
                    id="edit-joiningDate"
                    name="joiningDate"
                    type="date"
                    value={formData.joiningDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-status">Member Status *</label>
                  <select
                    id="edit-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="EXITED">EXITED</option>
                  </select>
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
                  {submitting ? "Updating..." : "Update Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= VIEW MEMBER MODAL ================= */}
      {isViewModalOpen && selectedMember && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Member Information Card</h2>
              <button className="close-btn" onClick={() => setIsViewModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="view-details-grid">
              <div className="detail-item">
                <span className="detail-label">Database ID</span>
                <span className="detail-value">{selectedMember.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Member ID</span>
                <span className="detail-value font-mono">{selectedMember.memberId}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Full Name</span>
                <span className="detail-value font-bold">{selectedMember.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Phone Number</span>
                <span className="detail-value">{selectedMember.phone}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Village / Location</span>
                <span className="detail-value">{selectedMember.village}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Land Holding</span>
                <span className="detail-value">{selectedMember.landHoldingAcres} Acres</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Share Capital</span>
                <span className="detail-value">
                  ₹ {selectedMember.shareCapital?.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Joining Date</span>
                <span className="detail-value">{selectedMember.joiningDate || "N/A"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Status</span>
                <span className="detail-value">
                  <span
                    className={`status-badge-dot ${
                      (selectedMember.status || "").toLowerCase() === "active"
                        ? "active"
                        : (selectedMember.status || "").toLowerCase() === "inactive"
                        ? "inactive"
                        : "exited"
                    }`}
                  >
                    <span className="dot-indicator"></span>
                    {selectedMember.status}
                  </span>
                </span>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setIsViewModalOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {isDeleteModalOpen && selectedMember && (
        <div className="modal-backdrop">
          <div className="modal-card compact">
            <div className="modal-header">
              <h2>Confirm Delete Member</h2>
              <button className="close-btn" onClick={() => setIsDeleteModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="confirm-body">
              <p>
                Are you sure you want to delete member <strong>{selectedMember.name}</strong> ({selectedMember.memberId})?
              </p>
              <p className="subtext">
                This action cannot be undone.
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
                onClick={handleDeleteMember}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Yes, Delete Member"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Members;

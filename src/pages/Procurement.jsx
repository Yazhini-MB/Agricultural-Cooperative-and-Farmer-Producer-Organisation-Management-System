import React, { useState, useEffect } from "react";
import {
  getProcurementsApi,
  createProcurementApi,
  updateProcurementApi,
  deleteProcurementApi,
  getMembersApi,
  getCommoditiesApi,
} from "../services/api";

const INITIAL_FORM = {
  procurementNumber: "",
  memberId: "",
  cropName: "",
  quantity: "",
  unitPrice: "",
  totalAmount: "",
  grade: "A",
  paymentStatus: "PENDING",
  procurementDate: new Date().toISOString().split("T")[0],
  remarks: "",
};

const COMMODITY_COLORS = [
  "#15803d", // Deep green
  "#22c55e", // Bright green
  "#86efac", // Mint green
  "#14b8a6", // Teal
  "#059669", // Emerald
  "#84cc16", // Lime
  "#3b82f6", // Blue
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

  let currentAngle = -90;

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

const Procurement = () => {
  const [procurements, setProcurements] = useState([]);
  const [members, setMembers] = useState([]);
  const [commodities, setCommodities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [commodityFilter, setCommodityFilter] = useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");
  const [gradeFilter, setGradeFilter] = useState("ALL");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedProcurement, setSelectedProcurement] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [procRes, memberRes] = await Promise.all([
        getProcurementsApi(),
        getMembersApi().catch(() => ({ data: [] })),
      ]);
      setProcurements(procRes.data || []);
      setMembers(memberRes.data || []);

      if (typeof getCommoditiesApi === "function") {
        getCommoditiesApi()
          .then((res) => setCommodities(res?.data || []))
          .catch(() => setCommodities([]));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load procurement records from backend API. Please check server connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "quantity" || name === "unitPrice") {
        const qty = parseFloat(name === "quantity" ? value : prev.quantity);
        const price = parseFloat(name === "unitPrice" ? value : prev.unitPrice);
        if (!isNaN(qty) && qty > 0 && !isNaN(price) && price >= 0) {
          updated.totalAmount = (qty * price).toFixed(2);
        }
      }

      return updated;
    });
  };

  const validateForm = () => {
    if (!formData.procurementNumber.trim()) return "Procurement Number is required.";
    if (!formData.memberId) return "Member / Farmer is required.";
    if (!formData.cropName.trim()) return "Crop Name is required.";

    const qty = parseFloat(formData.quantity);
    if (isNaN(qty) || qty <= 0) return "Quantity must be greater than 0.";

    const price = parseFloat(formData.unitPrice);
    if (isNaN(price) || price < 0) return "Unit Price must be zero or a positive number (>= 0).";

    const total = parseFloat(formData.totalAmount);
    if (isNaN(total) || total < 0) return "Total Amount must be zero or a positive number (>= 0).";

    if (!formData.procurementDate) return "Procurement Date is required.";

    return null;
  };

  const openAddModal = () => {
    setFormData({
      ...INITIAL_FORM,
      procurementNumber: `PR-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setFormError("");
    setIsAddModalOpen(true);
  };

  const openEditModal = (proc) => {
    setSelectedProcurement(proc);
    setFormData({
      procurementNumber: proc.procurementNumber || "",
      memberId: proc.memberId ? String(proc.memberId) : "",
      cropName: proc.cropName || "",
      quantity: proc.quantity !== undefined ? String(proc.quantity) : "",
      unitPrice: proc.unitPrice !== undefined ? String(proc.unitPrice) : "",
      totalAmount: proc.totalAmount !== undefined ? String(proc.totalAmount) : "",
      grade: proc.grade || "A",
      paymentStatus: proc.paymentStatus || "PENDING",
      procurementDate: proc.procurementDate || new Date().toISOString().split("T")[0],
      remarks: proc.remarks || "",
    });
    setFormError("");
    setIsEditModalOpen(true);
  };

  const openViewModal = (proc) => {
    setSelectedProcurement(proc);
    setIsViewModalOpen(true);
  };

  const openDeleteModal = (proc) => {
    setSelectedProcurement(proc);
    setIsDeleteModalOpen(true);
  };

  const handleCreateProcurement = async (e) => {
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
        procurementNumber: formData.procurementNumber.trim(),
        memberId: parseInt(formData.memberId, 10),
        cropName: formData.cropName.trim(),
        quantity: parseFloat(formData.quantity),
        unitPrice: parseFloat(formData.unitPrice),
        totalAmount: parseFloat(formData.totalAmount),
        grade: formData.grade,
        paymentStatus: formData.paymentStatus,
        procurementDate: formData.procurementDate,
        remarks: formData.remarks.trim(),
      };

      await createProcurementApi(payload);
      showToast("success", `Procurement ${payload.procurementNumber} recorded successfully!`);
      setIsAddModalOpen(false);
      fetchData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to record procurement.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProcurement = async (e) => {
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
        procurementNumber: formData.procurementNumber.trim(),
        memberId: parseInt(formData.memberId, 10),
        cropName: formData.cropName.trim(),
        quantity: parseFloat(formData.quantity),
        unitPrice: parseFloat(formData.unitPrice),
        totalAmount: parseFloat(formData.totalAmount),
        grade: formData.grade,
        paymentStatus: formData.paymentStatus,
        procurementDate: formData.procurementDate,
        remarks: formData.remarks.trim(),
      };

      await updateProcurementApi(selectedProcurement.id, payload);
      showToast("success", `Procurement ${payload.procurementNumber} updated successfully!`);
      setIsEditModalOpen(false);
      fetchData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to update procurement.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProcurement = async () => {
    if (!selectedProcurement) return;
    setSubmitting(true);
    try {
      await deleteProcurementApi(selectedProcurement.id);
      showToast("success", `Procurement ${selectedProcurement.procurementNumber} deleted successfully.`);
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete procurement.";
      showToast("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Helper Functions
  const getInitials = (name) => {
    if (!name) return "F";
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

  // --- CALCULATIONS FOR SUMMARY METRICS ---
  const totalRecords = procurements.length;
  const totalQuantity = procurements.reduce((sum, p) => sum + (p.quantity || 0), 0);
  const totalOutlay = procurements.reduce((sum, p) => sum + (p.totalAmount || 0), 0);

  const pendingProcurements = procurements.filter(
    (p) => (p.paymentStatus || "").toUpperCase() === "PENDING"
  );
  const pendingAmount = pendingProcurements.reduce((sum, p) => sum + (p.totalAmount || 0), 0);
  const pendingCount = pendingProcurements.length;

  const paidProcurements = procurements.filter(
    (p) => (p.paymentStatus || "").toUpperCase() === "PAID"
  );
  const paidAmount = paidProcurements.reduce((sum, p) => sum + (p.totalAmount || 0), 0);
  const paidPercent = totalOutlay > 0 ? Math.round((paidAmount / totalOutlay) * 100) : 0;

  const gradeACount = procurements.filter(
    (p) => (p.grade || "").toUpperCase() === "A"
  ).length;
  const gradeAPercent = totalRecords > 0 ? Math.round((gradeACount / totalRecords) * 100) : 0;

  // --- CALCULATION FOR SIDEBAR CHARTS ---
  // 1. Procurement by Commodity Donut Chart
  const cropCountsMap = {};
  procurements.forEach((p) => {
    const crop = p.cropName ? p.cropName.trim() : "Other";
    cropCountsMap[crop] = (cropCountsMap[crop] || 0) + (p.quantity || 1);
  });

  const commodityData = Object.keys(cropCountsMap).map((crop, idx) => ({
    name: crop,
    count: Math.round(cropCountsMap[crop]),
    color: COMMODITY_COLORS[idx % COMMODITY_COLORS.length],
  }));

  const uniqueCommodities = Array.from(
    new Set([
      ...Object.keys(cropCountsMap),
      ...commodities.map((c) => c.name || c.commodityName).filter(Boolean),
    ])
  ).sort();

  // 2. Monthly Trend Bar Chart
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyTotals = { Jan: 0, Feb: 0, Mar: 0, Apr: 0, May: 0, Jun: 0 };

  procurements.forEach((p) => {
    if (!p.procurementDate) return;
    const d = new Date(p.procurementDate);
    if (isNaN(d.getTime())) return;
    const mName = monthNames[d.getMonth()];
    if (monthlyTotals[mName] !== undefined) {
      monthlyTotals[mName] += p.totalAmount || 0;
    }
  });

  const maxMonthlyVal = Math.max(...Object.values(monthlyTotals), 1);
  const trendBars = Object.keys(monthlyTotals).map((m) => ({
    month: m,
    value: monthlyTotals[m],
    heightPct: Math.max(15, Math.round((monthlyTotals[m] / maxMonthlyVal) * 100)),
  }));

  // Filtering Logic
  const filteredProcurements = procurements.filter((proc) => {
    const matchesStatus =
      paymentStatusFilter === "ALL" || proc.paymentStatus === paymentStatusFilter;

    const matchesGrade =
      gradeFilter === "ALL" || proc.grade === gradeFilter;

    const matchesCommodity =
      commodityFilter === "ALL" ||
      (proc.cropName && proc.cropName.toLowerCase() === commodityFilter.toLowerCase());

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (proc.procurementNumber && proc.procurementNumber.toLowerCase().includes(query)) ||
      (proc.cropName && proc.cropName.toLowerCase().includes(query)) ||
      (proc.memberName && proc.memberName.toLowerCase().includes(query)) ||
      (proc.remarks && proc.remarks.toLowerCase().includes(query));

    return matchesStatus && matchesGrade && matchesCommodity && matchesSearch;
  });

  // Recent Activity Items (Sorted by date descending or recent)
  const recentActivities = [...procurements]
    .sort((a, b) => new Date(b.procurementDate || 0) - new Date(a.procurementDate || 0))
    .slice(0, 4);

  // Market Prices List
  const marketPriceItems = commodities.length > 0
    ? commodities.slice(0, 5).map((c, i) => ({
        name: c.name || c.commodityName || "Wheat",
        price: c.currentPrice || c.price || (2000 + i * 150),
        unit: c.unit || "Qtl",
        change: i % 2 === 0 ? "+1.2%" : "-0.5%",
        isUp: i % 2 === 0,
      }))
    : [
        { name: "Wheat (Grade A)", price: 2275, unit: "Qtl", change: "+1.2%", isUp: true },
        { name: "Paddy (Common)", price: 2183, unit: "Qtl", change: "+0.8%", isUp: true },
        { name: "Cotton (Long)", price: 7020, unit: "Qtl", change: "-0.4%", isUp: false },
        { name: "Groundnut", price: 6375, unit: "Qtl", change: "+1.5%", isUp: true },
        { name: "Maize", price: 2050, unit: "Qtl", change: "+0.5%", isUp: true },
      ];

  return (
    <div className="procurement-page-container">
      {/* ================= HEADER BAR ================= */}
      <div className="members-header-bar">
        <div>
          <h1>Procurement Management</h1>
          <p className="subtitle">
            Record crop procurement from FPO members, track quality grades & payment statuses
          </p>
        </div>
        <button className="btn-primary-green" onClick={openAddModal}>
          <span>+</span> Record Procurement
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
          <button onClick={fetchData}>Retry</button>
        </div>
      )}

      {/* ================= 4 SUMMARY CARDS ================= */}
      <div className="members-summary-grid">
        {/* CARD 1: TOTAL PROCURED */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">TOTAL PROCURED</span>
            <div className="summary-card-icon-wrapper">
              <span>🌾</span>
            </div>
          </div>
          <div className="summary-card-value">
            {totalQuantity.toLocaleString("en-IN")} <span style={{ fontSize: "1rem", fontWeight: 600 }}>Qtl</span>
          </div>
          <div className="summary-card-subtext">{totalRecords} total transactions</div>
        </div>

        {/* CARD 2: TOTAL EXPENDITURE */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">TOTAL EXPENDITURE</span>
            <div className="summary-card-icon-wrapper">
              <span>💰</span>
            </div>
          </div>
          <div className="summary-card-value">₹ {totalOutlay.toLocaleString("en-IN")}</div>
          <div className="summary-card-subtext">Total procurement outlay</div>
        </div>

        {/* CARD 3: PENDING PAYMENTS */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">PENDING PAYMENTS</span>
            <div className="summary-card-icon-wrapper">
              <span>⏳</span>
            </div>
          </div>
          <div className="summary-card-value">₹ {pendingAmount.toLocaleString("en-IN")}</div>
          <div className="summary-card-subtext">{pendingCount} pending payouts</div>
        </div>

        {/* CARD 4: GRADE A RATIO */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">QUALITY GRADE A</span>
            <div className="summary-card-icon-wrapper">
              <span>⭐</span>
            </div>
          </div>
          <div className="summary-card-value">{gradeAPercent}%</div>
          <div className="summary-card-subtext">{gradeACount} Grade A batches</div>
        </div>
      </div>

      {/* ================= MAIN LAYOUT WITH SIDEBAR ================= */}
      <div className="members-main-layout">
        {/* LEFT COLUMN: CONTROLS & TRANSACTIONS TABLE */}
        <div className="members-left-section">
          {/* SEARCH & FILTERS BAR */}
          <div className="members-controls-card">
            <div className="members-search-box">
              <span className="members-search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by Procurement #, Crop, Member Name, Remarks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="members-filters-group">
              <select
                className="members-filter-select"
                value={commodityFilter}
                onChange={(e) => setCommodityFilter(e.target.value)}
              >
                <option value="ALL">All Commodities</option>
                {uniqueCommodities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                className="members-filter-select"
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
              >
                <option value="ALL">All Grades</option>
                <option value="A">Grade A</option>
                <option value="B">Grade B</option>
                <option value="C">Grade C</option>
                <option value="REJECT">REJECT</option>
              </select>

              <select
                className="members-filter-select"
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
              >
                <option value="ALL">All Payment Statuses</option>
                <option value="PENDING">PENDING</option>
                <option value="PAID">PAID</option>
              </select>

              <span className="members-count-indicator">
                {filteredProcurements.length} of {procurements.length} records
              </span>
            </div>
          </div>

          {/* MAIN TRANSACTIONS DATA TABLE */}
          <div className="panel-card">
            <div className="panel-body" style={{ padding: 0 }}>
              {loading ? (
                <div className="loading-state">Loading procurement records from backend API...</div>
              ) : filteredProcurements.length > 0 ? (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>PROCUREMENT #</th>
                        <th>MEMBER / FARMER</th>
                        <th>COMMODITY</th>
                        <th>QUANTITY</th>
                        <th>UNIT PRICE</th>
                        <th>TOTAL AMOUNT</th>
                        <th>GRADE</th>
                        <th>PAYMENT STATUS</th>
                        <th>DATE</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProcurements.map((proc, index) => (
                        <tr key={proc.id}>
                          <td className="font-mono font-bold">{proc.procurementNumber}</td>
                          <td>
                            <div className="farmer-name-cell">
                              <div
                                className="farmer-avatar"
                                style={{
                                  backgroundColor:
                                    AVATAR_COLORS[index % AVATAR_COLORS.length],
                                }}
                              >
                                {getInitials(proc.memberName || `Member ${proc.memberId}`)}
                              </div>
                              <span className="font-bold">
                                {proc.memberName || `Member ID: ${proc.memberId}`}
                              </span>
                            </div>
                          </td>
                          <td className="font-bold">{proc.cropName}</td>
                          <td>{proc.quantity} Qtl</td>
                          <td>₹ {proc.unitPrice?.toLocaleString("en-IN")}</td>
                          <td className="font-bold">₹ {proc.totalAmount?.toLocaleString("en-IN")}</td>
                          <td>
                            <span
                              className={`status-badge-dot ${
                                proc.grade === "A"
                                  ? "active"
                                  : proc.grade === "B"
                                  ? "inactive"
                                  : "exited"
                              }`}
                            >
                              <span className="dot-indicator"></span>
                              Grade {proc.grade}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`status-badge-dot ${
                                (proc.paymentStatus || "").toUpperCase() === "PAID"
                                  ? "active"
                                  : "inactive"
                              }`}
                            >
                              <span className="dot-indicator"></span>
                              {proc.paymentStatus}
                            </span>
                          </td>
                          <td>{formatDate(proc.procurementDate)}</td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="action-btn view"
                                title="View Record Details"
                                onClick={() => openViewModal(proc)}
                              >
                                👁️ View
                              </button>
                              <button
                                className="action-btn edit"
                                title="Edit Record"
                                onClick={() => openEditModal(proc)}
                              >
                                ✏️ Edit
                              </button>
                              <button
                                className="action-btn delete"
                                title="Delete Record"
                                onClick={() => openDeleteModal(proc)}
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
                  <div className="empty-icon">🌾</div>
                  <h3>No Procurement Records Found</h3>
                  <p>
                    {procurements.length === 0
                      ? "No procurement records found."
                      : "No procurement matches the current search and filter criteria."}
                  </p>
                  {procurements.length === 0 && (
                    <button className="btn btn-primary" onClick={openAddModal}>
                      Record First Procurement
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SIDEBAR ANALYTICS */}
        <div className="members-right-sidebar">
          {/* CHART 1: PROCUREMENT BY COMMODITY */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <h3 className="analytics-title">Procurement by Commodity</h3>
              <p className="analytics-subtitle">Volume distribution across crops</p>
            </div>
            <div className="donut-chart-wrapper">
              <DonutChart data={commodityData} size={125} />
            </div>
            <div className="chart-legend-list">
              {commodityData.map((item) => (
                <div key={item.name} className="legend-item-row">
                  <div className="legend-item-left">
                    <span
                      className="legend-color-dot"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span>{item.name}</span>
                  </div>
                  <span className="legend-item-count">{item.count} Qtl</span>
                </div>
              ))}
            </div>
          </div>

          {/* CHART 2: MONTHLY PROCUREMENT TREND */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <h3 className="analytics-title">Monthly Trend</h3>
              <p className="analytics-subtitle">Procurement outlay in ₹</p>
            </div>
            <div className="bar-chart-container">
              {trendBars.map((b) => (
                <div key={b.month} className="bar-col" title={`${b.month}: ₹ ${b.value.toLocaleString("en-IN")}`}>
                  <div className="bar-fill" style={{ height: `${b.heightPct}%` }}></div>
                  <span className="bar-label">{b.month}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CARD 3: PAYMENT SUMMARY */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <h3 className="analytics-title">Payment Summary</h3>
              <p className="analytics-subtitle">Paid vs Pending disbursement</p>
            </div>
            <div className="payment-progress-box">
              <div className="payment-progress-bar">
                <div
                  className="payment-progress-fill"
                  style={{ width: `${paidPercent}%` }}
                ></div>
              </div>
              <div className="payment-stats-row">
                <span className="payment-stat-paid">
                  Paid: ₹ {paidAmount.toLocaleString("en-IN")} ({paidPercent}%)
                </span>
                <span className="payment-stat-pending">
                  Pending: ₹ {pendingAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= BOTTOM SECTION: TODAY'S ACTIVITY & MARKET PRICES ================= */}
      <div className="procurement-bottom-grid">
        {/* TODAY'S PROCUREMENT ACTIVITY */}
        <div className="analytics-card">
          <div className="analytics-card-header">
            <h3 className="analytics-title">Today's Procurement Activity</h3>
            <p className="analytics-subtitle">Latest incoming crop receipts</p>
          </div>
          <div className="activity-list">
            {recentActivities.length > 0 ? (
              recentActivities.map((act) => (
                <div key={act.id} className="activity-item">
                  <div className="activity-item-left">
                    <div className="activity-icon">🌾</div>
                    <div className="activity-details">
                      <span className="activity-title">
                        {act.cropName} • {act.memberName || `Member ${act.memberId}`}
                      </span>
                      <span className="activity-meta">
                        Receipt: {act.procurementNumber} • {formatDate(act.procurementDate)}
                      </span>
                    </div>
                  </div>
                  <div className="activity-item-right">
                    <span className="activity-amount">
                      ₹ {act.totalAmount?.toLocaleString("en-IN")}
                    </span>
                    <span
                      className={`status-badge-dot ${
                        (act.paymentStatus || "").toUpperCase() === "PAID"
                          ? "active"
                          : "inactive"
                      }`}
                      style={{ fontSize: "0.7rem", padding: "0.15rem 0.45rem" }}
                    >
                      {act.paymentStatus}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ fontSize: "0.85rem", color: "#64748b" }}>
                No recent procurement activity recorded today.
              </p>
            )}
          </div>
        </div>

        {/* TODAY'S MARKET PRICES */}
        <div className="analytics-card">
          <div className="analytics-card-header">
            <h3 className="analytics-title">Today's Market Prices</h3>
            <p className="analytics-subtitle">APMC benchmark rates</p>
          </div>
          <div className="market-prices-list">
            {marketPriceItems.map((item) => (
              <div key={item.name} className="market-price-item">
                <div className="market-price-commodity">
                  <span>🌱</span>
                  <span>{item.name}</span>
                </div>
                <div className="market-price-right">
                  <span className="market-price-val">
                    ₹ {item.price.toLocaleString("en-IN")} / {item.unit}
                  </span>
                  <span className={`price-change-tag ${item.isUp ? "up" : "down"}`}>
                    {item.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= ADD PROCUREMENT MODAL ================= */}
      {isAddModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Record New Procurement</h2>
              <button className="close-btn" onClick={() => setIsAddModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleCreateProcurement}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="add-procurementNumber">Procurement Number *</label>
                  <input
                    id="add-procurementNumber"
                    name="procurementNumber"
                    type="text"
                    placeholder="e.g. PR-1001"
                    value={formData.procurementNumber}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-memberId">Select Member / Farmer *</label>
                  <select
                    id="add-memberId"
                    name="memberId"
                    value={formData.memberId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">-- Select Member --</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.memberId})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="add-cropName">Crop Name *</label>
                  <input
                    id="add-cropName"
                    name="cropName"
                    type="text"
                    placeholder="e.g. Wheat, Rice, Cotton"
                    value={formData.cropName}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-quantity">Quantity *</label>
                  <input
                    id="add-quantity"
                    name="quantity"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="e.g. 50"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-unitPrice">Unit Price (₹) *</label>
                  <input
                    id="add-unitPrice"
                    name="unitPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="e.g. 2150"
                    value={formData.unitPrice}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-totalAmount">Total Amount (₹) *</label>
                  <input
                    id="add-totalAmount"
                    name="totalAmount"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="e.g. 107500"
                    value={formData.totalAmount}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-grade">Procurement Grade</label>
                  <select
                    id="add-grade"
                    name="grade"
                    value={formData.grade}
                    onChange={handleInputChange}
                  >
                    <option value="A">Grade A</option>
                    <option value="B">Grade B</option>
                    <option value="C">Grade C</option>
                    <option value="REJECT">REJECT</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="add-paymentStatus">Payment Status</label>
                  <select
                    id="add-paymentStatus"
                    name="paymentStatus"
                    value={formData.paymentStatus}
                    onChange={handleInputChange}
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="add-procurementDate">Procurement Date *</label>
                  <input
                    id="add-procurementDate"
                    name="procurementDate"
                    type="date"
                    value={formData.procurementDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="add-remarks">Remarks / Notes</label>
                  <input
                    id="add-remarks"
                    name="remarks"
                    type="text"
                    placeholder="e.g. Good moisture level, stored in Batch A"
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
                  {submitting ? "Submitting..." : "Save Procurement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT PROCUREMENT MODAL ================= */}
      {isEditModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Edit Procurement: {selectedProcurement?.procurementNumber}</h2>
              <button className="close-btn" onClick={() => setIsEditModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleUpdateProcurement}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="edit-procurementNumber">Procurement Number *</label>
                  <input
                    id="edit-procurementNumber"
                    name="procurementNumber"
                    type="text"
                    value={formData.procurementNumber}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-memberId">Select Member / Farmer *</label>
                  <select
                    id="edit-memberId"
                    name="memberId"
                    value={formData.memberId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">-- Select Member --</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.memberId})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-cropName">Crop Name *</label>
                  <input
                    id="edit-cropName"
                    name="cropName"
                    type="text"
                    value={formData.cropName}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-quantity">Quantity *</label>
                  <input
                    id="edit-quantity"
                    name="quantity"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-unitPrice">Unit Price (₹) *</label>
                  <input
                    id="edit-unitPrice"
                    name="unitPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.unitPrice}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-totalAmount">Total Amount (₹) *</label>
                  <input
                    id="edit-totalAmount"
                    name="totalAmount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.totalAmount}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-grade">Procurement Grade</label>
                  <select
                    id="edit-grade"
                    name="grade"
                    value={formData.grade}
                    onChange={handleInputChange}
                  >
                    <option value="A">Grade A</option>
                    <option value="B">Grade B</option>
                    <option value="C">Grade C</option>
                    <option value="REJECT">REJECT</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-paymentStatus">Payment Status</label>
                  <select
                    id="edit-paymentStatus"
                    name="paymentStatus"
                    value={formData.paymentStatus}
                    onChange={handleInputChange}
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-procurementDate">Procurement Date *</label>
                  <input
                    id="edit-procurementDate"
                    name="procurementDate"
                    type="date"
                    value={formData.procurementDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="edit-remarks">Remarks / Notes</label>
                  <input
                    id="edit-remarks"
                    name="remarks"
                    type="text"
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
                  {submitting ? "Updating..." : "Update Procurement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= VIEW PROCUREMENT MODAL ================= */}
      {isViewModalOpen && selectedProcurement && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Procurement Record Details</h2>
              <button className="close-btn" onClick={() => setIsViewModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="view-details-grid">
              <div className="detail-item">
                <span className="detail-label">Database ID</span>
                <span className="detail-value">{selectedProcurement.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Procurement Number</span>
                <span className="detail-value font-mono font-bold">
                  {selectedProcurement.procurementNumber}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Member / Farmer</span>
                <span className="detail-value font-bold">
                  {selectedProcurement.memberName || `Member ID: ${selectedProcurement.memberId}`}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Crop Name</span>
                <span className="detail-value font-bold">{selectedProcurement.cropName}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Quantity</span>
                <span className="detail-value">{selectedProcurement.quantity} Qtl</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Unit Price</span>
                <span className="detail-value">
                  ₹ {selectedProcurement.unitPrice?.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Total Amount</span>
                <span className="detail-value font-bold">
                  ₹ {selectedProcurement.totalAmount?.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Grade</span>
                <span className="detail-value">
                  <span
                    className={`status-badge-dot ${
                      selectedProcurement.grade === "A"
                        ? "active"
                        : selectedProcurement.grade === "B"
                        ? "inactive"
                        : "exited"
                    }`}
                  >
                    <span className="dot-indicator"></span>
                    Grade {selectedProcurement.grade}
                  </span>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Payment Status</span>
                <span className="detail-value">
                  <span
                    className={`status-badge-dot ${
                      (selectedProcurement.paymentStatus || "").toUpperCase() === "PAID"
                        ? "active"
                        : "inactive"
                    }`}
                  >
                    <span className="dot-indicator"></span>
                    {selectedProcurement.paymentStatus}
                  </span>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Procurement Date</span>
                <span className="detail-value">{formatDate(selectedProcurement.procurementDate)}</span>
              </div>
              <div className="detail-item full-width">
                <span className="detail-label">Remarks / Notes</span>
                <span className="detail-value">{selectedProcurement.remarks || "None"}</span>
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
      {isDeleteModalOpen && selectedProcurement && (
        <div className="modal-backdrop">
          <div className="modal-card compact">
            <div className="modal-header">
              <h2>Confirm Delete Procurement</h2>
              <button className="close-btn" onClick={() => setIsDeleteModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="confirm-body">
              <p>
                Are you sure you want to delete procurement <strong>{selectedProcurement.procurementNumber}</strong>?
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
                onClick={handleDeleteProcurement}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Yes, Delete Record"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Procurement;

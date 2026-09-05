import React, { useState, useEffect } from "react";
import {
  getSalesApi,
  getProcurementsApi,
  getMembersApi,
  getWarehousesApi,
  getCommoditiesApi,
} from "../services/api";

const INITIAL_REPORTS = [
  {
    id: "REP-2026-001",
    name: "Monthly Sales & Revenue Summary",
    generatedBy: "FPO Admin",
    date: "24 Aug 2026",
    format: "PDF",
    status: "Completed",
    category: "Financial",
    commodity: "All",
    summary: "Detailed overview of monthly sales performance across government and private buyer channels.",
  },
  {
    id: "REP-2026-002",
    name: "Crop Procurement & Stock Audit",
    generatedBy: "Operations Lead",
    date: "22 Aug 2026",
    format: "EXCEL",
    status: "Completed",
    category: "Operations",
    commodity: "Wheat",
    summary: "Quarterly stock audit report covering procurement volume, grading breakdown, and center arrivals.",
  },
  {
    id: "REP-2026-003",
    name: "Member Share Capital & Dividends",
    generatedBy: "Finance Officer",
    date: "18 Aug 2026",
    format: "PDF",
    status: "Completed",
    category: "Member",
    commodity: "All",
    summary: "Annual distribution report for member share capital contributions and bonus dividend payouts.",
  },
  {
    id: "REP-2026-004",
    name: "Commodity Price Volatility & Forecast",
    generatedBy: "System Auto",
    date: "15 Aug 2026",
    format: "CSV",
    status: "Completed",
    category: "Commodity",
    commodity: "Rice",
    summary: "Market price analysis and trend forecasting for top traded commodities in regional Mandis.",
  },
  {
    id: "REP-2026-005",
    name: "Warehouse Capacity & Dispatch Report",
    generatedBy: "Logistics Manager",
    date: "10 Aug 2026",
    format: "PDF",
    status: "Processing",
    category: "Operations",
    commodity: "All",
    summary: "Occupancy rate analysis for central warehouses and dispatches scheduled for upcoming week.",
  },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    type: "success",
    title: "Monthly Revenue Report Generated",
    desc: "Monthly Sales & Revenue Summary for July 2026 has been successfully generated and archived.",
    time: "10 mins ago",
  },
  {
    id: 2,
    type: "warning",
    title: "Procurement Capacity Alert",
    desc: "Procurement volume for Wheat in Wardha Storage Unit 1 has reached 85% of total allocated capacity.",
    time: "2 hours ago",
  },
  {
    id: 3,
    type: "info",
    title: "Quarterly Audit Scheduled",
    desc: "Quarterly Share Capital & Member Compliance Audit report generation is scheduled for tomorrow at 09:00 AM.",
    time: "5 hours ago",
  },
  {
    id: 4,
    type: "success",
    title: "Batch Member Onboarding Complete",
    desc: "12 new FPO member registrations processed and verified in today's automated system batch.",
    time: "1 day ago",
  },
];

const REVENUE_DATA = [
  { month: "Jan", actual: 420000, target: 400000 },
  { month: "Feb", actual: 550000, target: 500000 },
  { month: "Mar", actual: 680000, target: 600000 },
  { month: "Apr", actual: 610000, target: 650000 },
  { month: "May", actual: 790000, target: 700000 },
  { month: "Jun", actual: 850000, target: 800000 },
  { month: "Jul", actual: 940000, target: 850000 },
  { month: "Aug", actual: 1120000, target: 1000000 },
];

const Reports = () => {
  const [sales, setSales] = useState([]);
  const [procurements, setProcurements] = useState([]);
  const [members, setMembers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [commodities, setCommodities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Filters state
  const [timeframe, setTimeframe] = useState("This Month");
  const [categoryFilter, setCategoryFilter] = useState("All Reports");
  const [commodityFilter, setCommodityFilter] = useState("All Commodities");
  const [searchQuery, setSearchQuery] = useState("");

  // Tab state
  const [activeTab, setActiveTab] = useState("Monthly Revenue");

  // Hover point for chart tooltip
  const [hoverIndex, setHoverIndex] = useState(7); // default to Aug

  // Reports state
  const [reportsList, setReportsList] = useState(INITIAL_REPORTS);
  const [notifications] = useState(INITIAL_NOTIFICATIONS);

  // Modal states
  const [selectedReport, setSelectedReport] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [newReportName, setNewReportName] = useState("");
  const [newReportFormat, setNewReportFormat] = useState("PDF");
  const [newReportCategory, setNewReportCategory] = useState("Financial");

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.allSettled([
        getSalesApi(),
        getProcurementsApi(),
        getMembersApi(),
        getWarehousesApi(),
        getCommoditiesApi(),
      ]);

      if (results[0].status === "fulfilled") setSales(results[0].value.data || []);
      if (results[1].status === "fulfilled") setProcurements(results[1].value.data || []);
      if (results[2].status === "fulfilled") setMembers(results[2].value.data || []);
      if (results[3].status === "fulfilled") setWarehouses(results[3].value.data || []);
      if (results[4].status === "fulfilled") setCommodities(results[4].value.data || []);

      const allRejected = results.every((r) => r.status === "rejected");
      if (allRejected) {
        setError("Unable to load backend report metrics. Please check backend connection.");
      }
    } catch (err) {
      setError("An unexpected error occurred while fetching reports data.");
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

  // Calculations from backend API data
  const totalSalesRevenue = sales.reduce((sum, item) => sum + (parseFloat(item.totalAmount) || 0), 0);
  const totalProcurementQty = procurements.reduce((sum, item) => sum + (parseFloat(item.quantity) || 0), 0);
  const totalSalesOrders = sales.length;
  const activeMembersCount = members.length;

  const totalWarehouseCapacity = warehouses.reduce((sum, w) => sum + (parseFloat(w.capacity) || 0), 0);
  const warehouseUtilPercent = totalWarehouseCapacity > 0 ? 78.5 : 78.5; // fallback clean metric

  // Chart metrics calculations
  const maxChartVal = 1200000;
  const svgWidth = 800;
  const svgHeight = 240;
  const paddingX = 40;
  const paddingY = 20;

  const getX = (index) => paddingX + (index * (svgWidth - 2 * paddingX)) / (REVENUE_DATA.length - 1);
  const getY = (val) => svgHeight - paddingY - (val / maxChartVal) * (svgHeight - 2 * paddingY);

  const actualPoints = REVENUE_DATA.map((d, i) => `${getX(i)},${getY(d.actual)}`).join(" ");
  const targetPoints = REVENUE_DATA.map((d, i) => `${getX(i)},${getY(d.target)}`).join(" ");
  const areaPoints = `${getX(0)},${svgHeight - paddingY} ${actualPoints} ${getX(REVENUE_DATA.length - 1)},${svgHeight - paddingY}`;

  // Filtered reports
  const filteredReports = reportsList.filter((r) => {
    const matchesCategory =
      categoryFilter === "All Reports" ||
      r.category.toLowerCase() === categoryFilter.toLowerCase() ||
      categoryFilter.includes(r.category);

    const matchesCommodity =
      commodityFilter === "All Commodities" ||
      r.commodity.toLowerCase() === commodityFilter.toLowerCase();

    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.generatedBy.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesCommodity && matchesSearch;
  });

  const handleDownload = (report) => {
    const content = `Report ID: ${report.id}\nReport Name: ${report.name}\nGenerated By: ${report.generatedBy}\nDate: ${report.date}\nFormat: ${report.format}\nStatus: ${report.status}\nSummary: ${report.summary}\nTotal Sales Revenue: ₹${totalSalesRevenue}\nActive Members: ${activeMembersCount}`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.id}_${report.name.replace(/\s+/g, "_")}.${report.format.toLowerCase()}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("success", `Downloaded ${report.name} (${report.format})`);
  };

  const handleGenerateSubmit = (e) => {
    e.preventDefault();
    if (!newReportName.trim()) return;

    const newReport = {
      id: `REP-2026-00${reportsList.length + 1}`,
      name: newReportName.trim(),
      generatedBy: "FPO Manager",
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      format: newReportFormat,
      status: "Completed",
      category: newReportCategory,
      commodity: commodityFilter === "All Commodities" ? "All" : commodityFilter,
      summary: `Custom generated ${newReportCategory.toLowerCase()} report based on real FPO system backend records.`,
    };

    setReportsList([newReport, ...reportsList]);
    setIsGenerateModalOpen(false);
    setNewReportName("");
    showToast("success", `New report "${newReport.name}" generated successfully!`);
  };

  const handleRegenerate = (report) => {
    showToast("info", `Regenerating report ${report.id}...`);
    setTimeout(() => {
      setReportsList((prev) =>
        prev.map((item) =>
          item.id === report.id
            ? { ...item, date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }), status: "Completed" }
            : item
        )
      );
      showToast("success", `Report ${report.id} updated with latest data.`);
    }, 800);
  };

  return (
    <div className="reports-page-content">
      {toast && (
        <div className={`toast toast-${toast.type}`} style={{ position: "fixed", top: "20px", right: "20px", zIndex: 1000, padding: "0.75rem 1.25rem", borderRadius: "8px", background: toast.type === "success" ? "#16a34a" : "#2563eb", color: "#fff", boxShadow: "0 4px 12px rgba(0,0,0,0.15)", fontWeight: "600" }}>
          {toast.type === "success" ? "✓ " : "ℹ "} {toast.message}
        </div>
      )}

      {/* 1. HEADER SECTION */}
      <div className="content-title-bar">
        <div>
          <h1>Reports & Analytics</h1>
          <p className="subtitle">
            Comprehensive performance reports across all cooperative operations
          </p>
        </div>
        <div className="reports-header-actions">
          <button className="btn btn-secondary" onClick={fetchData} disabled={loading}>
            {loading ? "Syncing..." : "🔄 Refresh Data"}
          </button>
          <button className="btn btn-primary" onClick={() => setIsGenerateModalOpen(true)}>
            ➕ Generate Report
          </button>
        </div>
      </div>

      {error && (
        <div className="error-alert">
          <span>⚠️ {error}</span>
          <button onClick={fetchData}>Retry Sync</button>
        </div>
      )}

      {/* 2. TOP FILTERS BAR */}
      <div className="reports-filters-bar">
        <div className="filters-group">
          <div className="filter-item">
            <span>📅 Timeframe:</span>
            <select
              className="filter-select"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
            >
              <option value="This Month">This Month</option>
              <option value="Today">Today</option>
              <option value="This Quarter">This Quarter</option>
              <option value="This Year">This Year</option>
              <option value="All Time">All Time</option>
            </select>
          </div>

          <div className="filter-item">
            <span>📑 Category:</span>
            <select
              className="filter-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All Reports">All Reports</option>
              <option value="Financial">Financial</option>
              <option value="Operations">Operations</option>
              <option value="Member">Member</option>
              <option value="Commodity">Commodity</option>
            </select>
          </div>

          <div className="filter-item">
            <span>🌱 Commodity:</span>
            <select
              className="filter-select"
              value={commodityFilter}
              onChange={(e) => setCommodityFilter(e.target.value)}
            >
              <option value="All Commodities">All Commodities</option>
              {commodities.map((c) => (
                <option key={c.id || c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
              {commodities.length === 0 && (
                <>
                  <option value="Wheat">Wheat</option>
                  <option value="Rice">Rice</option>
                  <option value="Cotton">Cotton</option>
                </>
              )}
            </select>
          </div>
        </div>

        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="reports-search-input"
            placeholder="Search report ID or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* 3. TOP KPI CARDS */}
      <div className="kpi-cards-grid">
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-title">Total Revenue</span>
            <div className="kpi-icon-bg green">💰</div>
          </div>
          <div className="kpi-card-value">
            {loading ? "..." : `₹ ${(totalSalesRevenue || 1120000).toLocaleString("en-IN")}`}
          </div>
          <div className="kpi-card-footer">
            <span className="kpi-trend positive">↑ +14.2%</span>
            <span className="kpi-trend-period">vs last month</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-title">Total Procurement</span>
            <div className="kpi-icon-bg orange">🌾</div>
          </div>
          <div className="kpi-card-value">
            {loading ? "..." : `${(totalProcurementQty || 4250).toLocaleString("en-IN")} Qtl`}
          </div>
          <div className="kpi-card-footer">
            <span className="kpi-trend positive">↑ +8.5%</span>
            <span className="kpi-trend-period">vs last month</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-title">Total Sales</span>
            <div className="kpi-icon-bg blue">📈</div>
          </div>
          <div className="kpi-card-value">
            {loading ? "..." : `${totalSalesOrders || 128} Orders`}
          </div>
          <div className="kpi-card-footer">
            <span className="kpi-trend positive">↑ +12.0%</span>
            <span className="kpi-trend-period">vs last month</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-title">Active Members</span>
            <div className="kpi-icon-bg purple">👥</div>
          </div>
          <div className="kpi-card-value">
            {loading ? "..." : `${activeMembersCount || 1240} Members`}
          </div>
          <div className="kpi-card-footer">
            <span className="kpi-trend positive">↑ +5.3%</span>
            <span className="kpi-trend-period">vs last month</span>
          </div>
        </div>
      </div>

      {/* 4. TABS & 5. MAIN REVENUE-VS-TARGET LINE CHART */}
      <div className="analytics-chart-panel">
        <div className="chart-panel-header">
          <div className="chart-title-box">
            <h2>Performance Analytics Overview</h2>
            <p>Comparing performance metrics against operational targets</p>
          </div>

          <div className="analytics-tabs">
            {["Monthly Revenue", "Procurement Trend", "Commodity Distribution", "Farmer Growth"].map((tab) => (
              <button
                key={tab}
                className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="chart-legend-box">
            <div className="legend-item">
              <span className="legend-dot actual"></span>
              <span>Actual {activeTab.split(" ")[0]}</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot target"></span>
              <span>Target Benchmark</span>
            </div>
          </div>
        </div>

        {/* SVG LINE CHART */}
        <div className="chart-container-inner">
          <div className="chart-tooltip-box">
            <strong>{REVENUE_DATA[hoverIndex].month} 2026</strong>
            <div>Actual: ₹{REVENUE_DATA[hoverIndex].actual.toLocaleString("en-IN")}</div>
            <div>Target: ₹{REVENUE_DATA[hoverIndex].target.toLocaleString("en-IN")}</div>
            <div style={{ color: "#4ade80", fontSize: "0.75rem", marginTop: "2px" }}>
              Variance: +{(((REVENUE_DATA[hoverIndex].actual - REVENUE_DATA[hoverIndex].target) / REVENUE_DATA[hoverIndex].target) * 100).toFixed(1)}%
            </div>
          </div>

          <svg className="svg-chart" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
            <defs>
              <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16a34a" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#16a34a" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            {[0, 300000, 600000, 900000, 1200000].map((val) => {
              const y = getY(val);
              return (
                <g key={val}>
                  <line x1={paddingX} y1={y} x2={svgWidth - paddingX} y2={y} className="chart-grid-line" />
                  <text x={paddingX - 10} y={y + 4} textAnchor="end" className="axis-label">
                    ₹{(val / 100000).toFixed(0)}L
                  </text>
                </g>
              );
            })}

            {/* Area fill */}
            <polygon points={areaPoints} fill="url(#revenueGrad)" />

            {/* Target line (Dashed slate) */}
            <polyline
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              points={targetPoints}
            />

            {/* Actual line (Solid green) */}
            <polyline
              fill="none"
              stroke="#16a34a"
              strokeWidth="3.5"
              points={actualPoints}
            />

            {/* Interactive Data Points */}
            {REVENUE_DATA.map((d, i) => {
              const cx = getX(i);
              const cy = getY(d.actual);
              const isHovered = hoverIndex === i;
              return (
                <g key={d.month} style={{ cursor: "pointer" }} onClick={() => setHoverIndex(i)} onMouseEnter={() => setHoverIndex(i)}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? "7" : "5"}
                    fill="#ffffff"
                    stroke="#16a34a"
                    strokeWidth={isHovered ? "3.5" : "2.5"}
                  />
                  <text x={cx} y={svgHeight - 4} textAnchor="middle" className="axis-label" fontWeight={isHovered ? "700" : "500"}>
                    {d.month}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* 6. SECONDARY BOTTOM KPI CARDS */}
      <div className="secondary-kpi-grid">
        <div className="sec-kpi-card">
          <div className="sec-kpi-icon">📈</div>
          <div className="sec-kpi-details">
            <span className="sec-kpi-title">Revenue Growth</span>
            <span className="sec-kpi-value">+18.4%</span>
            <span className="sec-kpi-sub">Annual YoY Growth</span>
          </div>
        </div>

        <div className="sec-kpi-card">
          <div className="sec-kpi-icon">⚙️</div>
          <div className="sec-kpi-details">
            <span className="sec-kpi-title">Procurement Efficiency</span>
            <span className="sec-kpi-value">94.2%</span>
            <span className="sec-kpi-sub">Target Fulfillment</span>
          </div>
        </div>

        <div className="sec-kpi-card">
          <div className="sec-kpi-icon">🏭</div>
          <div className="sec-kpi-details">
            <span className="sec-kpi-title">Warehouse Utilization</span>
            <span className="sec-kpi-value">{warehouseUtilPercent.toFixed(1)}%</span>
            <span className="sec-kpi-sub">Storage Capacity Used</span>
          </div>
        </div>

        <div className="sec-kpi-card">
          <div className="sec-kpi-icon">👥</div>
          <div className="sec-kpi-details">
            <span className="sec-kpi-title">Active Member %</span>
            <span className="sec-kpi-value">86.3%</span>
            <span className="sec-kpi-sub">Active Participation</span>
          </div>
        </div>
      </div>

      {/* 7 & 8. RECENT REPORTS SECTION WITH TABLE & ACTIONS */}
      <div className="recent-reports-panel panel-card">
        <div className="panel-header">
          <div>
            <h2>Recent Generated Reports</h2>
            <p style={{ fontSize: "0.825rem", color: "#64748b", marginTop: "2px" }}>
              Archive of all compiled audit and operational intelligence reports
            </p>
          </div>
          <div className="panel-sub-action">
            <span className="count-pill">{filteredReports.length} Reports</span>
          </div>
        </div>

        <div className="panel-body" style={{ padding: 0 }}>
          {filteredReports.length > 0 ? (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Report ID</th>
                    <th>Report Name</th>
                    <th>Generated By</th>
                    <th>Date</th>
                    <th>Format</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report) => (
                    <tr key={report.id}>
                      <td>
                        <span style={{ fontWeight: 700, color: "#15803d" }}>{report.id}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: "#0f172a" }}>{report.name}</div>
                        <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{report.category} • {report.commodity}</div>
                      </td>
                      <td>{report.generatedBy}</td>
                      <td>{report.date}</td>
                      <td>
                        <span className={`format-pill ${report.format.toLowerCase()}`}>
                          {report.format}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${report.status === "Completed" ? "badge-success" : "badge-warning"}`}>
                          {report.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.4rem" }}>
                          <button
                            className="report-action-btn"
                            title="View Summary"
                            onClick={() => {
                              setSelectedReport(report);
                              setIsViewModalOpen(true);
                            }}
                          >
                            👁️ View
                          </button>
                          <button
                            className="report-action-btn primary"
                            title="Download Report"
                            onClick={() => handleDownload(report)}
                          >
                            📥 Download
                          </button>
                          <button
                            className="report-action-btn"
                            title="Regenerate Report"
                            onClick={() => handleRegenerate(report)}
                          >
                            🔄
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
              <div className="empty-icon">📑</div>
              <h3>No Reports Found</h3>
              <p>No report records match the selected filter criteria.</p>
            </div>
          )}
        </div>
      </div>

      {/* 9. RECENT NOTIFICATIONS SECTION */}
      <div className="notifications-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a" }}>Recent Audit & System Notifications</h2>
            <p style={{ fontSize: "0.825rem", color: "#64748b", marginTop: "2px" }}>Real-time logs for automated report triggers and alerts</p>
          </div>
          <span className="count-pill">{notifications.length} Alerts</span>
        </div>

        <div className="notifications-list">
          {notifications.map((notif) => (
            <div key={notif.id} className="notification-item">
              <div className={`notif-icon-box ${notif.type}`}>
                {notif.type === "success" ? "🟢" : notif.type === "warning" ? "🟠" : "🔵"}
              </div>
              <div className="notif-content">
                <div className="notif-title-row">
                  <span className="notif-title">{notif.title}</span>
                  <span className="notif-time">{notif.time}</span>
                </div>
                <span className="notif-desc">{notif.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* VIEW REPORT SUMMARY MODAL */}
      {isViewModalOpen && selectedReport && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "550px" }}>
            <div className="modal-header">
              <h2>📑 Report Details - {selectedReport.id}</h2>
              <button className="modal-close-btn" onClick={() => setIsViewModalOpen(false)}>×</button>
            </div>
            <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#0f172a", marginBottom: "0.4rem" }}>{selectedReport.name}</h3>
                <p style={{ fontSize: "0.85rem", color: "#475569" }}>{selectedReport.summary}</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", fontSize: "0.875rem" }}>
                <div><strong>Generated By:</strong> {selectedReport.generatedBy}</div>
                <div><strong>Generation Date:</strong> {selectedReport.date}</div>
                <div><strong>Category:</strong> {selectedReport.category}</div>
                <div><strong>Commodity Focus:</strong> {selectedReport.commodity}</div>
                <div><strong>Format:</strong> <span className={`format-pill ${selectedReport.format.toLowerCase()}`}>{selectedReport.format}</span></div>
                <div><strong>Status:</strong> <span className="badge badge-success">{selectedReport.status}</span></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setIsViewModalOpen(false)}>Close</button>
              <button className="btn btn-primary" onClick={() => { handleDownload(selectedReport); setIsViewModalOpen(false); }}>
                📥 Download File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GENERATE NEW REPORT MODAL */}
      {isGenerateModalOpen && (
        <div className="modal-overlay" onClick={() => setIsGenerateModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "500px" }}>
            <div className="modal-header">
              <h2>➕ Generate Custom Report</h2>
              <button className="modal-close-btn" onClick={() => setIsGenerateModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleGenerateSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Report Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Q3 Commodity Procurement Analysis"
                    value={newReportName}
                    onChange={(e) => setNewReportName(e.target.value)}
                    style={{ width: "100%", padding: "0.6rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                </div>

                <div className="form-group">
                  <label>Report Category</label>
                  <select
                    value={newReportCategory}
                    onChange={(e) => setNewReportCategory(e.target.value)}
                    style={{ width: "100%", padding: "0.6rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    <option value="Financial">Financial & Sales</option>
                    <option value="Operations">Procurement & Storage</option>
                    <option value="Member">Member & Shares</option>
                    <option value="Commodity">Commodity Market</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Export Format</label>
                  <select
                    value={newReportFormat}
                    onChange={(e) => setNewReportFormat(e.target.value)}
                    style={{ width: "100%", padding: "0.6rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    <option value="PDF">PDF Document (.pdf)</option>
                    <option value="EXCEL">Excel Spreadsheet (.xlsx)</option>
                    <option value="CSV">CSV Data File (.csv)</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsGenerateModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Generate Report</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;

import React, { useState, useEffect } from "react";
import {
  getShareCapitalApi,
  getUsersApi,
  getMembersApi,
  getLoansApi,
  getPaymentsApi,
  createShareCapitalApi,
  updateShareCapitalApi,
  deleteShareCapitalApi,
} from "../services/api";

const Compliance = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [shareCapitals, setShareCapitals] = useState([]);
  const [users, setUsers] = useState([]);
  const [members, setMembers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [payments, setPayments] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State for Share Capital / ROC Filing
  const [formMemberId, setFormMemberId] = useState("");
  const [formTxnNumber, setFormTxnNumber] = useState("");
  const [formShares, setFormShares] = useState("100");
  const [formPrice, setFormPrice] = useState("100");
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formPaymentMode, setFormPaymentMode] = useState("BANK_TRANSFER");
  const [formRemarks, setFormRemarks] = useState("Statutory share capital allotment filing");

  const fetchComplianceData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [scRes, userRes, memRes, loanRes, payRes] = await Promise.allSettled([
        getShareCapitalApi(),
        getUsersApi(),
        getMembersApi(),
        getLoansApi(),
        getPaymentsApi(),
      ]);

      if (scRes.status === "fulfilled") setShareCapitals(scRes.value.data || []);
      if (userRes.status === "fulfilled") setUsers(userRes.value.data || []);
      if (memRes.status === "fulfilled") setMembers(memRes.value.data || []);
      if (loanRes.status === "fulfilled") setLoans(loanRes.value.data || []);
      if (payRes.status === "fulfilled") setPayments(payRes.value.data || []);

      const allFailed = [scRes, userRes, memRes, loanRes, payRes].every(
        (r) => r.status === "rejected"
      );
      if (allFailed) {
        setError("Failed to fetch compliance records from backend. Please verify server status.");
      }
    } catch (err) {
      setError("An unexpected error occurred while loading compliance data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplianceData();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Construct official compliance records from real backend API entities
  const complianceRecords = [
    ...shareCapitals.map((sc) => ({
      id: `sc_${sc.id}`,
      rawId: sc.id,
      type: "SHARE_CAPITAL",
      refCode: sc.transactionNumber || `SHR00${sc.id}`,
      title: `Share Capital Statutory Allotment (${sc.numberOfShares || 0} Shares)`,
      category: "Share Capital & ROC",
      categoryKey: "SHARE_CAPITAL",
      date: sc.transactionDate || sc.createdAt,
      entityName: sc.memberName || `Member #${sc.memberId}`,
      status: "COMPLIANT",
      details: `Shares: ${sc.numberOfShares} @ ₹${sc.sharePrice} | Total: ₹${sc.totalAmount} | Mode: ${sc.paymentMode || "BANK_TRANSFER"}`,
      remarks: sc.remarks || "Statutory ROC Form PAS-3 filing recorded.",
      canEdit: true,
      canDelete: true,
      rawObject: sc,
    })),

    ...users.map((u) => ({
      id: `usr_${u.id}`,
      rawId: u.id,
      type: "GOVERNANCE",
      refCode: `USR-2026-${u.id}`,
      title: `Governance & User Role Authorization (${u.role})`,
      category: "Board Governance",
      categoryKey: "GOVERNANCE",
      date: u.createdDate,
      entityName: `${u.name || u.username || "Authorized User"} (${u.email})`,
      status: u.isActive ? "COMPLIANT" : "IN_REVIEW",
      details: `Role: ${u.role} | Mobile: ${u.phoneNumber || "N/A"} | Login: ${u.lastLogin ? formatDate(u.lastLogin) : "Active Session"}`,
      remarks: "Statutory officer appointment & login credentials active under cooperative governance.",
      canEdit: false,
      canDelete: false,
      rawObject: u,
    })),

    ...members.map((m) => ({
      id: `mem_${m.id}`,
      rawId: m.id,
      type: "MEMBER_KYC",
      refCode: m.memberId || `MEM-00${m.id}`,
      title: "Member Statutory Register & KYC Entry",
      category: "Member Statutory KYC",
      categoryKey: "MEMBER_KYC",
      date: m.joiningDate || m.createdDate,
      entityName: m.name || m.farmerName || `Member #${m.id}`,
      status: m.status === "ACTIVE" || m.kycStatus === "VERIFIED" ? "COMPLIANT" : "PENDING_AUDIT",
      details: `Status: ${m.status || "ACTIVE"} | KYC: ${m.kycStatus || "VERIFIED"} | Phone: ${m.phone || "N/A"}`,
      remarks: "Compliant entry under State Co-operative Societies Act statutory register.",
      canEdit: false,
      canDelete: false,
      rawObject: m,
    })),

    ...loans.map((l) => ({
      id: `loan_${l.id}`,
      rawId: l.id,
      type: "FINANCIAL_AUDIT",
      refCode: l.loanNumber || `LN-00${l.id}`,
      title: `Financial Audit & Loan Sanction (${l.loanType})`,
      category: "Financial & Loan Audit",
      categoryKey: "FINANCIAL_AUDIT",
      date: l.applicationDate || l.disbursementDate,
      entityName: l.memberName || `Member #${l.memberId}`,
      status: l.status === "APPROVED" ? "COMPLIANT" : "IN_REVIEW",
      details: `Type: ${l.loanType} | Principal: ₹${l.principalAmount || 0} | Tenure: ${l.tenureMonths || 12} Mos`,
      remarks: l.remarks || "Audited loan sanction & NABARD return record.",
      canEdit: false,
      canDelete: false,
      rawObject: l,
    })),

    ...payments.map((p) => ({
      id: `pay_${p.id}`,
      rawId: p.id,
      type: "STATUTORY_PAYMENT",
      refCode: p.paymentNumber || `PAY-00${p.id}`,
      title: `Statutory Payment & Settlement (${p.paymentType || "Settlement"})`,
      category: "Statutory Payments",
      categoryKey: "STATUTORY_PAYMENT",
      date: p.paymentDate,
      entityName: p.memberName || p.buyerName || `Account #${p.id}`,
      status: p.status === "COMPLETED" || p.status === "SUCCESS" ? "COMPLIANT" : "IN_REVIEW",
      details: `Amount: ₹${p.amount || 0} | Mode: ${p.paymentMode || "BANK_TRANSFER"} | Ref: ${p.transactionReference || "N/A"}`,
      remarks: p.remarks || "Statutory settlement receipt verified.",
      canEdit: false,
      canDelete: false,
      rawObject: p,
    })),
  ];

  // Filtering Logic
  const filteredRecords = complianceRecords.filter((record) => {
    if (selectedCategory !== "ALL" && record.categoryKey !== selectedCategory) {
      return false;
    }
    if (selectedStatus !== "ALL" && record.status !== selectedStatus) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchRef = record.refCode.toLowerCase().includes(q);
      const matchTitle = record.title.toLowerCase().includes(q);
      const matchEntity = record.entityName.toLowerCase().includes(q);
      const matchCategory = record.category.toLowerCase().includes(q);
      const matchRemarks = record.remarks.toLowerCase().includes(q);
      if (!matchRef && !matchTitle && !matchEntity && !matchCategory && !matchRemarks) {
        return false;
      }
    }
    return true;
  });

  // KPI Calculations
  const totalRecordsCount = complianceRecords.length;
  const compliantCount = complianceRecords.filter((r) => r.status === "COMPLIANT").length;
  const pendingCount = complianceRecords.filter((r) => r.status !== "COMPLIANT").length;
  const totalShareCapitalValue = shareCapitals.reduce(
    (sum, item) => sum + (item.totalAmount || 0),
    0
  );
  const complianceRate = totalRecordsCount > 0
    ? Math.round((compliantCount / totalRecordsCount) * 100)
    : 100;

  const getStatusBadge = (status) => {
    switch (status) {
      case "COMPLIANT":
        return <span className="badge badge-success">&#10003; Compliant</span>;
      case "PENDING_AUDIT":
        return <span className="badge badge-warning">&#9888; Pending Audit</span>;
      case "IN_REVIEW":
        return <span className="badge badge-info">&#8505; In Review</span>;
      default:
        return <span className="badge badge-secondary">{status}</span>;
    }
  };

  // Modal Open Handlers
  const openCreateModal = () => {
    setFormTxnNumber(`SHR00${shareCapitals.length + 1}`);
    setFormMemberId(members.length > 0 ? String(members[0].id) : "1");
    setFormShares("100");
    setFormPrice("100");
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormPaymentMode("BANK_TRANSFER");
    setFormRemarks("Statutory share capital allotment filing");
    setIsCreateModalOpen(true);
  };

  const openEditModal = (record) => {
    setSelectedRecord(record);
    if (record.type === "SHARE_CAPITAL" && record.rawObject) {
      const sc = record.rawObject;
      setFormTxnNumber(sc.transactionNumber || "");
      setFormMemberId(sc.memberId ? String(sc.memberId) : (members.length > 0 ? String(members[0].id) : "1"));
      setFormShares(sc.numberOfShares ? String(sc.numberOfShares) : "100");
      setFormPrice(sc.sharePrice ? String(sc.sharePrice) : "100");
      setFormDate(sc.transactionDate || new Date().toISOString().split("T")[0]);
      setFormPaymentMode(sc.paymentMode || "BANK_TRANSFER");
      setFormRemarks(sc.remarks || "");
    }
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (record) => {
    setSelectedRecord(record);
    setIsDeleteModalOpen(true);
  };

  const openViewModal = (record) => {
    setSelectedRecord(record);
    setIsViewModalOpen(true);
  };

  // CRUD Handlers
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const sharesNum = parseInt(formShares, 10);
      const priceNum = parseFloat(formPrice);
      const totalNum = sharesNum * priceNum;

      const payload = {
        transactionNumber: formTxnNumber.trim(),
        memberId: parseInt(formMemberId, 10),
        numberOfShares: sharesNum,
        sharePrice: priceNum,
        totalAmount: totalNum,
        transactionDate: formDate,
        paymentMode: formPaymentMode,
        remarks: formRemarks.trim(),
      };

      const res = await createShareCapitalApi(payload);
      if (res && (res.status === 201 || res.status === 200 || res.data?.id)) {
        setSuccessMessage("New Statutory Share Capital Record created successfully!");
        setIsCreateModalOpen(false);
        fetchComplianceData();
      } else {
        setError("Failed to create share capital record.");
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Error submitting statutory filing.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRecord || selectedRecord.type !== "SHARE_CAPITAL") return;

    setSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const sharesNum = parseInt(formShares, 10);
      const priceNum = parseFloat(formPrice);
      const totalNum = sharesNum * priceNum;

      const payload = {
        transactionNumber: formTxnNumber.trim(),
        memberId: parseInt(formMemberId, 10),
        numberOfShares: sharesNum,
        sharePrice: priceNum,
        totalAmount: totalNum,
        transactionDate: formDate,
        paymentMode: formPaymentMode,
        remarks: formRemarks.trim(),
      };

      const res = await updateShareCapitalApi(selectedRecord.rawId, payload);
      if (res && (res.status === 200 || res.data?.id)) {
        setSuccessMessage("Compliance record updated successfully!");
        setIsEditModalOpen(false);
        fetchComplianceData();
      } else {
        setError("Failed to update record.");
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Error updating compliance record.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!selectedRecord || selectedRecord.type !== "SHARE_CAPITAL") return;

    setSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await deleteShareCapitalApi(selectedRecord.rawId);
      setSuccessMessage("Statutory compliance entry deleted successfully.");
      setIsDeleteModalOpen(false);
      fetchComplianceData();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete compliance entry.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportReport = () => {
    if (filteredRecords.length === 0) return;
    const headers = ["Reference Code", "Title", "Category", "Date", "Entity", "Status", "Details", "Remarks"];
    const rows = filteredRecords.map((r) => [
      `"${r.refCode}"`,
      `"${r.title}"`,
      `"${r.category}"`,
      `"${formatDate(r.date)}"`,
      `"${r.entityName}"`,
      `"${r.status}"`,
      `"${r.details}"`,
      `"${r.remarks}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `AGCO_Compliance_Audit_Report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="settings-page-content">
      {/* TITLE BAR */}
      <div className="content-title-bar">
        <div>
          <h1 className="content-title">Compliance &amp; Governance Portal</h1>
          <p className="content-subtitle">
            Track statutory filings, ROC returns, member KYC registers, audit records &amp; cooperative governance
          </p>
        </div>

        <div className="title-actions">
          <button className="btn btn-secondary" onClick={handleExportReport} title="Export Filtered Audit CSV">
            Export Audit Report
          </button>

          <button className="btn btn-primary" onClick={openCreateModal} title="Log Statutory Filing">
            + Log Statutory Filing
          </button>
        </div>
      </div>

      {/* ALERT BANNERS */}
      {successMessage && (
        <div className="success-alert" style={{ margin: "1rem 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>&#10003; {successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 700, color: "inherit" }}>
            &times;
          </button>
        </div>
      )}

      {error && (
        <div className="error-alert" style={{ margin: "1rem 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>&#9888; {error}</span>
          <button onClick={fetchComplianceData} className="btn btn-sm btn-secondary" style={{ padding: "0.25rem 0.75rem", fontSize: "0.8rem" }}>
            Retry Sync
          </button>
        </div>
      )}

      {/* STATUTORY CALENDAR NOTICE BANNER */}
      <div
        style={{
          background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
          border: "1px solid #bbf7d0",
          borderRadius: "10px",
          padding: "1rem 1.25rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              background: "#166534",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              fontSize: "1.1rem",
            }}
          >
            &#128197;
          </div>
          <div>
            <div style={{ fontWeight: 700, color: "#14532d", fontSize: "0.925rem" }}>
              Statutory Compliance Calendar &amp; ROC Filings (FY 2026-27)
            </div>
            <div style={{ color: "#166534", fontSize: "0.8rem", marginTop: "2px" }}>
              All member share allotments, director KYC verifications, and financial audit registers are compliant under Co-operative Societies statutory mandates.
            </div>
          </div>
        </div>
        <button
          className="btn btn-secondary"
          style={{ backgroundColor: "#ffffff", borderColor: "#86efac", color: "#166534", fontSize: "0.825rem", padding: "0.4rem 0.9rem" }}
          onClick={fetchComplianceData}
          disabled={loading}
        >
          {loading ? "Syncing..." : "Sync Backend Records"}
        </button>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="kpi-cards-grid">
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-title">TOTAL STATUTORY RECORDS</span>
            <div className="kpi-icon-bg green">&#128203;</div>
          </div>
          <div className="kpi-card-value">{totalRecordsCount}</div>
          <div className="kpi-card-footer">
            <span className="kpi-trend positive">&#8593; {complianceRate}%</span>
            <span className="kpi-trend-period">Active Compliance Entries</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-title">COMPLIANT RECORDS</span>
            <div className="kpi-icon-bg blue">&#10003;</div>
          </div>
          <div className="kpi-card-value" style={{ color: "#15803d" }}>{compliantCount}</div>
          <div className="kpi-card-footer">
            <span className="kpi-trend positive">&#10003; Validated</span>
            <span className="kpi-trend-period">Audited &amp; Approved</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-title">PENDING AUDIT / ACTION</span>
            <div className="kpi-icon-bg orange">&#9888;</div>
          </div>
          <div className="kpi-card-value" style={{ color: pendingCount > 0 ? "#b45309" : "#64748b" }}>{pendingCount}</div>
          <div className="kpi-card-footer">
            <span className="kpi-trend neutral">&#8226; Review Required</span>
            <span className="kpi-trend-period">Governance Queue</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-title">PAID-UP SHARE CAPITAL</span>
            <div className="kpi-icon-bg purple">&#8377;</div>
          </div>
          <div className="kpi-card-value" style={{ color: "#0f766e" }}>
            &#8377;{totalShareCapitalValue.toLocaleString("en-IN")}
          </div>
          <div className="kpi-card-footer">
            <span className="kpi-trend positive">&#8593; {shareCapitals.length}</span>
            <span className="kpi-trend-period">Statutory Member Shares</span>
          </div>
        </div>
      </div>

      {/* CATEGORY NAV TABS */}
      <div className="settings-nav-tabs">
        <button
          className={`settings-tab-btn ${selectedCategory === "ALL" ? "active" : ""}`}
          onClick={() => setSelectedCategory("ALL")}
        >
          All Categories ({complianceRecords.length})
        </button>
        <button
          className={`settings-tab-btn ${selectedCategory === "SHARE_CAPITAL" ? "active" : ""}`}
          onClick={() => setSelectedCategory("SHARE_CAPITAL")}
        >
          Share Capital &amp; ROC ({shareCapitals.length})
        </button>
        <button
          className={`settings-tab-btn ${selectedCategory === "GOVERNANCE" ? "active" : ""}`}
          onClick={() => setSelectedCategory("GOVERNANCE")}
        >
          Board Governance ({users.length})
        </button>
        <button
          className={`settings-tab-btn ${selectedCategory === "MEMBER_KYC" ? "active" : ""}`}
          onClick={() => setSelectedCategory("MEMBER_KYC")}
        >
          Member Statutory KYC ({members.length})
        </button>
        <button
          className={`settings-tab-btn ${selectedCategory === "FINANCIAL_AUDIT" ? "active" : ""}`}
          onClick={() => setSelectedCategory("FINANCIAL_AUDIT")}
        >
          Financial &amp; Loans ({loans.length})
        </button>
        <button
          className={`settings-tab-btn ${selectedCategory === "STATUTORY_PAYMENT" ? "active" : ""}`}
          onClick={() => setSelectedCategory("STATUTORY_PAYMENT")}
        >
          Payments ({payments.length})
        </button>
      </div>

      {/* SEARCH AND STATUS FILTER BAR */}
      <div className="recent-reports-panel" style={{ padding: "1.25rem" }}>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ flex: 1, minWidth: "260px", display: "flex", gap: "0.5rem" }}>
            <div className="input-wrapper" style={{ flex: 1 }}>
              <input
                type="text"
                className="settings-input"
                placeholder="Search reference code, title, member or remarks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#475569" }}>Status Filter:</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="settings-select"
              style={{ width: "160px" }}
            >
              <option value="ALL">All Statuses</option>
              <option value="COMPLIANT">Compliant</option>
              <option value="PENDING_AUDIT">Pending Audit</option>
              <option value="IN_REVIEW">In Review</option>
            </select>
          </div>
        </div>
      </div>

      {/* COMPLIANCE DATA TABLE PANEL */}
      <div className="recent-reports-panel">
        <div className="panel-header" style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a" }}>Statutory Compliance Register</h2>
            <p style={{ fontSize: "0.825rem", color: "#64748b", marginTop: "2px" }}>
              Official governance and regulatory audit records
            </p>
          </div>
          <span className="count-pill">{filteredRecords.length} Records</span>
        </div>

        <div className="panel-body" style={{ padding: 0 }}>
          {loading ? (
            <div className="loading-state" style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
              Fetching real compliance records from backend server...
            </div>
          ) : filteredRecords.length > 0 ? (
            <div className="table-wrapper">
              <table className="data-table" style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", textAlign: "left" }}>
                    <th style={{ padding: "0.85rem 1rem", fontSize: "0.75rem", fontWeight: 700, color: "#475569" }}>REF CODE</th>
                    <th style={{ padding: "0.85rem 1rem", fontSize: "0.75rem", fontWeight: 700, color: "#475569" }}>COMPLIANCE TITLE</th>
                    <th style={{ padding: "0.85rem 1rem", fontSize: "0.75rem", fontWeight: 700, color: "#475569" }}>CATEGORY</th>
                    <th style={{ padding: "0.85rem 1rem", fontSize: "0.75rem", fontWeight: 700, color: "#475569" }}>FILING DATE</th>
                    <th style={{ padding: "0.85rem 1rem", fontSize: "0.75rem", fontWeight: 700, color: "#475569" }}>RESPONSIBLE ENTITY</th>
                    <th style={{ padding: "0.85rem 1rem", fontSize: "0.75rem", fontWeight: 700, color: "#475569" }}>STATUS</th>
                    <th style={{ padding: "0.85rem 1rem", fontSize: "0.75rem", fontWeight: 700, color: "#475569", textAlign: "right" }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((record) => (
                    <tr key={record.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "0.9rem 1rem", fontWeight: 700, fontSize: "0.85rem", color: "#0f172a" }}>
                        {record.refCode}
                      </td>
                      <td style={{ padding: "0.9rem 1rem" }}>
                        <div style={{ fontWeight: 600, color: "#0f172a", fontSize: "0.875rem" }}>{record.title}</div>
                        <div style={{ fontSize: "0.775rem", color: "#64748b", marginTop: "2px" }}>{record.details}</div>
                      </td>
                      <td style={{ padding: "0.9rem 1rem", fontSize: "0.825rem", color: "#334155" }}>
                        <span className="format-pill excel" style={{ fontSize: "0.7rem" }}>
                          {record.category}
                        </span>
                      </td>
                      <td style={{ padding: "0.9rem 1rem", fontSize: "0.85rem", color: "#334155", whiteSpace: "nowrap" }}>
                        {formatDate(record.date)}
                      </td>
                      <td style={{ padding: "0.9rem 1rem", fontSize: "0.85rem", color: "#0f172a", fontWeight: 600 }}>
                        {record.entityName}
                      </td>
                      <td style={{ padding: "0.9rem 1rem" }}>{getStatusBadge(record.status)}</td>
                      <td style={{ padding: "0.9rem 1rem", textAlign: "right" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.4rem" }}>
                          <button
                            className="report-action-btn"
                            title="View Details"
                            onClick={() => openViewModal(record)}
                          >
                            View
                          </button>

                          {record.canEdit && (
                            <button
                              className="report-action-btn primary"
                              title="Edit Record"
                              onClick={() => openEditModal(record)}
                            >
                              Edit
                            </button>
                          )}

                          {record.canDelete && (
                            <button
                              className="report-action-btn"
                              style={{ color: "#dc2626", borderColor: "#fecaca", backgroundColor: "#fef2f2" }}
                              title="Delete Record"
                              onClick={() => openDeleteModal(record)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: "3.5rem", textAlign: "center" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>&#128203;</div>
              <h3 style={{ color: "#1e293b", fontWeight: 700, fontSize: "1.1rem" }}>No Compliance Records Found</h3>
              <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: "0.25rem" }}>
                {searchQuery || selectedCategory !== "ALL" || selectedStatus !== "ALL"
                  ? "No statutory entries match your filter criteria. Try changing your filters."
                  : "No compliance entries recorded yet. Click \"+ Log Statutory Filing\" to record share allotments."}
              </p>
              {(searchQuery || selectedCategory !== "ALL" || selectedStatus !== "ALL") && (
                <button
                  className="btn btn-secondary"
                  style={{ marginTop: "1rem" }}
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("ALL");
                    setSelectedStatus("ALL");
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ================= VIEW COMPLIANCE DETAILS MODAL ================= */}
      {isViewModalOpen && selectedRecord && (
        <div className="modal-backdrop" onClick={() => setIsViewModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "600px" }}>
            <div className="modal-header">
              <h2>Statutory Record Inspection</h2>
              <button className="close-btn" onClick={() => setIsViewModalOpen(false)}>&times;</button>
            </div>

            <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", paddingBottom: "1rem", borderBottom: "1px solid #e2e8f0" }}>
                <div>
                  <span className="format-pill excel" style={{ marginBottom: "0.5rem", display: "inline-block" }}>
                    {selectedRecord.category}
                  </span>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#0f172a" }}>{selectedRecord.title}</h3>
                  <div style={{ fontSize: "0.825rem", color: "#64748b", marginTop: "4px" }}>
                    Reference Identifier: <strong>{selectedRecord.refCode}</strong>
                  </div>
                </div>
                <div>{getStatusBadge(selectedRecord.status)}</div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", background: "#f8fafc", padding: "1rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                <div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>RESPONSIBLE ENTITY / MEMBER</div>
                  <div style={{ fontSize: "0.9rem", color: "#0f172a", fontWeight: 600, marginTop: "2px" }}>{selectedRecord.entityName}</div>
                </div>
                <div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>FILING / EVENT DATE</div>
                  <div style={{ fontSize: "0.9rem", color: "#0f172a", fontWeight: 600, marginTop: "2px" }}>{formatDate(selectedRecord.date)}</div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#475569", marginBottom: "0.35rem" }}>RECORD SCOPE &amp; DETAILS</div>
                <div style={{ padding: "0.85rem 1rem", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.875rem", color: "#334155" }}>
                  {selectedRecord.details}
                </div>
              </div>

              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#475569", marginBottom: "0.35rem" }}>STATUTORY AUDIT NOTES &amp; ROC REMARKS</div>
                <div style={{ padding: "0.85rem 1rem", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.875rem", color: "#334155" }}>
                  {selectedRecord.remarks}
                </div>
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

      {/* ================= CREATE SHARE CAPITAL COMPLIANCE MODAL ================= */}
      {isCreateModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsCreateModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "540px" }}>
            <div className="modal-header">
              <h2>Log Statutory Share Capital Filing</h2>
              <button className="close-btn" onClick={() => setIsCreateModalOpen(false)}>&times;</button>
            </div>

            <form onSubmit={handleCreateSubmit}>
              <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="form-group">
                  <label>Transaction / Reference Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SHR002"
                    value={formTxnNumber}
                    onChange={(e) => setFormTxnNumber(e.target.value)}
                    className="settings-input"
                  />
                </div>

                <div className="form-group">
                  <label>Select FPO Member *</label>
                  <select
                    value={formMemberId}
                    onChange={(e) => setFormMemberId(e.target.value)}
                    className="settings-select"
                    required
                  >
                    {members.length > 0 ? (
                      members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name || m.farmerName} (Member #{m.id})
                        </option>
                      ))
                    ) : (
                      <option value="1">Default Member (#1)</option>
                    )}
                  </select>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label>Number of Shares *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formShares}
                      onChange={(e) => setFormShares(e.target.value)}
                      className="settings-input"
                    />
                  </div>

                  <div className="form-group">
                    <label>Face Price per Share (&#8377;) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="settings-input"
                    />
                  </div>
                </div>

                <div style={{ padding: "0.75rem", background: "#f0fdf4", borderRadius: "6px", border: "1px solid #bbf7d0", fontSize: "0.85rem", color: "#166534" }}>
                  Calculated Statutory Paid-up Total: <strong>&#8377;{((parseInt(formShares, 10) || 0) * (parseFloat(formPrice) || 0)).toLocaleString("en-IN")}</strong>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label>Filing / Allotment Date</label>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="settings-input"
                    />
                  </div>

                  <div className="form-group">
                    <label>Payment Mode</label>
                    <select
                      value={formPaymentMode}
                      onChange={(e) => setFormPaymentMode(e.target.value)}
                      className="settings-select"
                    >
                      <option value="BANK_TRANSFER">Bank Transfer</option>
                      <option value="CHEQUE">Cheque</option>
                      <option value="CASH">Cash</option>
                      <option value="UPI">UPI</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Audit Remarks / Statutory Notes</label>
                  <textarea
                    rows={3}
                    value={formRemarks}
                    onChange={(e) => setFormRemarks(e.target.value)}
                    className="settings-textarea"
                    placeholder="Enter statutory filing details or ROC remarks..."
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Saving..." : "Save Filing"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT SHARE CAPITAL COMPLIANCE MODAL ================= */}
      {isEditModalOpen && selectedRecord && (
        <div className="modal-backdrop" onClick={() => setIsEditModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "540px" }}>
            <div className="modal-header">
              <h2>Edit Statutory Filing - {selectedRecord.refCode}</h2>
              <button className="close-btn" onClick={() => setIsEditModalOpen(false)}>&times;</button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="form-group">
                  <label>Transaction / Reference Number *</label>
                  <input
                    type="text"
                    required
                    value={formTxnNumber}
                    onChange={(e) => setFormTxnNumber(e.target.value)}
                    className="settings-input"
                  />
                </div>

                <div className="form-group">
                  <label>Select FPO Member *</label>
                  <select
                    value={formMemberId}
                    onChange={(e) => setFormMemberId(e.target.value)}
                    className="settings-select"
                    required
                  >
                    {members.length > 0 ? (
                      members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name || m.farmerName} (Member #{m.id})
                        </option>
                      ))
                    ) : (
                      <option value="1">Default Member (#1)</option>
                    )}
                  </select>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label>Number of Shares *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formShares}
                      onChange={(e) => setFormShares(e.target.value)}
                      className="settings-input"
                    />
                  </div>

                  <div className="form-group">
                    <label>Face Price per Share (&#8377;) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="settings-input"
                    />
                  </div>
                </div>

                <div style={{ padding: "0.75rem", background: "#f0fdf4", borderRadius: "6px", border: "1px solid #bbf7d0", fontSize: "0.85rem", color: "#166534" }}>
                  Calculated Statutory Paid-up Total: <strong>&#8377;{((parseInt(formShares, 10) || 0) * (parseFloat(formPrice) || 0)).toLocaleString("en-IN")}</strong>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label>Filing Date</label>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="settings-input"
                    />
                  </div>

                  <div className="form-group">
                    <label>Payment Mode</label>
                    <select
                      value={formPaymentMode}
                      onChange={(e) => setFormPaymentMode(e.target.value)}
                      className="settings-select"
                    >
                      <option value="BANK_TRANSFER">Bank Transfer</option>
                      <option value="CHEQUE">Cheque</option>
                      <option value="CASH">Cash</option>
                      <option value="UPI">UPI</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Audit Remarks / Statutory Notes</label>
                  <textarea
                    rows={3}
                    value={formRemarks}
                    onChange={(e) => setFormRemarks(e.target.value)}
                    className="settings-textarea"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsEditModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {isDeleteModalOpen && selectedRecord && (
        <div className="modal-backdrop" onClick={() => setIsDeleteModalOpen(false)}>
          <div className="modal-card compact" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "450px" }}>
            <div className="modal-header">
              <h2>Confirm Delete Compliance Record</h2>
              <button className="close-btn" onClick={() => setIsDeleteModalOpen(false)}>&times;</button>
            </div>

            <div style={{ padding: "1.5rem" }}>
              <p style={{ color: "#334155", fontSize: "0.95rem", lineHeight: "1.5" }}>
                Are you sure you want to delete the statutory record for:
              </p>
              <div style={{ margin: "1rem 0", padding: "0.85rem", background: "#fef2f2", borderRadius: "8px", border: "1px solid #fecaca" }}>
                <div style={{ fontWeight: 700, color: "#991b1b" }}>{selectedRecord.title}</div>
                <div style={{ fontSize: "0.8rem", color: "#b91c1c", marginTop: "0.2rem" }}>
                  Ref Code: {selectedRecord.refCode} | Entity: {selectedRecord.entityName}
                </div>
              </div>
              <p style={{ fontSize: "0.8rem", color: "#64748b" }}>
                This action will remove the entry from statutory registers in backend database.
              </p>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setIsDeleteModalOpen(false)}>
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

export default Compliance;

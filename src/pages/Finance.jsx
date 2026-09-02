import React, { useState, useEffect } from "react";
import {
  getLoansApi,
  createLoanApi,
  updateLoanApi,
  deleteLoanApi,
  getMembersApi,
} from "../services/api";

const INITIAL_FORM = {
  loanNumber: "",
  memberId: "",
  loanType: "Crop Loan",
  principalAmount: "",
  interestRate: "7.5",
  tenureMonths: "12",
  disbursedAmount: "",
  outstandingAmount: "",
  status: "APPLIED",
  applicationDate: new Date().toISOString().split("T")[0],
  disbursementDate: "",
  remarks: "",
};

const Finance = () => {
  const [loans, setLoans] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loanTypeFilter, setLoanTypeFilter] = useState("ALL");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedLoan, setSelectedLoan] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [loanRes, memRes] = await Promise.all([
        getLoansApi(),
        getMembersApi().catch(() => ({ data: [] })),
      ]);
      setLoans(loanRes.data || []);
      setMembers(memRes.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load loan and finance records from backend API. Please check server connection."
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

      // Auto calculate disbursed & outstanding when principalAmount changes if not explicitly typed
      if (name === "principalAmount" && value) {
        const principal = parseFloat(value);
        if (!isNaN(principal) && principal > 0) {
          if (!prev.disbursedAmount) updated.disbursedAmount = String(principal);
          if (!prev.outstandingAmount) updated.outstandingAmount = String(principal);
        }
      }

      return updated;
    });
  };

  const validateForm = () => {
    if (!formData.loanNumber.trim()) return "Loan Number is required.";
    if (!formData.memberId) return "Member / Borrower is required.";

    const principal = parseFloat(formData.principalAmount);
    if (isNaN(principal) || principal <= 0) return "Principal Amount must be greater than 0.";

    const rate = parseFloat(formData.interestRate);
    if (isNaN(rate) || rate < 0) return "Interest Rate must be zero or a positive number (>= 0).";

    const tenure = parseInt(formData.tenureMonths, 10);
    if (isNaN(tenure) || tenure <= 0) return "Tenure Months must be greater than 0.";

    if (formData.disbursedAmount) {
      const disbursed = parseFloat(formData.disbursedAmount);
      if (isNaN(disbursed) || disbursed < 0) return "Disbursed Amount must be zero or positive (>= 0).";
    }

    if (formData.outstandingAmount) {
      const outstanding = parseFloat(formData.outstandingAmount);
      if (isNaN(outstanding) || outstanding < 0) return "Outstanding Amount must be zero or positive (>= 0).";
    }

    if (!formData.applicationDate) return "Application Date is required.";

    return null;
  };

  // Open Add Modal
  const openAddModal = () => {
    setFormData({
      ...INITIAL_FORM,
      loanNumber: `LN-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setFormError("");
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (loan) => {
    setSelectedLoan(loan);
    setFormData({
      loanNumber: loan.loanNumber || "",
      memberId: loan.memberId ? String(loan.memberId) : "",
      loanType: loan.loanType || "Crop Loan",
      principalAmount: loan.principalAmount !== undefined ? String(loan.principalAmount) : "",
      interestRate: loan.interestRate !== undefined ? String(loan.interestRate) : "7.5",
      tenureMonths: loan.tenureMonths !== undefined ? String(loan.tenureMonths) : "12",
      disbursedAmount: loan.disbursedAmount !== undefined ? String(loan.disbursedAmount) : "",
      outstandingAmount: loan.outstandingAmount !== undefined ? String(loan.outstandingAmount) : "",
      status: loan.status || "APPLIED",
      applicationDate: loan.applicationDate || new Date().toISOString().split("T")[0],
      disbursementDate: loan.disbursementDate || "",
      remarks: loan.remarks || "",
    });
    setFormError("");
    setIsEditModalOpen(true);
  };

  // Open View Modal
  const openViewModal = (loan) => {
    setSelectedLoan(loan);
    setIsViewModalOpen(true);
  };

  // Open Delete Modal
  const openDeleteModal = (loan) => {
    setSelectedLoan(loan);
    setIsDeleteModalOpen(true);
  };

  // Create Loan
  const handleCreateLoan = async (e) => {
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
        loanNumber: formData.loanNumber.trim(),
        memberId: parseInt(formData.memberId, 10),
        loanType: formData.loanType.trim(),
        principalAmount: parseFloat(formData.principalAmount),
        interestRate: parseFloat(formData.interestRate || "0"),
        tenureMonths: parseInt(formData.tenureMonths || "12", 10),
        disbursedAmount: formData.disbursedAmount ? parseFloat(formData.disbursedAmount) : parseFloat(formData.principalAmount),
        outstandingAmount: formData.outstandingAmount ? parseFloat(formData.outstandingAmount) : parseFloat(formData.principalAmount),
        status: formData.status,
        applicationDate: formData.applicationDate,
        disbursementDate: formData.disbursementDate || null,
        remarks: formData.remarks.trim(),
      };

      await createLoanApi(payload);
      showToast("success", `Loan ${payload.loanNumber} created successfully!`);
      setIsAddModalOpen(false);
      fetchData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to create loan record.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Update Loan
  const handleUpdateLoan = async (e) => {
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
        loanNumber: formData.loanNumber.trim(),
        memberId: parseInt(formData.memberId, 10),
        loanType: formData.loanType.trim(),
        principalAmount: parseFloat(formData.principalAmount),
        interestRate: parseFloat(formData.interestRate || "0"),
        tenureMonths: parseInt(formData.tenureMonths || "12", 10),
        disbursedAmount: formData.disbursedAmount ? parseFloat(formData.disbursedAmount) : parseFloat(formData.principalAmount),
        outstandingAmount: formData.outstandingAmount ? parseFloat(formData.outstandingAmount) : parseFloat(formData.principalAmount),
        status: formData.status,
        applicationDate: formData.applicationDate,
        disbursementDate: formData.disbursementDate || null,
        remarks: formData.remarks.trim(),
      };

      await updateLoanApi(selectedLoan.id, payload);
      showToast("success", `Loan ${payload.loanNumber} updated successfully!`);
      setIsEditModalOpen(false);
      fetchData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to update loan record.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Loan
  const handleDeleteLoan = async () => {
    if (!selectedLoan) return;
    setSubmitting(true);
    try {
      await deleteLoanApi(selectedLoan.id);
      showToast("success", `Loan ${selectedLoan.loanNumber} deleted successfully.`);
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete loan record.";
      showToast("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Calculated Stats
  const totalPrincipal = loans.reduce((acc, l) => acc + (l.principalAmount || 0), 0);
  const totalDisbursed = loans.reduce((acc, l) => acc + (l.disbursedAmount || 0), 0);
  const totalOutstanding = loans.reduce((acc, l) => acc + (l.outstandingAmount || 0), 0);
  const activeLoansCount = loans.filter((l) => ["APPLIED", "APPROVED", "DISBURSED"].includes(l.status)).length;

  // Filtered Loans List
  const filteredLoans = loans.filter((l) => {
    const matchesStatus = statusFilter === "ALL" || l.status === statusFilter;
    const matchesType = loanTypeFilter === "ALL" || l.loanType === loanTypeFilter;

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (l.loanNumber && l.loanNumber.toLowerCase().includes(query)) ||
      (l.memberName && l.memberName.toLowerCase().includes(query)) ||
      (l.loanType && l.loanType.toLowerCase().includes(query)) ||
      (l.remarks && l.remarks.toLowerCase().includes(query));

    return matchesStatus && matchesType && matchesSearch;
  });

  return (
    <div className="members-page-content">
      {/* TITLE & HEADER BAR */}
      <div className="content-title-bar">
        <div>
          <h1>Finance & Loans Management</h1>
          <p className="subtitle">
            Manage FPO farmer loans, disbursements, interest rates & outstanding balance tracking
          </p>
        </div>
        <div className="title-actions">
          <button className="btn btn-secondary" onClick={fetchData} disabled={loading}>
            {loading ? "Refreshing..." : "🔄 Refresh"}
          </button>
          <button className="btn btn-primary" onClick={openAddModal}>
            ➕ New Loan Application
          </button>
        </div>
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

      {/* STATS OVERVIEW CARDS */}
      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
        <div className="panel-card" style={{ padding: "1.25rem", margin: 0 }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Total Loan Portfolio</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#1e293b", marginTop: "0.25rem" }}>₹ {totalPrincipal.toLocaleString("en-IN")}</div>
        </div>
        <div className="panel-card" style={{ padding: "1.25rem", margin: 0 }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Total Disbursed</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#16a34a", marginTop: "0.25rem" }}>₹ {totalDisbursed.toLocaleString("en-IN")}</div>
        </div>
        <div className="panel-card" style={{ padding: "1.25rem", margin: 0 }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Outstanding Balance</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#eab308", marginTop: "0.25rem" }}>₹ {totalOutstanding.toLocaleString("en-IN")}</div>
        </div>
        <div className="panel-card" style={{ padding: "1.25rem", margin: 0 }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Active / Pending Loans</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#2563eb", marginTop: "0.25rem" }}>{activeLoansCount} / {loans.length}</div>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="filter-card">
        <div className="filter-search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by Loan #, Borrower Name, Loan Type, Remarks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="status-filter">Loan Status Filter:</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Loan Statuses ({loans.length})</option>
            <option value="APPLIED">APPLIED</option>
            <option value="APPROVED">APPROVED</option>
            <option value="DISBURSED">DISBURSED</option>
            <option value="CLOSED">CLOSED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="loan-type-filter">Loan Type Filter:</label>
          <select
            id="loan-type-filter"
            value={loanTypeFilter}
            onChange={(e) => setLoanTypeFilter(e.target.value)}
          >
            <option value="ALL">All Loan Types</option>
            <option value="Crop Loan">Crop Loan</option>
            <option value="Equipment Loan">Equipment Loan</option>
            <option value="Share Capital Loan">Share Capital Loan</option>
            <option value="Working Capital">Working Capital</option>
          </select>
        </div>
      </div>

      {/* MAIN DATA TABLE PANEL */}
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2>Member Loan Portfolio</h2>
          </div>
          <span className="count-pill">{filteredLoans.length} Loans Listed</span>
        </div>

        <div className="panel-body">
          {loading ? (
            <div className="loading-state">Loading loan records...</div>
          ) : filteredLoans.length > 0 ? (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Loan #</th>
                    <th>Borrower / Member</th>
                    <th>Loan Type</th>
                    <th>Principal (₹)</th>
                    <th>Interest</th>
                    <th>Tenure</th>
                    <th>Disbursed (₹)</th>
                    <th>Outstanding (₹)</th>
                    <th>Status</th>
                    <th>App. Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLoans.map((loan) => (
                    <tr key={loan.id}>
                      <td className="font-mono font-bold">{loan.loanNumber}</td>
                      <td className="font-bold">{loan.memberName || `Member ID: ${loan.memberId}`}</td>
                      <td>{loan.loanType || "Crop Loan"}</td>
                      <td>₹ {loan.principalAmount?.toLocaleString("en-IN")}</td>
                      <td>{loan.interestRate ? `${loan.interestRate}%` : "0%"}</td>
                      <td>{loan.tenureMonths ? `${loan.tenureMonths} Mo` : "-"}</td>
                      <td>₹ {loan.disbursedAmount?.toLocaleString("en-IN") || 0}</td>
                      <td className="font-bold" style={{ color: "#eab308" }}>₹ {loan.outstandingAmount?.toLocaleString("en-IN") || 0}</td>
                      <td>
                        <span
                          className={`badge ${
                            loan.status === "DISBURSED"
                              ? "badge-success"
                              : loan.status === "APPROVED"
                              ? "badge-warning"
                              : loan.status === "CLOSED"
                              ? "badge-success"
                              : loan.status === "REJECTED"
                              ? "badge-danger"
                              : "badge-warning"
                          }`}
                        >
                          {loan.status}
                        </span>
                      </td>
                      <td>{loan.applicationDate || "N/A"}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn view"
                            title="View Loan Details"
                            onClick={() => openViewModal(loan)}
                          >
                            👁️ View
                          </button>
                          <button
                            className="action-btn edit"
                            title="Edit Loan"
                            onClick={() => openEditModal(loan)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="action-btn delete"
                            title="Delete Loan"
                            onClick={() => openDeleteModal(loan)}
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
              <div className="empty-icon">💰</div>
              <h3>No Loan Records Found</h3>
              <p>
                {loans.length === 0
                  ? "No loan records found."
                  : "No loan matches the current search and filter criteria."}
              </p>
              {loans.length === 0 && (
                <button className="btn btn-primary" onClick={openAddModal}>
                  Apply First Loan
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ================= ADD LOAN MODAL ================= */}
      {isAddModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>New Member Loan Application</h2>
              <button className="close-btn" onClick={() => setIsAddModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleCreateLoan}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="add-loanNumber">Loan Number *</label>
                  <input
                    id="add-loanNumber"
                    name="loanNumber"
                    type="text"
                    placeholder="e.g. LN-1001"
                    value={formData.loanNumber}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-memberId">Select Borrower / Member *</label>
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
                  <label htmlFor="add-loanType">Loan Type</label>
                  <select
                    id="add-loanType"
                    name="loanType"
                    value={formData.loanType}
                    onChange={handleInputChange}
                  >
                    <option value="Crop Loan">Crop Loan</option>
                    <option value="Equipment Loan">Equipment Loan</option>
                    <option value="Share Capital Loan">Share Capital Loan</option>
                    <option value="Working Capital">Working Capital</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="add-principalAmount">Principal Amount (₹) *</label>
                  <input
                    id="add-principalAmount"
                    name="principalAmount"
                    type="number"
                    step="100"
                    min="1"
                    placeholder="e.g. 50000"
                    value={formData.principalAmount}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-interestRate">Interest Rate (% p.a.)</label>
                  <input
                    id="add-interestRate"
                    name="interestRate"
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="e.g. 7.5"
                    value={formData.interestRate}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-tenureMonths">Tenure (Months)</label>
                  <input
                    id="add-tenureMonths"
                    name="tenureMonths"
                    type="number"
                    step="1"
                    min="1"
                    placeholder="e.g. 12"
                    value={formData.tenureMonths}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-disbursedAmount">Disbursed Amount (₹)</label>
                  <input
                    id="add-disbursedAmount"
                    name="disbursedAmount"
                    type="number"
                    step="100"
                    min="0"
                    placeholder="e.g. 50000"
                    value={formData.disbursedAmount}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-outstandingAmount">Outstanding Amount (₹)</label>
                  <input
                    id="add-outstandingAmount"
                    name="outstandingAmount"
                    type="number"
                    step="100"
                    min="0"
                    placeholder="e.g. 50000"
                    value={formData.outstandingAmount}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-status">Loan Status *</label>
                  <select
                    id="add-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="APPLIED">APPLIED</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="DISBURSED">DISBURSED</option>
                    <option value="CLOSED">CLOSED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="add-applicationDate">Application Date *</label>
                  <input
                    id="add-applicationDate"
                    name="applicationDate"
                    type="date"
                    value={formData.applicationDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-disbursementDate">Disbursement Date</label>
                  <input
                    id="add-disbursementDate"
                    name="disbursementDate"
                    type="date"
                    value={formData.disbursementDate}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="add-remarks">Remarks / Security Notes</label>
                  <input
                    id="add-remarks"
                    name="remarks"
                    type="text"
                    placeholder="e.g. Hypothecated against Wheat crop yield"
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
                  {submitting ? "Submitting..." : "Save Loan Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT LOAN MODAL ================= */}
      {isEditModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Edit Loan Record: {selectedLoan?.loanNumber}</h2>
              <button className="close-btn" onClick={() => setIsEditModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleUpdateLoan}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="edit-loanNumber">Loan Number *</label>
                  <input
                    id="edit-loanNumber"
                    name="loanNumber"
                    type="text"
                    value={formData.loanNumber}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-memberId">Select Borrower / Member *</label>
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
                  <label htmlFor="edit-loanType">Loan Type</label>
                  <select
                    id="edit-loanType"
                    name="loanType"
                    value={formData.loanType}
                    onChange={handleInputChange}
                  >
                    <option value="Crop Loan">Crop Loan</option>
                    <option value="Equipment Loan">Equipment Loan</option>
                    <option value="Share Capital Loan">Share Capital Loan</option>
                    <option value="Working Capital">Working Capital</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-principalAmount">Principal Amount (₹) *</label>
                  <input
                    id="edit-principalAmount"
                    name="principalAmount"
                    type="number"
                    step="100"
                    min="1"
                    value={formData.principalAmount}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-interestRate">Interest Rate (% p.a.)</label>
                  <input
                    id="edit-interestRate"
                    name="interestRate"
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.interestRate}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-tenureMonths">Tenure (Months)</label>
                  <input
                    id="edit-tenureMonths"
                    name="tenureMonths"
                    type="number"
                    step="1"
                    min="1"
                    value={formData.tenureMonths}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-disbursedAmount">Disbursed Amount (₹)</label>
                  <input
                    id="edit-disbursedAmount"
                    name="disbursedAmount"
                    type="number"
                    step="100"
                    min="0"
                    value={formData.disbursedAmount}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-outstandingAmount">Outstanding Amount (₹)</label>
                  <input
                    id="edit-outstandingAmount"
                    name="outstandingAmount"
                    type="number"
                    step="100"
                    min="0"
                    value={formData.outstandingAmount}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-status">Loan Status *</label>
                  <select
                    id="edit-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="APPLIED">APPLIED</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="DISBURSED">DISBURSED</option>
                    <option value="CLOSED">CLOSED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-applicationDate">Application Date *</label>
                  <input
                    id="edit-applicationDate"
                    name="applicationDate"
                    type="date"
                    value={formData.applicationDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-disbursementDate">Disbursement Date</label>
                  <input
                    id="edit-disbursementDate"
                    name="disbursementDate"
                    type="date"
                    value={formData.disbursementDate}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="edit-remarks">Remarks / Security Notes</label>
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
                  {submitting ? "Updating..." : "Update Loan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= VIEW LOAN MODAL ================= */}
      {isViewModalOpen && selectedLoan && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Member Loan Profile Details</h2>
              <button className="close-btn" onClick={() => setIsViewModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="view-details-grid">
              <div className="detail-item">
                <span className="detail-label">Database ID</span>
                <span className="detail-value">{selectedLoan.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Loan Number</span>
                <span className="detail-value font-mono font-bold">{selectedLoan.loanNumber}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Borrower / Member</span>
                <span className="detail-value font-bold">{selectedLoan.memberName || `Member ID: ${selectedLoan.memberId}`}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Loan Type</span>
                <span className="detail-value">{selectedLoan.loanType || "Crop Loan"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Principal Amount</span>
                <span className="detail-value font-bold">₹ {selectedLoan.principalAmount?.toLocaleString("en-IN")}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Interest Rate</span>
                <span className="detail-value">{selectedLoan.interestRate ? `${selectedLoan.interestRate}%` : "N/A"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Tenure</span>
                <span className="detail-value">{selectedLoan.tenureMonths ? `${selectedLoan.tenureMonths} Months` : "N/A"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Disbursed Amount</span>
                <span className="detail-value">₹ {selectedLoan.disbursedAmount?.toLocaleString("en-IN") || 0}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Outstanding Balance</span>
                <span className="detail-value font-bold" style={{ color: "#eab308" }}>
                  ₹ {selectedLoan.outstandingAmount?.toLocaleString("en-IN") || 0}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Status</span>
                <span className="detail-value">
                  <span
                    className={`badge ${
                      selectedLoan.status === "DISBURSED"
                        ? "badge-success"
                        : selectedLoan.status === "APPROVED"
                        ? "badge-warning"
                        : selectedLoan.status === "CLOSED"
                        ? "badge-success"
                        : selectedLoan.status === "REJECTED"
                        ? "badge-danger"
                        : "badge-warning"
                    }`}
                  >
                    {selectedLoan.status}
                  </span>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Application Date</span>
                <span className="detail-value">{selectedLoan.applicationDate || "N/A"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Disbursement Date</span>
                <span className="detail-value">{selectedLoan.disbursementDate || "N/A"}</span>
              </div>
              <div className="detail-item full-width">
                <span className="detail-label">Remarks</span>
                <span className="detail-value">{selectedLoan.remarks || "No remarks provided"}</span>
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
      {isDeleteModalOpen && selectedLoan && (
        <div className="modal-backdrop">
          <div className="modal-card compact">
            <div className="modal-header">
              <h2>Confirm Delete Loan Record</h2>
              <button className="close-btn" onClick={() => setIsDeleteModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="confirm-body">
              <p>
                Are you sure you want to delete loan record <strong>{selectedLoan.loanNumber}</strong> for {selectedLoan.memberName || `Member ID ${selectedLoan.memberId}`}?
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
                onClick={handleDeleteLoan}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Yes, Delete Loan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Finance;

import React, { useState, useEffect } from "react";
import {
  getCollectionCentersApi,
  createCollectionCenterApi,
  updateCollectionCenterApi,
  deleteCollectionCenterApi,
} from "../services/api";

const INITIAL_FORM = {
  centerCode: "",
  name: "",
  location: "",
  capacity: "",
  contactPerson: "",
  contactNumber: "",
  status: "ACTIVE",
  remarks: "",
};

const CollectionCentres = () => {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedCenter, setSelectedCenter] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getCollectionCentersApi();
      setCenters(response.data || []);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Unable to fetch collection centres from backend.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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

  // Form Handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    setFormData({
      ...INITIAL_FORM,
      centerCode: `CC-${Math.floor(100 + Math.random() * 900)}`,
    });
    setFormError("");
    setIsAddModalOpen(true);
  };

  const openEditModal = (center) => {
    setSelectedCenter(center);
    setFormData({
      centerCode: center.centerCode || "",
      name: center.name || "",
      location: center.location || "",
      capacity: center.capacity !== null && center.capacity !== undefined ? center.capacity : "",
      contactPerson: center.contactPerson || "",
      contactNumber: center.contactNumber || "",
      status: center.status || "ACTIVE",
      remarks: center.remarks || "",
    });
    setFormError("");
    setIsEditModalOpen(true);
  };

  const openViewModal = (center) => {
    setSelectedCenter(center);
    setIsViewModalOpen(true);
  };

  const openDeleteModal = (center) => {
    setSelectedCenter(center);
    setIsDeleteModalOpen(true);
  };

  const validateForm = () => {
    if (!formData.centerCode.trim()) return "Center Code is required.";
    if (!formData.name.trim()) return "Center Name is required.";
    if (formData.capacity !== "" && isNaN(parseFloat(formData.capacity))) {
      return "Capacity must be a valid number.";
    }
    return "";
  };

  const handleCreateCenter = async (e) => {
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
        centerCode: formData.centerCode.trim(),
        name: formData.name.trim(),
        location: formData.location.trim(),
        capacity: formData.capacity !== "" ? parseFloat(formData.capacity) : 0,
        contactPerson: formData.contactPerson.trim(),
        contactNumber: formData.contactNumber.trim(),
        status: formData.status,
        remarks: formData.remarks.trim(),
      };

      await createCollectionCenterApi(payload);
      showToast("success", `Collection Centre ${payload.name} created successfully!`);
      setIsAddModalOpen(false);
      fetchData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to create collection centre.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateCenter = async (e) => {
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
        centerCode: formData.centerCode.trim(),
        name: formData.name.trim(),
        location: formData.location.trim(),
        capacity: formData.capacity !== "" ? parseFloat(formData.capacity) : 0,
        contactPerson: formData.contactPerson.trim(),
        contactNumber: formData.contactNumber.trim(),
        status: formData.status,
        remarks: formData.remarks.trim(),
      };

      await updateCollectionCenterApi(selectedCenter.id, payload);
      showToast("success", `Collection Centre ${payload.name} updated successfully!`);
      setIsEditModalOpen(false);
      fetchData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to update collection centre.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCenter = async () => {
    if (!selectedCenter) return;
    setSubmitting(true);
    try {
      await deleteCollectionCenterApi(selectedCenter.id);
      showToast("success", `Collection Centre ${selectedCenter.name} deleted successfully.`);
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete collection centre.";
      showToast("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Summary Metrics Calculations
  const totalCenters = centers.length;

  const totalCapacity = centers.reduce((sum, c) => sum + (parseFloat(c.capacity) || 0), 0);

  const activeCenters = centers.filter(
    (c) => (c.status || "").toUpperCase() === "ACTIVE"
  ).length;

  // Filtered List
  const filteredCenters = centers.filter((center) => {
    const matchesStatus =
      statusFilter === "ALL" ||
      (center.status || "").toUpperCase() === statusFilter.toUpperCase();

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (center.centerCode && center.centerCode.toLowerCase().includes(query)) ||
      (center.name && center.name.toLowerCase().includes(query)) ||
      (center.location && center.location.toLowerCase().includes(query)) ||
      (center.contactPerson && center.contactPerson.toLowerCase().includes(query)) ||
      (center.contactNumber && center.contactNumber.includes(query));

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="members-page-content">
      {/* TITLE & HEADER BAR */}
      <div className="content-title-bar">
        <div>
          <h1>Collection Centres Management</h1>
          <p className="subtitle">
            Manage FPO crop collection hubs, intake capacity & regional centers
          </p>
        </div>
        <div className="title-actions">
          <button className="btn btn-secondary" onClick={fetchData} disabled={loading}>
            {loading ? "Refreshing..." : "🔄 Refresh"}
          </button>
          <button className="btn btn-primary" onClick={openAddModal}>
            ➕ Add Collection Centre
          </button>
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`toast-banner ${toast.type}`}>
          <span>{toast.type === "success" ? "✅" : "⚠️"} {toast.message}</span>
        </div>
      )}

      {/* ERROR ALERT */}
      {error && (
        <div className="error-alert">
          <span>⚠️ {error}</span>
          <button onClick={fetchData}>Retry</button>
        </div>
      )}

      {/* ================= 3 SUMMARY CARDS ================= */}
      <div className="members-summary-grid">
        {/* CARD 1: TOTAL CENTRES */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">TOTAL CENTRES</span>
            <div className="summary-card-icon-wrapper">
              <span>🏢</span>
            </div>
          </div>
          <div className="summary-card-value">{totalCenters}</div>
          <div className="summary-card-subtext">Registered facilities</div>
        </div>

        {/* CARD 2: TOTAL CAPACITY */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">TOTAL CAPACITY</span>
            <div className="summary-card-icon-wrapper">
              <span>📦</span>
            </div>
          </div>
          <div className="summary-card-value">
            {totalCapacity.toLocaleString("en-IN")} <span style={{ fontSize: "1rem", fontWeight: 600 }}>MT</span>
          </div>
          <div className="summary-card-subtext">Storage / Intake MT</div>
        </div>

        {/* CARD 3: ACTIVE CENTRES */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">ACTIVE CENTRES</span>
            <div className="summary-card-icon-wrapper">
              <span>✅</span>
            </div>
          </div>
          <div className="summary-card-value">{activeCenters}</div>
          <div className="summary-card-subtext">Operational hubs</div>
        </div>
      </div>

      {/* ================= SEARCH & FILTER BAR ================= */}
      <div className="filter-card">
        <div className="filter-search">
          <span style={{ position: "absolute", left: "0.75rem", color: "#64748b" }}>🔍</span>
          <input
            type="text"
            placeholder="Search centre name, code, location, contact person..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="status-filter">Status:</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>
      </div>

      {/* ================= MAIN DATA TABLE PANEL ================= */}
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2>Collection Centres List</h2>
          </div>
          <span className="count-pill">{filteredCenters.length} Centres</span>
        </div>

        <div className="panel-body">
          {loading ? (
            <div className="loading-state">Loading collection centres...</div>
          ) : filteredCenters.length > 0 ? (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>CENTER CODE</th>
                    <th>CENTRE NAME</th>
                    <th>LOCATION</th>
                    <th>CAPACITY (MT)</th>
                    <th>CONTACT PERSON</th>
                    <th>CONTACT NUMBER</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCenters.map((center) => (
                    <tr key={center.id}>
                      <td className="font-mono">{center.centerCode}</td>
                      <td className="font-bold">{center.name}</td>
                      <td>
                        <span className="location-cell">
                          <span className="location-icon">📍</span>
                          <span>{center.location || "N/A"}</span>
                        </span>
                      </td>
                      <td>
                        {center.capacity !== null && center.capacity !== undefined
                          ? `${center.capacity} MT`
                          : "N/A"}
                      </td>
                      <td>{center.contactPerson || "N/A"}</td>
                      <td>{center.contactNumber || "N/A"}</td>
                      <td>
                        <span
                          className={`status-badge-dot ${
                            (center.status || "").toLowerCase() === "active"
                              ? "active"
                              : "inactive"
                          }`}
                        >
                          <span className="dot-indicator"></span>
                          {center.status || "ACTIVE"}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn view"
                            title="View Centre Details"
                            onClick={() => openViewModal(center)}
                          >
                            👁️ View
                          </button>
                          <button
                            className="action-btn edit"
                            title="Edit Centre"
                            onClick={() => openEditModal(center)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="action-btn delete"
                            title="Delete Centre"
                            onClick={() => openDeleteModal(center)}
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
              <div className="empty-icon">🏢</div>
              <h3>No Collection Centres Found</h3>
              <p>
                {centers.length === 0
                  ? "No collection centre records found."
                  : "No collection centre matches the current search and filter criteria."}
              </p>
              {centers.length === 0 && (
                <button className="btn btn-primary" onClick={openAddModal}>
                  Add First Collection Centre
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ================= ADD COLLECTION CENTRE MODAL ================= */}
      {isAddModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Add New Collection Centre</h2>
              <button className="close-btn" onClick={() => setIsAddModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleCreateCenter}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="add-centerCode">Center Code *</label>
                  <input
                    id="add-centerCode"
                    name="centerCode"
                    type="text"
                    placeholder="e.g. CC-001"
                    value={formData.centerCode}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-name">Centre Name *</label>
                  <input
                    id="add-name"
                    name="name"
                    type="text"
                    placeholder="e.g. North Regional Intake Hub"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-location">Location / Village</label>
                  <input
                    id="add-location"
                    name="location"
                    type="text"
                    placeholder="e.g. Rampur Sector 4"
                    value={formData.location}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-capacity">Capacity (MT)</label>
                  <input
                    id="add-capacity"
                    name="capacity"
                    type="number"
                    step="1"
                    min="0"
                    placeholder="e.g. 500"
                    value={formData.capacity}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-contactPerson">Contact Person</label>
                  <input
                    id="add-contactPerson"
                    name="contactPerson"
                    type="text"
                    placeholder="e.g. Rajesh Sharma"
                    value={formData.contactPerson}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-contactNumber">Contact Number</label>
                  <input
                    id="add-contactNumber"
                    name="contactNumber"
                    type="text"
                    maxLength={10}
                    placeholder="e.g. 9876543210"
                    value={formData.contactNumber}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-status">Status *</label>
                  <select
                    id="add-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="add-remarks">Remarks</label>
                  <input
                    id="add-remarks"
                    name="remarks"
                    type="text"
                    placeholder="Additional notes"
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
                  {submitting ? "Submitting..." : "Save Collection Centre"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT COLLECTION CENTRE MODAL ================= */}
      {isEditModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Edit Collection Centre: {selectedCenter?.centerCode}</h2>
              <button className="close-btn" onClick={() => setIsEditModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleUpdateCenter}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="edit-centerCode">Center Code *</label>
                  <input
                    id="edit-centerCode"
                    name="centerCode"
                    type="text"
                    value={formData.centerCode}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-name">Centre Name *</label>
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
                  <label htmlFor="edit-location">Location / Village</label>
                  <input
                    id="edit-location"
                    name="location"
                    type="text"
                    value={formData.location}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-capacity">Capacity (MT)</label>
                  <input
                    id="edit-capacity"
                    name="capacity"
                    type="number"
                    step="1"
                    min="0"
                    value={formData.capacity}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-contactPerson">Contact Person</label>
                  <input
                    id="edit-contactPerson"
                    name="contactPerson"
                    type="text"
                    value={formData.contactPerson}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-contactNumber">Contact Number</label>
                  <input
                    id="edit-contactNumber"
                    name="contactNumber"
                    type="text"
                    maxLength={10}
                    value={formData.contactNumber}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-status">Status *</label>
                  <select
                    id="edit-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-remarks">Remarks</label>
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
                  {submitting ? "Updating..." : "Update Collection Centre"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= VIEW DETAILS MODAL ================= */}
      {isViewModalOpen && selectedCenter && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Collection Centre Details</h2>
              <button className="close-btn" onClick={() => setIsViewModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="view-details-grid">
              <div className="detail-item">
                <span className="detail-label">Database ID</span>
                <span className="detail-value">{selectedCenter.id}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Center Code</span>
                <span className="detail-value font-mono">{selectedCenter.centerCode}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Centre Name</span>
                <span className="detail-value font-bold">{selectedCenter.name}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Location</span>
                <span className="detail-value">{selectedCenter.location || "N/A"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Intake Capacity</span>
                <span className="detail-value">
                  {selectedCenter.capacity !== null && selectedCenter.capacity !== undefined
                    ? `${selectedCenter.capacity} MT`
                    : "N/A"}
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Contact Person</span>
                <span className="detail-value">{selectedCenter.contactPerson || "N/A"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Contact Number</span>
                <span className="detail-value">{selectedCenter.contactNumber || "N/A"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Status</span>
                <span className="detail-value">{selectedCenter.status || "ACTIVE"}</span>
              </div>

              <div className="detail-item" style={{ gridColumn: "span 2" }}>
                <span className="detail-label">Remarks</span>
                <span className="detail-value">{selectedCenter.remarks || "None"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Created At</span>
                <span className="detail-value">{formatDate(selectedCenter.createdAt)}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Last Updated</span>
                <span className="detail-value">{formatDate(selectedCenter.updatedAt)}</span>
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
      {isDeleteModalOpen && selectedCenter && (
        <div className="modal-backdrop">
          <div className="modal-card compact">
            <div className="modal-header">
              <h2>Confirm Delete Collection Centre</h2>
              <button className="close-btn" onClick={() => setIsDeleteModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="confirm-body">
              <p>
                Are you sure you want to delete collection centre <strong>{selectedCenter.name}</strong> ({selectedCenter.centerCode})?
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
                onClick={handleDeleteCenter}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Yes, Delete Centre"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollectionCentres;

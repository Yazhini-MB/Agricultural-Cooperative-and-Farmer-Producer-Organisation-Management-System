import React, { useState, useEffect } from "react";
import {
  getWarehousesApi,
  createWarehouseApi,
  updateWarehouseApi,
  deleteWarehouseApi,
  getInventoriesApi,
} from "../services/api";

const INITIAL_FORM = {
  warehouseCode: "",
  name: "",
  location: "",
  capacity: "",
  currentStock: "0",
  managerName: "",
  contactNumber: "",
  status: "ACTIVE",
};

const Warehouse = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [inventories, setInventories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [whRes, invRes] = await Promise.all([
        getWarehousesApi(),
        getInventoriesApi().catch(() => ({ data: [] })),
      ]);
      setWarehouses(whRes.data || []);
      setInventories(invRes.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load warehouse data from backend API. Please check server connection."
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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.warehouseCode.trim()) return "Warehouse Code is required.";
    if (!formData.name.trim()) return "Warehouse Name is required.";

    const cap = parseFloat(formData.capacity);
    if (isNaN(cap) || cap <= 0) return "Capacity must be greater than 0.";

    const stock = parseFloat(formData.currentStock);
    if (isNaN(stock) || stock < 0) return "Current Stock must be zero or a positive number (>= 0).";

    if (stock > cap) return "Current Stock cannot exceed total warehouse Capacity.";

    return null;
  };

  // Open Add Modal
  const openAddModal = () => {
    setFormData({
      ...INITIAL_FORM,
      warehouseCode: `WH-${Math.floor(100 + Math.random() * 900)}`,
    });
    setFormError("");
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (wh) => {
    setSelectedWarehouse(wh);
    setFormData({
      warehouseCode: wh.warehouseCode || "",
      name: wh.name || "",
      location: wh.location || "",
      capacity: wh.capacity !== undefined ? String(wh.capacity) : "",
      currentStock: wh.currentStock !== undefined ? String(wh.currentStock) : "0",
      managerName: wh.managerName || "",
      contactNumber: wh.contactNumber || "",
      status: wh.status || "ACTIVE",
    });
    setFormError("");
    setIsEditModalOpen(true);
  };

  // Open View Modal
  const openViewModal = (wh) => {
    setSelectedWarehouse(wh);
    setIsViewModalOpen(true);
  };

  // Open Delete Modal
  const openDeleteModal = (wh) => {
    setSelectedWarehouse(wh);
    setIsDeleteModalOpen(true);
  };

  // Create Warehouse
  const handleCreateWarehouse = async (e) => {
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
        warehouseCode: formData.warehouseCode.trim(),
        name: formData.name.trim(),
        location: formData.location.trim(),
        capacity: parseFloat(formData.capacity),
        currentStock: parseFloat(formData.currentStock || "0"),
        managerName: formData.managerName.trim(),
        contactNumber: formData.contactNumber.trim(),
        status: formData.status,
      };

      await createWarehouseApi(payload);
      showToast("success", `Warehouse ${payload.name} created successfully!`);
      setIsAddModalOpen(false);
      fetchData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to create warehouse.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Update Warehouse
  const handleUpdateWarehouse = async (e) => {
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
        warehouseCode: formData.warehouseCode.trim(),
        name: formData.name.trim(),
        location: formData.location.trim(),
        capacity: parseFloat(formData.capacity),
        currentStock: parseFloat(formData.currentStock || "0"),
        managerName: formData.managerName.trim(),
        contactNumber: formData.contactNumber.trim(),
        status: formData.status,
      };

      await updateWarehouseApi(selectedWarehouse.id, payload);
      showToast("success", `Warehouse ${payload.name} updated successfully!`);
      setIsEditModalOpen(false);
      fetchData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to update warehouse.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Warehouse
  const handleDeleteWarehouse = async () => {
    if (!selectedWarehouse) return;
    setSubmitting(true);
    try {
      await deleteWarehouseApi(selectedWarehouse.id);
      showToast("success", `Warehouse ${selectedWarehouse.name} deleted successfully.`);
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete warehouse.";
      showToast("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Calculated Aggregate Stats
  const totalCapacity = warehouses.reduce((acc, wh) => acc + (wh.capacity || 0), 0);
  const totalStock = warehouses.reduce((acc, wh) => acc + (wh.currentStock || 0), 0);
  const utilizationRate = totalCapacity > 0 ? ((totalStock / totalCapacity) * 100).toFixed(1) : 0;

  // Filtered Warehouses List
  const filteredWarehouses = warehouses.filter((wh) => {
    const matchesStatus = statusFilter === "ALL" || wh.status === statusFilter;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (wh.warehouseCode && wh.warehouseCode.toLowerCase().includes(query)) ||
      (wh.name && wh.name.toLowerCase().includes(query)) ||
      (wh.location && wh.location.toLowerCase().includes(query)) ||
      (wh.managerName && wh.managerName.toLowerCase().includes(query));

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="members-page-content">
      {/* TITLE & HEADER BAR */}
      <div className="content-title-bar">
        <div>
          <h1>Warehouse & Stock Management</h1>
          <p className="subtitle">
            Manage FPO storage facilities, monitor crop stock levels & capacity utilization
          </p>
        </div>
        <div className="title-actions">
          <button className="btn btn-secondary" onClick={fetchData} disabled={loading}>
            {loading ? "Refreshing..." : "🔄 Refresh"}
          </button>
          <button className="btn btn-primary" onClick={openAddModal}>
            ➕ Add Warehouse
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
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Total Facilities</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#1e293b", marginTop: "0.25rem" }}>{warehouses.length}</div>
        </div>
        <div className="panel-card" style={{ padding: "1.25rem", margin: 0 }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Total Storage Capacity</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#1e293b", marginTop: "0.25rem" }}>{totalCapacity.toLocaleString("en-IN")} MT</div>
        </div>
        <div className="panel-card" style={{ padding: "1.25rem", margin: 0 }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Occupied Stock</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#16a34a", marginTop: "0.25rem" }}>{totalStock.toLocaleString("en-IN")} MT</div>
        </div>
        <div className="panel-card" style={{ padding: "1.25rem", margin: 0 }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Overall Utilization</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#2563eb", marginTop: "0.25rem" }}>{utilizationRate}%</div>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="filter-card">
        <div className="filter-search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by Code, Warehouse Name, Location, Manager..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="status-filter">Status Filter:</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses ({warehouses.length})</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="FULL">FULL</option>
            <option value="MAINTENANCE">MAINTENANCE</option>
          </select>
        </div>
      </div>

      {/* MAIN DATA TABLE PANEL */}
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2>Warehouse Storage Facilities</h2>
          </div>
          <span className="count-pill">{filteredWarehouses.length} Facilities</span>
        </div>

        <div className="panel-body">
          {loading ? (
            <div className="loading-state">Loading warehouse records...</div>
          ) : filteredWarehouses.length > 0 ? (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Warehouse Code</th>
                    <th>Warehouse Name</th>
                    <th>Location</th>
                    <th>Manager / Contact</th>
                    <th>Capacity (MT)</th>
                    <th>Current Stock (MT)</th>
                    <th>Utilization</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWarehouses.map((wh) => {
                    const cap = wh.capacity || 1;
                    const stock = wh.currentStock || 0;
                    const pct = Math.min(100, Math.round((stock / cap) * 100));

                    return (
                      <tr key={wh.id}>
                        <td className="font-mono font-bold">{wh.warehouseCode}</td>
                        <td className="font-bold">{wh.name}</td>
                        <td>{wh.location || "N/A"}</td>
                        <td>
                          {wh.managerName || "N/A"}
                          {wh.contactNumber && <div style={{ fontSize: "0.8rem", color: "#64748b" }}>📞 {wh.contactNumber}</div>}
                        </td>
                        <td>{wh.capacity?.toLocaleString("en-IN")} MT</td>
                        <td className="font-bold">{wh.currentStock?.toLocaleString("en-IN")} MT</td>
                        <td style={{ minWidth: "120px" }}>
                          <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "2px" }}>{pct}%</div>
                          <div style={{ height: "6px", width: "100%", backgroundColor: "#e2e8f0", borderRadius: "3px", overflow: "hidden" }}>
                            <div
                              style={{
                                height: "100%",
                                width: `${pct}%`,
                                backgroundColor: pct > 90 ? "#ef4444" : pct > 75 ? "#f59e0b" : "#10b981",
                                transition: "width 0.3s ease",
                              }}
                            />
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              wh.status === "ACTIVE"
                                ? "badge-success"
                                : wh.status === "FULL"
                                ? "badge-danger"
                                : "badge-warning"
                            }`}
                          >
                            {wh.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="action-btn view"
                              title="View Details & Stock"
                              onClick={() => openViewModal(wh)}
                            >
                              👁️ View
                            </button>
                            <button
                              className="action-btn edit"
                              title="Edit Warehouse"
                              onClick={() => openEditModal(wh)}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="action-btn delete"
                              title="Delete Warehouse"
                              onClick={() => openDeleteModal(wh)}
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🏭</div>
              <h3>No Warehouses Found</h3>
              <p>
                {warehouses.length === 0
                  ? "No warehouse records found."
                  : "No warehouse matches the current search and filter criteria."}
              </p>
              {warehouses.length === 0 && (
                <button className="btn btn-primary" onClick={openAddModal}>
                  Add First Warehouse
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ================= ADD WAREHOUSE MODAL ================= */}
      {isAddModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Add New Storage Warehouse</h2>
              <button className="close-btn" onClick={() => setIsAddModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleCreateWarehouse}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="add-warehouseCode">Warehouse Code *</label>
                  <input
                    id="add-warehouseCode"
                    name="warehouseCode"
                    type="text"
                    placeholder="e.g. WH-001"
                    value={formData.warehouseCode}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-name">Warehouse Name *</label>
                  <input
                    id="add-name"
                    name="name"
                    type="text"
                    placeholder="e.g. Central Grain Storage"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-location">Location / Address</label>
                  <input
                    id="add-location"
                    name="location"
                    type="text"
                    placeholder="e.g. Plot 12, Industrial Yard, Rampur"
                    value={formData.location}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-capacity">Storage Capacity (MT) *</label>
                  <input
                    id="add-capacity"
                    name="capacity"
                    type="number"
                    step="0.1"
                    min="0.1"
                    placeholder="e.g. 5000"
                    value={formData.capacity}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-currentStock">Current Stock (MT)</label>
                  <input
                    id="add-currentStock"
                    name="currentStock"
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="e.g. 1200"
                    value={formData.currentStock}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-status">Warehouse Status *</label>
                  <select
                    id="add-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="FULL">FULL</option>
                    <option value="MAINTENANCE">MAINTENANCE</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="add-managerName">Manager Name</label>
                  <input
                    id="add-managerName"
                    name="managerName"
                    type="text"
                    placeholder="e.g. Rajesh Sharma"
                    value={formData.managerName}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-contactNumber">Contact Phone Number</label>
                  <input
                    id="add-contactNumber"
                    name="contactNumber"
                    type="text"
                    placeholder="e.g. 9876543210"
                    value={formData.contactNumber}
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
                  {submitting ? "Submitting..." : "Save Warehouse"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT WAREHOUSE MODAL ================= */}
      {isEditModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Edit Warehouse: {selectedWarehouse?.warehouseCode}</h2>
              <button className="close-btn" onClick={() => setIsEditModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleUpdateWarehouse}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="edit-warehouseCode">Warehouse Code *</label>
                  <input
                    id="edit-warehouseCode"
                    name="warehouseCode"
                    type="text"
                    value={formData.warehouseCode}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-name">Warehouse Name *</label>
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
                  <label htmlFor="edit-location">Location / Address</label>
                  <input
                    id="edit-location"
                    name="location"
                    type="text"
                    value={formData.location}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-capacity">Storage Capacity (MT) *</label>
                  <input
                    id="edit-capacity"
                    name="capacity"
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={formData.capacity}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-currentStock">Current Stock (MT)</label>
                  <input
                    id="edit-currentStock"
                    name="currentStock"
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.currentStock}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-status">Warehouse Status *</label>
                  <select
                    id="edit-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="FULL">FULL</option>
                    <option value="MAINTENANCE">MAINTENANCE</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-managerName">Manager Name</label>
                  <input
                    id="edit-managerName"
                    name="managerName"
                    type="text"
                    value={formData.managerName}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-contactNumber">Contact Phone Number</label>
                  <input
                    id="edit-contactNumber"
                    name="contactNumber"
                    type="text"
                    value={formData.contactNumber}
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
                  {submitting ? "Updating..." : "Update Warehouse"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= VIEW WAREHOUSE MODAL ================= */}
      {isViewModalOpen && selectedWarehouse && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Warehouse Information & Inventory</h2>
              <button className="close-btn" onClick={() => setIsViewModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="view-details-grid">
              <div className="detail-item">
                <span className="detail-label">Database ID</span>
                <span className="detail-value">{selectedWarehouse.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Warehouse Code</span>
                <span className="detail-value font-mono font-bold">{selectedWarehouse.warehouseCode}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Warehouse Name</span>
                <span className="detail-value font-bold">{selectedWarehouse.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Location</span>
                <span className="detail-value">{selectedWarehouse.location || "N/A"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Storage Capacity</span>
                <span className="detail-value">{selectedWarehouse.capacity} MT</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Current Stock</span>
                <span className="detail-value font-bold">{selectedWarehouse.currentStock || 0} MT</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Manager Name</span>
                <span className="detail-value">{selectedWarehouse.managerName || "N/A"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Contact Number</span>
                <span className="detail-value">{selectedWarehouse.contactNumber || "N/A"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Status</span>
                <span className="detail-value">
                  <span
                    className={`badge ${
                      selectedWarehouse.status === "ACTIVE"
                        ? "badge-success"
                        : selectedWarehouse.status === "FULL"
                        ? "badge-danger"
                        : "badge-warning"
                    }`}
                  >
                    {selectedWarehouse.status}
                  </span>
                </span>
              </div>
            </div>

            {/* INVENTORY ITEMS BREAKDOWN FOR THIS WAREHOUSE */}
            <div style={{ marginTop: "1.5rem", borderTop: "1px solid #e2e8f0", paddingTop: "1rem" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b", marginBottom: "0.75rem" }}>
                📦 Stored Inventory Breakdown
              </h3>
              {inventories.filter((inv) => inv.warehouseId === selectedWarehouse.id || inv.warehouseName === selectedWarehouse.name).length > 0 ? (
                <table className="data-table" style={{ fontSize: "0.85rem" }}>
                  <thead>
                    <tr>
                      <th>Item Code</th>
                      <th>Crop Name</th>
                      <th>Quantity</th>
                      <th>UOM</th>
                      <th>Reorder Level</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventories
                      .filter((inv) => inv.warehouseId === selectedWarehouse.id || inv.warehouseName === selectedWarehouse.name)
                      .map((inv) => (
                        <tr key={inv.id}>
                          <td className="font-mono">{inv.itemCode}</td>
                          <td className="font-bold">{inv.cropName}</td>
                          <td>{inv.quantity}</td>
                          <td>{inv.unitOfMeasure || "Kg"}</td>
                          <td>{inv.reorderLevel || "N/A"}</td>
                          <td>{inv.remarks || "-"}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ padding: "1rem", backgroundColor: "#f8fafc", borderRadius: "8px", textAlign: "center", color: "#64748b", fontSize: "0.9rem" }}>
                  No specific crop inventory items associated with this warehouse yet.
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ marginTop: "1.5rem" }}>
              <button className="btn btn-secondary" onClick={() => setIsViewModalOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {isDeleteModalOpen && selectedWarehouse && (
        <div className="modal-backdrop">
          <div className="modal-card compact">
            <div className="modal-header">
              <h2>Confirm Delete Warehouse</h2>
              <button className="close-btn" onClick={() => setIsDeleteModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="confirm-body">
              <p>
                Are you sure you want to delete warehouse <strong>{selectedWarehouse.name}</strong> ({selectedWarehouse.warehouseCode})?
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
                onClick={handleDeleteWarehouse}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Yes, Delete Warehouse"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Warehouse;

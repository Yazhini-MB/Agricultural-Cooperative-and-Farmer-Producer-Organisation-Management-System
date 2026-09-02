import React, { useState, useEffect } from "react";
import {
  getSalesApi,
  createSalesApi,
  updateSalesApi,
  deleteSalesApi,
  getWarehousesApi,
} from "../services/api";

const INITIAL_FORM = {
  orderNumber: "",
  buyerName: "",
  buyerType: "PRIVATE",
  cropName: "",
  quantity: "",
  unitPrice: "",
  totalAmount: "",
  warehouseId: "",
  paymentStatus: "PENDING",
  orderDate: new Date().toISOString().split("T")[0],
  remarks: "",
};

const Sales = () => {
  const [salesList, setSalesList] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");
  const [buyerTypeFilter, setBuyerTypeFilter] = useState("ALL");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedSales, setSelectedSales] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [salesRes, whRes] = await Promise.all([
        getSalesApi(),
        getWarehousesApi().catch(() => ({ data: [] })),
      ]);
      setSalesList(salesRes.data || []);
      setWarehouses(whRes.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load sales order records from backend API. Please check server connection."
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

      // Auto calculate total amount if quantity or unitPrice changes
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
    if (!formData.orderNumber.trim()) return "Order Number is required.";
    if (!formData.buyerName.trim()) return "Buyer Name is required.";
    if (!formData.cropName.trim()) return "Crop Name is required.";
    if (!formData.warehouseId) return "Dispatch Warehouse is required.";

    const qty = parseFloat(formData.quantity);
    if (isNaN(qty) || qty <= 0) return "Quantity must be greater than 0.";

    const price = parseFloat(formData.unitPrice);
    if (isNaN(price) || price < 0) return "Unit Price must be zero or a positive number (>= 0).";

    const total = parseFloat(formData.totalAmount);
    if (isNaN(total) || total < 0) return "Total Amount must be zero or a positive number (>= 0).";

    if (!formData.orderDate) return "Order Date is required.";

    return null;
  };

  // Open Add Modal
  const openAddModal = () => {
    setFormData({
      ...INITIAL_FORM,
      orderNumber: `SO-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setFormError("");
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (sales) => {
    setSelectedSales(sales);
    setFormData({
      orderNumber: sales.orderNumber || "",
      buyerName: sales.buyerName || "",
      buyerType: sales.buyerType || "PRIVATE",
      cropName: sales.cropName || "",
      quantity: sales.quantity !== undefined ? String(sales.quantity) : "",
      unitPrice: sales.unitPrice !== undefined ? String(sales.unitPrice) : "",
      totalAmount: sales.totalAmount !== undefined ? String(sales.totalAmount) : "",
      warehouseId: sales.warehouseId ? String(sales.warehouseId) : "",
      paymentStatus: sales.paymentStatus || "PENDING",
      orderDate: sales.orderDate || new Date().toISOString().split("T")[0],
      remarks: sales.remarks || "",
    });
    setFormError("");
    setIsEditModalOpen(true);
  };

  // Open View Modal
  const openViewModal = (sales) => {
    setSelectedSales(sales);
    setIsViewModalOpen(true);
  };

  // Open Delete Modal
  const openDeleteModal = (sales) => {
    setSelectedSales(sales);
    setIsDeleteModalOpen(true);
  };

  // Create Sales Order
  const handleCreateSales = async (e) => {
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
        orderNumber: formData.orderNumber.trim(),
        buyerName: formData.buyerName.trim(),
        buyerType: formData.buyerType,
        cropName: formData.cropName.trim(),
        quantity: parseFloat(formData.quantity),
        unitPrice: parseFloat(formData.unitPrice),
        totalAmount: parseFloat(formData.totalAmount),
        warehouseId: parseInt(formData.warehouseId, 10),
        paymentStatus: formData.paymentStatus,
        orderDate: formData.orderDate,
        remarks: formData.remarks.trim(),
      };

      await createSalesApi(payload);
      showToast("success", `Sales Order ${payload.orderNumber} created successfully!`);
      setIsAddModalOpen(false);
      fetchData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to create sales order.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Update Sales Order
  const handleUpdateSales = async (e) => {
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
        orderNumber: formData.orderNumber.trim(),
        buyerName: formData.buyerName.trim(),
        buyerType: formData.buyerType,
        cropName: formData.cropName.trim(),
        quantity: parseFloat(formData.quantity),
        unitPrice: parseFloat(formData.unitPrice),
        totalAmount: parseFloat(formData.totalAmount),
        warehouseId: parseInt(formData.warehouseId, 10),
        paymentStatus: formData.paymentStatus,
        orderDate: formData.orderDate,
        remarks: formData.remarks.trim(),
      };

      await updateSalesApi(selectedSales.id, payload);
      showToast("success", `Sales Order ${payload.orderNumber} updated successfully!`);
      setIsEditModalOpen(false);
      fetchData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? Object.values(err.response.data.errors).join(", ")
          : "Failed to update sales order.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Sales Order
  const handleDeleteSales = async () => {
    if (!selectedSales) return;
    setSubmitting(true);
    try {
      await deleteSalesApi(selectedSales.id);
      showToast("success", `Sales Order ${selectedSales.orderNumber} deleted successfully.`);
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete sales order.";
      showToast("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Calculated Stats
  const totalRevenue = salesList.reduce((acc, s) => acc + (s.totalAmount || 0), 0);
  const totalQtySold = salesList.reduce((acc, s) => acc + (s.quantity || 0), 0);
  const paidOrdersCount = salesList.filter((s) => s.paymentStatus === "PAID").length;

  // Filtered Sales Orders List
  const filteredSales = salesList.filter((s) => {
    const matchesStatus = paymentStatusFilter === "ALL" || s.paymentStatus === paymentStatusFilter;
    const matchesBuyer = buyerTypeFilter === "ALL" || s.buyerType === buyerTypeFilter;

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (s.orderNumber && s.orderNumber.toLowerCase().includes(query)) ||
      (s.buyerName && s.buyerName.toLowerCase().includes(query)) ||
      (s.cropName && s.cropName.toLowerCase().includes(query)) ||
      (s.warehouseName && s.warehouseName.toLowerCase().includes(query)) ||
      (s.remarks && s.remarks.toLowerCase().includes(query));

    return matchesStatus && matchesBuyer && matchesSearch;
  });

  return (
    <div className="members-page-content">
      {/* TITLE & HEADER BAR */}
      <div className="content-title-bar">
        <div>
          <h1>Sales Orders Management</h1>
          <p className="subtitle">
            Manage crop sales orders, track buyers, dispatches & payment settlements
          </p>
        </div>
        <div className="title-actions">
          <button className="btn btn-secondary" onClick={fetchData} disabled={loading}>
            {loading ? "Refreshing..." : "🔄 Refresh"}
          </button>
          <button className="btn btn-primary" onClick={openAddModal}>
            ➕ Create Sales Order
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
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Total Sales Orders</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#1e293b", marginTop: "0.25rem" }}>{salesList.length}</div>
        </div>
        <div className="panel-card" style={{ padding: "1.25rem", margin: 0 }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Total Sales Revenue</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#16a34a", marginTop: "0.25rem" }}>₹ {totalRevenue.toLocaleString("en-IN")}</div>
        </div>
        <div className="panel-card" style={{ padding: "1.25rem", margin: 0 }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Total Quantity Sold</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#2563eb", marginTop: "0.25rem" }}>{totalQtySold.toLocaleString("en-IN")} MT</div>
        </div>
        <div className="panel-card" style={{ padding: "1.25rem", margin: 0 }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>Settled / Paid Orders</span>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#059669", marginTop: "0.25rem" }}>{paidOrdersCount} / {salesList.length}</div>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="filter-card">
        <div className="filter-search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by Order #, Buyer Name, Crop, Warehouse..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="payment-status-filter">Payment Filter:</label>
          <select
            id="payment-status-filter"
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="PAID">PAID</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="buyer-type-filter">Buyer Type Filter:</label>
          <select
            id="buyer-type-filter"
            value={buyerTypeFilter}
            onChange={(e) => setBuyerTypeFilter(e.target.value)}
          >
            <option value="ALL">All Buyer Types</option>
            <option value="APMC">APMC</option>
            <option value="PRIVATE">PRIVATE</option>
            <option value="E_NAM">E_NAM</option>
            <option value="EXPORT">EXPORT</option>
          </select>
        </div>
      </div>

      {/* MAIN DATA TABLE PANEL */}
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2>Sales Orders & Transactions</h2>
          </div>
          <span className="count-pill">{filteredSales.length} Orders</span>
        </div>

        <div className="panel-body">
          {loading ? (
            <div className="loading-state">Loading sales orders...</div>
          ) : filteredSales.length > 0 ? (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Buyer Name</th>
                    <th>Buyer Type</th>
                    <th>Crop Name</th>
                    <th>Qty (MT)</th>
                    <th>Unit Price (₹)</th>
                    <th>Total Amount (₹)</th>
                    <th>Dispatch Warehouse</th>
                    <th>Payment Status</th>
                    <th>Order Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSales.map((s) => (
                    <tr key={s.id}>
                      <td className="font-mono font-bold">{s.orderNumber}</td>
                      <td className="font-bold">{s.buyerName}</td>
                      <td>
                        <span className="badge badge-warning" style={{ backgroundColor: "#f1f5f9", color: "#334155", border: "1px solid #cbd5e1" }}>
                          {s.buyerType || "N/A"}
                        </span>
                      </td>
                      <td className="font-bold">{s.cropName}</td>
                      <td>{s.quantity}</td>
                      <td>₹ {s.unitPrice?.toLocaleString("en-IN")}</td>
                      <td className="font-bold">₹ {s.totalAmount?.toLocaleString("en-IN")}</td>
                      <td>{s.warehouseName || `Warehouse ID: ${s.warehouseId}`}</td>
                      <td>
                        <span
                          className={`badge ${
                            s.paymentStatus === "PAID" ? "badge-success" : "badge-warning"
                          }`}
                        >
                          {s.paymentStatus}
                        </span>
                      </td>
                      <td>{s.orderDate || "N/A"}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn view"
                            title="View Order Details"
                            onClick={() => openViewModal(s)}
                          >
                            👁️ View
                          </button>
                          <button
                            className="action-btn edit"
                            title="Edit Order"
                            onClick={() => openEditModal(s)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="action-btn delete"
                            title="Delete Order"
                            onClick={() => openDeleteModal(s)}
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
              <div className="empty-icon">📈</div>
              <h3>No Sales Orders Found</h3>
              <p>
                {salesList.length === 0
                  ? "No sales orders found."
                  : "No sales order matches the current search and filter criteria."}
              </p>
              {salesList.length === 0 && (
                <button className="btn btn-primary" onClick={openAddModal}>
                  Create First Sales Order
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ================= CREATE SALES ORDER MODAL ================= */}
      {isAddModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Create New Sales Order</h2>
              <button className="close-btn" onClick={() => setIsAddModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleCreateSales}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="add-orderNumber">Order Number *</label>
                  <input
                    id="add-orderNumber"
                    name="orderNumber"
                    type="text"
                    placeholder="e.g. SO-1001"
                    value={formData.orderNumber}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-buyerName">Buyer Name *</label>
                  <input
                    id="add-buyerName"
                    name="buyerName"
                    type="text"
                    placeholder="e.g. Agro Traders Pvt Ltd"
                    value={formData.buyerName}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-buyerType">Buyer Type</label>
                  <select
                    id="add-buyerType"
                    name="buyerType"
                    value={formData.buyerType}
                    onChange={handleInputChange}
                  >
                    <option value="APMC">APMC Mandi</option>
                    <option value="PRIVATE">PRIVATE Corporate</option>
                    <option value="E_NAM">e-NAM Platform</option>
                    <option value="EXPORT">EXPORT International</option>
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
                  <label htmlFor="add-quantity">Quantity (MT) *</label>
                  <input
                    id="add-quantity"
                    name="quantity"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="e.g. 100"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-unitPrice">Unit Price (₹/MT) *</label>
                  <input
                    id="add-unitPrice"
                    name="unitPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="e.g. 2500"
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
                    placeholder="e.g. 250000"
                    value={formData.totalAmount}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="add-warehouseId">Dispatch Warehouse *</label>
                  <select
                    id="add-warehouseId"
                    name="warehouseId"
                    value={formData.warehouseId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">-- Select Dispatch Warehouse --</option>
                    {warehouses.map((wh) => (
                      <option key={wh.id} value={wh.id}>
                        {wh.name} ({wh.warehouseCode})
                      </option>
                    ))}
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
                  <label htmlFor="add-orderDate">Order Date *</label>
                  <input
                    id="add-orderDate"
                    name="orderDate"
                    type="date"
                    value={formData.orderDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="add-remarks">Remarks / Delivery Notes</label>
                  <input
                    id="add-remarks"
                    name="remarks"
                    type="text"
                    placeholder="e.g. Payment due within 15 days of dispatch"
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
                  {submitting ? "Submitting..." : "Save Sales Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT SALES ORDER MODAL ================= */}
      {isEditModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Edit Sales Order: {selectedSales?.orderNumber}</h2>
              <button className="close-btn" onClick={() => setIsEditModalOpen(false)}>
                ✕
              </button>
            </div>

            {formError && <div className="modal-error">⚠️ {formError}</div>}

            <form onSubmit={handleUpdateSales}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="edit-orderNumber">Order Number *</label>
                  <input
                    id="edit-orderNumber"
                    name="orderNumber"
                    type="text"
                    value={formData.orderNumber}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-buyerName">Buyer Name *</label>
                  <input
                    id="edit-buyerName"
                    name="buyerName"
                    type="text"
                    value={formData.buyerName}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-buyerType">Buyer Type</label>
                  <select
                    id="edit-buyerType"
                    name="buyerType"
                    value={formData.buyerType}
                    onChange={handleInputChange}
                  >
                    <option value="APMC">APMC Mandi</option>
                    <option value="PRIVATE">PRIVATE Corporate</option>
                    <option value="E_NAM">e-NAM Platform</option>
                    <option value="EXPORT">EXPORT International</option>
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
                  <label htmlFor="edit-quantity">Quantity (MT) *</label>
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
                  <label htmlFor="edit-unitPrice">Unit Price (₹/MT) *</label>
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
                  <label htmlFor="edit-warehouseId">Dispatch Warehouse *</label>
                  <select
                    id="edit-warehouseId"
                    name="warehouseId"
                    value={formData.warehouseId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">-- Select Dispatch Warehouse --</option>
                    {warehouses.map((wh) => (
                      <option key={wh.id} value={wh.id}>
                        {wh.name} ({wh.warehouseCode})
                      </option>
                    ))}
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
                  <label htmlFor="edit-orderDate">Order Date *</label>
                  <input
                    id="edit-orderDate"
                    name="orderDate"
                    type="date"
                    value={formData.orderDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="edit-remarks">Remarks / Delivery Notes</label>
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
                  {submitting ? "Updating..." : "Update Sales Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= VIEW SALES ORDER MODAL ================= */}
      {isViewModalOpen && selectedSales && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Sales Order Information</h2>
              <button className="close-btn" onClick={() => setIsViewModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="view-details-grid">
              <div className="detail-item">
                <span className="detail-label">Database ID</span>
                <span className="detail-value">{selectedSales.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Order Number</span>
                <span className="detail-value font-mono font-bold">{selectedSales.orderNumber}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Buyer Name</span>
                <span className="detail-value font-bold">{selectedSales.buyerName}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Buyer Type</span>
                <span className="detail-value">{selectedSales.buyerType || "N/A"}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Crop Name</span>
                <span className="detail-value">{selectedSales.cropName}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Quantity</span>
                <span className="detail-value">{selectedSales.quantity} MT</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Unit Price</span>
                <span className="detail-value">₹ {selectedSales.unitPrice?.toLocaleString("en-IN")}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Total Amount</span>
                <span className="detail-value font-bold">₹ {selectedSales.totalAmount?.toLocaleString("en-IN")}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Dispatch Warehouse</span>
                <span className="detail-value">{selectedSales.warehouseName || `Warehouse ID: ${selectedSales.warehouseId}`}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Payment Status</span>
                <span className="detail-value">
                  <span
                    className={`badge ${
                      selectedSales.paymentStatus === "PAID" ? "badge-success" : "badge-warning"
                    }`}
                  >
                    {selectedSales.paymentStatus}
                  </span>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Order Date</span>
                <span className="detail-value">{selectedSales.orderDate || "N/A"}</span>
              </div>
              <div className="detail-item full-width">
                <span className="detail-label">Remarks</span>
                <span className="detail-value">{selectedSales.remarks || "No remarks provided"}</span>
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
      {isDeleteModalOpen && selectedSales && (
        <div className="modal-backdrop">
          <div className="modal-card compact">
            <div className="modal-header">
              <h2>Confirm Delete Sales Order</h2>
              <button className="close-btn" onClick={() => setIsDeleteModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="confirm-body">
              <p>
                Are you sure you want to delete sales order <strong>{selectedSales.orderNumber}</strong> for {selectedSales.buyerName}?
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
                onClick={handleDeleteSales}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Yes, Delete Order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;

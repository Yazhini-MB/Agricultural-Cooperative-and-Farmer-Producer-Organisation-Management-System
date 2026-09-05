import React, { useState, useEffect } from "react";
import { getCommoditiesApi } from "../services/api";

const MarketPrices = () => {
  const [commodities, setCommodities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedCommodity, setSelectedCommodity] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchCommodities = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getCommoditiesApi();
      setCommodities(response.data || []);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Unable to fetch market prices. Please check backend API connection.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommodities();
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

  // Summary Metrics Calculations
  const totalCommodities = commodities.length;

  const validMarketPrices = commodities
    .map((c) => c.marketPrice)
    .filter((p) => typeof p === "number" && !isNaN(p));

  const avgMarketPrice =
    validMarketPrices.length > 0
      ? validMarketPrices.reduce((sum, val) => sum + val, 0) / validMarketPrices.length
      : 0;

  const activeCommodities = commodities.filter(
    (c) => (c.status || "").toUpperCase() === "ACTIVE"
  ).length;

  // Filter Options
  const uniqueCategories = Array.from(
    new Set(commodities.map((c) => c.category).filter(Boolean))
  ).sort();

  // Filtered Commodities List
  const filteredCommodities = commodities.filter((item) => {
    const matchesCategory =
      categoryFilter === "ALL" || item.category === categoryFilter;

    const matchesStatus =
      statusFilter === "ALL" ||
      (item.status || "").toUpperCase() === statusFilter.toUpperCase();

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (item.commodityCode && item.commodityCode.toLowerCase().includes(query)) ||
      (item.name && item.name.toLowerCase().includes(query)) ||
      (item.category && item.category.toLowerCase().includes(query)) ||
      (item.description && item.description.toLowerCase().includes(query));

    return matchesCategory && matchesStatus && matchesSearch;
  });

  const openViewModal = (item) => {
    setSelectedCommodity(item);
    setIsViewModalOpen(true);
  };

  return (
    <div className="members-page-content">
      {/* TITLE & HEADER BAR */}
      <div className="content-title-bar">
        <div>
          <h1>Market Prices & Commodities</h1>
          <p className="subtitle">
            Track agricultural commodity market rates, MSP, and pricing trends
          </p>
        </div>
        <div className="title-actions">
          <button className="btn btn-secondary" onClick={fetchCommodities} disabled={loading}>
            {loading ? "Refreshing..." : "🔄 Refresh"}
          </button>
        </div>
      </div>

      {/* ERROR ALERT */}
      {error && (
        <div className="error-alert">
          <span>⚠️ {error}</span>
          <button onClick={fetchCommodities}>Retry</button>
        </div>
      )}

      {/* ================= 3 SUMMARY CARDS ================= */}
      <div className="members-summary-grid">
        {/* CARD 1: TOTAL COMMODITIES */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">TOTAL COMMODITIES</span>
            <div className="summary-card-icon-wrapper">
              <span>🌱</span>
            </div>
          </div>
          <div className="summary-card-value">{totalCommodities}</div>
          <div className="summary-card-subtext">Catalog items</div>
        </div>

        {/* CARD 2: AVG MARKET PRICE */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">AVG MARKET PRICE</span>
            <div className="summary-card-icon-wrapper">
              <span>📈</span>
            </div>
          </div>
          <div className="summary-card-value">
            ₹ {avgMarketPrice.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="summary-card-subtext">Per unit average</div>
        </div>

        {/* CARD 3: ACTIVE COMMODITIES */}
        <div className="members-summary-card">
          <div className="summary-card-header">
            <span className="summary-card-label">ACTIVE COMMODITIES</span>
            <div className="summary-card-icon-wrapper">
              <span>✅</span>
            </div>
          </div>
          <div className="summary-card-value">{activeCommodities}</div>
          <div className="summary-card-subtext">Available for trade</div>
        </div>
      </div>

      {/* ================= SEARCH & FILTER BAR ================= */}
      <div className="filter-card">
        <div className="filter-search">
          <span style={{ position: "absolute", left: "0.75rem", color: "#64748b" }}>🔍</span>
          <input
            type="text"
            placeholder="Search commodity name, code, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="category-filter">Category:</label>
          <select
            id="category-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            {uniqueCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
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
            <h2>Commodity Market Prices</h2>
          </div>
          <span className="count-pill">{filteredCommodities.length} Listed</span>
        </div>

        <div className="panel-body">
          {loading ? (
            <div className="loading-state">Loading market prices...</div>
          ) : filteredCommodities.length > 0 ? (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>COMMODITY CODE</th>
                    <th>COMMODITY NAME</th>
                    <th>CATEGORY</th>
                    <th>UNIT</th>
                    <th>MSP (₹)</th>
                    <th>MARKET PRICE (₹)</th>
                    <th>STATUS</th>
                    <th>LAST UPDATED</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCommodities.map((item) => (
                    <tr key={item.id}>
                      <td className="font-mono">{item.commodityCode}</td>
                      <td className="font-bold">{item.name}</td>
                      <td>{item.category || "General"}</td>
                      <td>{item.unitOfMeasure || "Quintal"}</td>
                      <td>
                        {item.minimumSupportPrice != null
                          ? `₹ ${item.minimumSupportPrice.toLocaleString("en-IN")}`
                          : "N/A"}
                      </td>
                      <td className="font-bold" style={{ color: "#16a34a" }}>
                        {item.marketPrice != null
                          ? `₹ ${item.marketPrice.toLocaleString("en-IN")}`
                          : "N/A"}
                      </td>
                      <td>
                        <span
                          className={`status-badge-dot ${
                            (item.status || "").toLowerCase() === "active"
                              ? "active"
                              : "inactive"
                          }`}
                        >
                          <span className="dot-indicator"></span>
                          {item.status || "Active"}
                        </span>
                      </td>
                      <td>{formatDate(item.updatedAt || item.createdAt)}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn view"
                            title="View Commodity Details"
                            onClick={() => openViewModal(item)}
                          >
                            👁️ View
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
              <div className="empty-icon">🌱</div>
              <h3>No Market Prices Found</h3>
              <p>
                {commodities.length === 0
                  ? "No commodity records found."
                  : "No commodity matches the current search and filter criteria."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ================= VIEW COMMODITY DETAILS MODAL ================= */}
      {isViewModalOpen && selectedCommodity && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Commodity Details</h2>
              <button className="close-btn" onClick={() => setIsViewModalOpen(false)}>
                ✕
              </button>
            </div>

            <div className="view-details-grid">
              <div className="detail-item">
                <span className="detail-label">Database ID</span>
                <span className="detail-value">{selectedCommodity.id}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Commodity Code</span>
                <span className="detail-value font-mono">{selectedCommodity.commodityCode}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Commodity Name</span>
                <span className="detail-value font-bold">{selectedCommodity.name}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Category</span>
                <span className="detail-value">{selectedCommodity.category || "General"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Unit of Measure</span>
                <span className="detail-value">{selectedCommodity.unitOfMeasure || "Quintal"}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Minimum Support Price (MSP)</span>
                <span className="detail-value">
                  {selectedCommodity.minimumSupportPrice != null
                    ? `₹ ${selectedCommodity.minimumSupportPrice.toLocaleString("en-IN")}`
                    : "N/A"}
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Current Market Price</span>
                <span className="detail-value font-bold" style={{ color: "#16a34a" }}>
                  {selectedCommodity.marketPrice != null
                    ? `₹ ${selectedCommodity.marketPrice.toLocaleString("en-IN")}`
                    : "N/A"}
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Status</span>
                <span className="detail-value">{selectedCommodity.status || "ACTIVE"}</span>
              </div>

              <div className="detail-item" style={{ gridColumn: "span 2" }}>
                <span className="detail-label">Description</span>
                <span className="detail-value">
                  {selectedCommodity.description || "No description provided."}
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Created At</span>
                <span className="detail-value">{formatDate(selectedCommodity.createdAt)}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Last Updated</span>
                <span className="detail-value">{formatDate(selectedCommodity.updatedAt)}</span>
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
    </div>
  );
};

export default MarketPrices;

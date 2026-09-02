import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Reports from "./Reports";
import Settings from "./Settings";
import BoardMeetings from "./BoardMeetings";
import Compliance from "./Compliance";
import {
  getMembersApi,
  getProcurementsApi,
  getWarehousesApi,
  getInventoriesApi,
  getSalesApi,
  getCommoditiesApi,
  getLoansApi,
  getCollectionCentersApi,
  getFarmersApi,
  getShareCapitalApi,
  getPaymentsApi,
} from "../services/api";

const MODULES = [
  { id: "dashboard", label: "Dashboard", icon: "📊", endpoint: "/api/*" },
  { id: "members", label: "Members", icon: "👥", endpoint: "/api/members" },
  { id: "procurement", label: "Procurement", icon: "🌾", endpoint: "/api/procurements" },
  { id: "sales", label: "Sales Orders", icon: "📈", endpoint: "/api/sales" },
  { id: "warehouse", label: "Warehouse", icon: "🏭", endpoint: "/api/warehouses" },
  { id: "finance", label: "Finance & Loans", icon: "💰", endpoint: "/api/loans" },
  { id: "market", label: "Market Prices", icon: "🌱", endpoint: "/api/commodities" },
  { id: "collection", label: "Collection Centres", icon: "🏢", endpoint: "/api/collection-centers" },
  { id: "reports", label: "Reports", icon: "📑", endpoint: null },
  { id: "board", label: "Board Meetings", icon: "🤝", endpoint: null },
  { id: "compliance", label: "Compliance", icon: "⚖️", endpoint: null },
  { id: "settings", label: "Settings", icon: "⚙️", endpoint: null },
];

const Dashboard = () => {
  const location = useLocation();
  const activeModule = new URLSearchParams(location.search).get("module");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const activeTab = "dashboard";

  const [members, setMembers] = useState([]);
  const [procurements, setProcurements] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [inventories, setInventories] = useState([]);
  const [sales, setSales] = useState([]);
  const [commodities, setCommodities] = useState([]);
  const [loans, setLoans] = useState([]);
  const [collectionCenters, setCollectionCenters] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [shareCapitals, setShareCapitals] = useState([]);
  const [payments, setPayments] = useState([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      const results = await Promise.allSettled([
        getMembersApi(),
        getProcurementsApi(),
        getWarehousesApi(),
        getInventoriesApi(),
        getSalesApi(),
        getCommoditiesApi(),
        getLoansApi(),
        getCollectionCentersApi(),
        getFarmersApi(),
        getShareCapitalApi(),
        getPaymentsApi(),
      ]);

      if (results[0].status === "fulfilled") setMembers(results[0].value.data || []);
      if (results[1].status === "fulfilled") setProcurements(results[1].value.data || []);
      if (results[2].status === "fulfilled") setWarehouses(results[2].value.data || []);
      if (results[3].status === "fulfilled") setInventories(results[3].value.data || []);
      if (results[4].status === "fulfilled") setSales(results[4].value.data || []);
      if (results[5].status === "fulfilled") setCommodities(results[5].value.data || []);
      if (results[6].status === "fulfilled") setLoans(results[6].value.data || []);
      if (results[7].status === "fulfilled") setCollectionCenters(results[7].value.data || []);
      if (results[8].status === "fulfilled") setFarmers(results[8].value.data || []);
      if (results[9].status === "fulfilled") setShareCapitals(results[9].value.data || []);
      if (results[10].status === "fulfilled") setPayments(results[10].value.data || []);

      const allRejected = results.every((r) => r.status === "rejected");
      if (allRejected) {
        setError("Unable to connect to backend APIs. Please verify backend server status.");
      }
    } catch (err) {
      setError("An unexpected error occurred while fetching dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (activeModule === "reports") {
    return <Reports />;
  }

  if (activeModule === "settings") {
    return <Settings />;
  }

  if (activeModule === "board") {
    return <BoardMeetings />;
  }

  if (activeModule === "compliance") {
    return <Compliance />;
  }

  const totalSalesRevenue = sales.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
  const currentModule = MODULES.find((m) => m.id === activeTab) || MODULES[0];

  return (
    <div className="dashboard-page-content">
      {/* TITLE BAR */}
      <div className="content-title-bar">
        <div>
          <h1>{currentModule.label}</h1>
          <p className="subtitle">
            Agricultural Cooperative Management
          </p>
        </div>
        <div className="title-actions">
          <button className="btn btn-secondary" onClick={fetchDashboardData} disabled={loading}>
            {loading ? "Syncing..." : "🔄 Refresh Data"}
          </button>
          <button className="btn btn-primary" title="Export Summary">
            📥 Export Summary
          </button>
        </div>
      </div>

          {error && (
            <div className="error-alert">
              <span>⚠️ {error}</span>
              <button onClick={fetchDashboardData}>Retry Sync</button>
            </div>
          )}

          {/* ================= TAB 1: MAIN DASHBOARD OVERVIEW ================= */}
          {activeTab === "dashboard" && (
            <>
              {/* STATISTIC CARDS GRID */}
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-header">
                    <span className="stat-title">Total FPO Members</span>
                    <div className="stat-icon-bg green">👥</div>
                  </div>
                  <div className="stat-value">{loading ? "..." : members.length}</div>
                  <div className="stat-footer">
                    <span className="stat-desc">
                      {members.length === 0 ? "0 Registered Members" : `${members.length} Active Members`}
                    </span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <span className="stat-title">Crop Procurements</span>
                    <div className="stat-icon-bg orange">🌾</div>
                  </div>
                  <div className="stat-value">{loading ? "..." : procurements.length}</div>
                  <div className="stat-footer">
                    <span className="stat-desc">
                      {procurements.length === 0 ? "0 Transactions" : `${procurements.length} Recorded Entries`}
                    </span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <span className="stat-title">Warehouses / Inventories</span>
                    <div className="stat-icon-bg blue">🏭</div>
                  </div>
                  <div className="stat-value">
                    {loading ? "..." : warehouses.length || inventories.length}
                  </div>
                  <div className="stat-footer">
                    <span className="stat-desc">
                      {warehouses.length === 0 && inventories.length === 0
                        ? "0 Facilities Registered"
                        : `${warehouses.length || inventories.length} Storage Facilities`}
                    </span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <span className="stat-title">Total Sales Revenue</span>
                    <div className="stat-icon-bg purple">💰</div>
                  </div>
                  <div className="stat-value">
                    {loading ? "..." : `₹ ${totalSalesRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
                  </div>
                  <div className="stat-footer">
                    <span className="stat-desc">
                      {sales.length === 0 ? "₹ 0.00 Revenue" : `${sales.length} Completed Orders`}
                    </span>
                  </div>
                </div>
              </section>

              {/* TWO COLUMN CONTENT GRID */}
              <div className="dashboard-grid">
                {/* LEFT COLUMN */}
                <div className="grid-column flex-2">
                  {/* CROP PROCUREMENTS SECTION */}
                  <div className="panel-card">
                    <div className="panel-header">
                      <div>
                        <h2>Crop Procurements</h2>
                      </div>
                      <span className="count-pill">{procurements.length} Entries</span>
                    </div>
                    <div className="panel-body">
                      {loading ? (
                        <div className="loading-state">Fetching procurement data from backend...</div>
                      ) : procurements.length > 0 ? (
                        <div className="table-wrapper">
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th>No.</th>
                                <th>Member</th>
                                <th>Crop</th>
                                <th>Quantity</th>
                                <th>Total Amount</th>
                                <th>Grade</th>
                              </tr>
                            </thead>
                            <tbody>
                              {procurements.map((p, idx) => (
                                <tr key={p.id || idx}>
                                  <td>{p.procurementNumber || `#${p.id}`}</td>
                                  <td>{p.memberName || p.memberId || "Member"}</td>
                                  <td>{p.cropName || "Crop"}</td>
                                  <td>{p.quantity ? `${p.quantity} Quintals` : "N/A"}</td>
                                  <td>₹ {p.totalAmount || 0}</td>
                                  <td>
                                    <span className="badge badge-success">
                                      {p.grade || "Standard"}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="empty-state">
                          <div className="empty-icon">🌾</div>
                          <h3>No Procurements Recorded</h3>
                          <p>No procurement records recorded.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* WAREHOUSE & STOCK OVERVIEW */}
                  <div className="panel-card">
                    <div className="panel-header">
                      <div>
                        <h2>Warehouse & Stock Overview</h2>
                      </div>
                      <span className="count-pill">
                        {warehouses.length || inventories.length} Units
                      </span>
                    </div>
                    <div className="panel-body">
                      {loading ? (
                        <div className="loading-state">Fetching warehouse facilities from backend...</div>
                      ) : warehouses.length > 0 ? (
                        <div className="table-wrapper">
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th>Code</th>
                                <th>Warehouse Name</th>
                                <th>Location</th>
                                <th>Capacity</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {warehouses.map((w, idx) => (
                                <tr key={w.id || idx}>
                                  <td>{w.warehouseCode || `#${w.id}`}</td>
                                  <td>{w.name || "Central Storage"}</td>
                                  <td>{w.location || "N/A"}</td>
                                  <td>{w.capacity ? `${w.capacity} MT` : "N/A"}</td>
                                  <td>
                                    <span className="badge badge-success">
                                      {w.status || "Active"}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="empty-state">
                          <div className="empty-icon">🏭</div>
                          <h3>No Warehouse Facilities Recorded</h3>
                          <p>No warehouse facilities recorded.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN */}
                <div className="grid-column flex-1">
                  {/* RECENT SALES & DISTRIBUTION */}
                  <div className="panel-card">
                    <div className="panel-header">
                      <div>
                        <h2>Sales & Distribution</h2>
                      </div>
                      <span className="count-pill">{sales.length} Orders</span>
                    </div>
                    <div className="panel-body">
                      {loading ? (
                        <div className="loading-state">Fetching sales data from backend...</div>
                      ) : sales.length > 0 ? (
                        <div className="sales-list">
                          {sales.map((s, idx) => (
                            <div key={s.id || idx} className="sales-item">
                              <div>
                                <span className="item-title">
                                  {s.buyerName || `Order #${s.orderNumber || s.id}`}
                                </span>
                                <span className="item-sub">
                                  {s.cropName ? `${s.cropName} (${s.quantity || 0} Qtl)` : "Sales Produce"}
                                </span>
                              </div>
                              <span className="item-amount">₹ {s.totalAmount || 0}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="empty-state compact">
                          <div className="empty-icon">📈</div>
                          <h3>No Sales Transactions</h3>
                          <p>No sales records found.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* COMMODITY MASTER CATALOG */}
                  <div className="panel-card">
                    <div className="panel-header">
                      <div>
                        <h2>Commodity Catalog</h2>
                      </div>
                      <span className="count-pill">{commodities.length} Items</span>
                    </div>
                    <div className="panel-body">
                      {loading ? (
                        <div className="loading-state">Fetching commodity catalog...</div>
                      ) : commodities.length > 0 ? (
                        <div className="commodity-list">
                          {commodities.map((c, idx) => (
                            <div key={c.id || idx} className="commodity-item">
                              <div>
                                <span className="commodity-name">🌱 {c.name}</span>
                                {c.marketPrice && (
                                  <span className="item-sub">Market: ₹ {c.marketPrice}/Qtl</span>
                                )}
                              </div>
                              <span className="commodity-code">{c.commodityCode || `COM-${idx + 1}`}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="empty-state compact">
                          <div className="empty-icon">🌱</div>
                          <h3>No Commodities Listed</h3>
                          <p>No commodities listed.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ================= GENERIC MODULE VIEW FOR OTHER SRS TABS ================= */}
          {activeTab !== "dashboard" && (
            <div className="panel-card full-module-panel">
              <div className="panel-header">
                <div>
                  <h2>{currentModule.label} Module</h2>
                </div>
                <span className="count-pill">
                  {currentModule.id === "members"
                    ? `${members.length} Members (${farmers.length} Farmers)`
                    : currentModule.id === "procurement"
                    ? `${procurements.length} Records`
                    : currentModule.id === "sales"
                    ? `${sales.length} Orders (${payments.length} Payments)`
                    : currentModule.id === "warehouse"
                    ? `${warehouses.length} Units`
                    : currentModule.id === "finance"
                    ? `${loans.length} Loans (${shareCapitals.length} Share Capital)`
                    : currentModule.id === "market"
                    ? `${commodities.length} Commodities`
                    : currentModule.id === "collection"
                    ? `${collectionCenters.length} Centres`
                    : "SRS Module"}
                </span>
              </div>
              <div className="panel-body">
                {loading ? (
                  <div className="loading-state">Loading module records...</div>
                ) : currentModule.endpoint ? (
                  <div className="empty-state">
                    <div className="empty-icon">{currentModule.icon}</div>
                    <h3>No Data Available</h3>
                    <p>
                      No records found for this module.
                    </p>
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">{currentModule.icon}</div>
                    <h3>No Data Available</h3>
                    <p>
                      No records found for {currentModule.label}.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
    </div>
  );
};

export default Dashboard;

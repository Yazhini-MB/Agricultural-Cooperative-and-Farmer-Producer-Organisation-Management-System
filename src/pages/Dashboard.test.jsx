import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./Dashboard";
import MainLayout from "../layouts/MainLayout";
import { AuthProvider } from "../context/AuthContext";
import { setToken, removeToken } from "../utils/token";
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

const TEST_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbkBleGFtcGxlLmNvbSIsImV4cCI6NDEwMjQ0NDgwMH0.signature";

jest.mock("../services/api", () => ({
  getMembersApi: jest.fn(),
  getProcurementsApi: jest.fn(),
  getWarehousesApi: jest.fn(),
  getInventoriesApi: jest.fn(),
  getSalesApi: jest.fn(),
  getCommoditiesApi: jest.fn(),
  getLoansApi: jest.fn(),
  getCollectionCentersApi: jest.fn(),
  getFarmersApi: jest.fn(),
  getShareCapitalApi: jest.fn(),
  getPaymentsApi: jest.fn(),
}));

describe("Dashboard Page API Integration", () => {
  beforeEach(() => {
    setToken(TEST_TOKEN);
    getMembersApi.mockResolvedValue({ data: [] });
    getProcurementsApi.mockResolvedValue({ data: [] });
    getWarehousesApi.mockResolvedValue({ data: [] });
    getInventoriesApi.mockResolvedValue({ data: [] });
    getSalesApi.mockResolvedValue({ data: [] });
    getCommoditiesApi.mockResolvedValue({ data: [] });
    getLoansApi.mockResolvedValue({ data: [] });
    getCollectionCentersApi.mockResolvedValue({ data: [] });
    getFarmersApi.mockResolvedValue({ data: [] });
    getShareCapitalApi.mockResolvedValue({ data: [] });
    getPaymentsApi.mockResolvedValue({ data: [] });
  });

  afterEach(() => {
    removeToken();
  });

  test("renders sidebar branding, top header, title, and empty state cards when API returns empty lists", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="*" element={<Dashboard />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getAllByText("AgroCoopMS").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Search members, procurements/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("No Procurements Recorded")).toBeInTheDocument();
      expect(screen.getByText("No Warehouse Facilities Recorded")).toBeInTheDocument();
      expect(screen.getByText("No Sales Transactions")).toBeInTheDocument();
      expect(screen.getByText("No Commodities Listed")).toBeInTheDocument();
    });
  });

  test("renders real backend data when API endpoints return data", async () => {
    getMembersApi.mockResolvedValueOnce({ data: [{ id: 1, name: "John Farmer" }] });
    getProcurementsApi.mockResolvedValueOnce({
      data: [{ id: 101, memberName: "John Farmer", cropName: "Wheat", quantity: 50, totalAmount: 15000 }],
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="*" element={<Dashboard />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Wheat")).toBeInTheDocument();
      expect(screen.getByText(/15000/)).toBeInTheDocument();
    });
  });

  test("renders currency symbol (₹) and emojis correctly without mojibake", async () => {
    getSalesApi.mockResolvedValueOnce({
      data: [{ id: 1, buyerName: "Buyer 1", cropName: "Rice", quantity: 10, totalAmount: 50000 }],
    });
    getCommoditiesApi.mockResolvedValueOnce({
      data: [{ id: 1, name: "Wheat", marketPrice: 2200, commodityCode: "WHT-01" }],
    });
    getProcurementsApi.mockResolvedValueOnce({
      data: [{ id: 1, memberName: "Farmer A", cropName: "Soybean", quantity: 20, totalAmount: 30000, grade: "A" }],
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="*" element={<Dashboard />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      // Check for Refresh button emoji
      expect(screen.getByRole("button", { name: /🔄 Refresh Data/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /📥 Export Summary/i })).toBeInTheDocument();

      // Check stat card icons
      expect(screen.getAllByText("👥").length).toBeGreaterThan(0);
      expect(screen.getAllByText("🌾").length).toBeGreaterThan(0);
      expect(screen.getAllByText("🏭").length).toBeGreaterThan(0);
      expect(screen.getAllByText("💰").length).toBeGreaterThan(0);

      // Check rupee currency symbol in sales revenue and catalog
      expect(screen.getByText(/₹ 50,000\.00/)).toBeInTheDocument();
      expect(screen.getByText(/₹ 30000/)).toBeInTheDocument();
      expect(screen.getByText(/Market: ₹ 2200\/Qtl/)).toBeInTheDocument();
    });

    // Verify entire rendered document has no mojibake characters
    const htmlContent = document.body.innerHTML;
    expect(htmlContent).not.toMatch(/Ã|Â|â‚¬|â€¦|Å|ðŸ/);
  });
});



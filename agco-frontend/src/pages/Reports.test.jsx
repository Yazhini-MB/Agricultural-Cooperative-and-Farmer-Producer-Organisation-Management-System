import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Reports from "./Reports";
import { AuthProvider } from "../context/AuthContext";
import {
  getSalesApi,
  getProcurementsApi,
  getMembersApi,
  getWarehousesApi,
  getCommoditiesApi,
} from "../services/api";

jest.mock("../services/api", () => ({
  getSalesApi: jest.fn(),
  getProcurementsApi: jest.fn(),
  getMembersApi: jest.fn(),
  getWarehousesApi: jest.fn(),
  getCommoditiesApi: jest.fn(),
}));

describe("Reports & Analytics Page Integration", () => {
  beforeEach(() => {
    getSalesApi.mockReset();
    getProcurementsApi.mockReset();
    getMembersApi.mockReset();
    getWarehousesApi.mockReset();
    getCommoditiesApi.mockReset();

    getSalesApi.mockResolvedValue({
      data: [
        { id: 1, orderNumber: "SO-101", totalAmount: 500000 },
        { id: 2, orderNumber: "SO-102", totalAmount: 620000 },
      ],
    });

    getProcurementsApi.mockResolvedValue({
      data: [
        { id: 10, quantity: 2000 },
        { id: 11, quantity: 2250 },
      ],
    });

    getMembersApi.mockResolvedValue({
      data: [{ id: 100, name: "Farmer A" }, { id: 101, name: "Farmer B" }],
    });

    getWarehousesApi.mockResolvedValue({
      data: [{ id: 1, name: "Warehouse Alpha", capacity: 10000 }],
    });

    getCommoditiesApi.mockResolvedValue({
      data: [
        { id: 1, name: "Wheat" },
        { id: 2, name: "Rice" },
      ],
    });
  });

  test("renders header, top filters, KPI cards, SVG chart, report table, and notifications", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Reports />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "Reports & Analytics" })).toBeInTheDocument();
    expect(screen.getByText("Comprehensive performance reports across all cooperative operations")).toBeInTheDocument();

    // Check Top KPI Titles
    expect(screen.getByText("Total Revenue")).toBeInTheDocument();
    expect(screen.getByText("Total Procurement")).toBeInTheDocument();
    expect(screen.getByText("Total Sales")).toBeInTheDocument();
    expect(screen.getByText("Active Members")).toBeInTheDocument();

    // Check Tabs
    expect(screen.getByRole("button", { name: "Monthly Revenue" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Procurement Trend" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Commodity Distribution" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Farmer Growth" })).toBeInTheDocument();

    // Check Secondary Metrics
    expect(screen.getByText("Revenue Growth")).toBeInTheDocument();
    expect(screen.getByText("Procurement Efficiency")).toBeInTheDocument();
    expect(screen.getByText("Warehouse Utilization")).toBeInTheDocument();
    expect(screen.getByText("Active Member %")).toBeInTheDocument();

    // Check Report Table
    await waitFor(() => {
      expect(screen.getByText("Monthly Sales & Revenue Summary")).toBeInTheDocument();
      expect(screen.getByText("Crop Procurement & Stock Audit")).toBeInTheDocument();
    });

    // Check Notifications
    expect(screen.getByText("Recent Audit & System Notifications")).toBeInTheDocument();
  });

  test("filters reports by search query and category", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Reports />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Monthly Sales & Revenue Summary")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText("Search report ID or name...");
    fireEvent.change(searchInput, { target: { value: "Stock Audit" } });

    expect(screen.getByText("Crop Procurement & Stock Audit")).toBeInTheDocument();
    expect(screen.queryByText("Monthly Sales & Revenue Summary")).not.toBeInTheDocument();
  });

  test("opens view summary modal when View button is clicked", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Reports />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("REP-2026-001")).toBeInTheDocument();
    });

    const viewButtons = screen.getAllByRole("button", { name: /View/i });
    fireEvent.click(viewButtons[0]);

    expect(screen.getByRole("heading", { name: /Report Details - REP-2026-001/i })).toBeInTheDocument();
  });

  test("opens generate report modal and adds new report", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Reports />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /➕ Generate Report/i }));

    expect(screen.getByRole("heading", { name: "➕ Generate Custom Report" })).toBeInTheDocument();

    const titleInput = screen.getByPlaceholderText(/e\.g\. Q3 Commodity Procurement Analysis/i);
    fireEvent.change(titleInput, { target: { value: "Custom Q3 Audit Report" } });

    const submitBtn = screen.getByRole("button", { name: /^Generate Report$/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Custom Q3 Audit Report")).toBeInTheDocument();
    });
  });
});

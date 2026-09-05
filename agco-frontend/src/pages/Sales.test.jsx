import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Sales from "./Sales";
import { AuthProvider } from "../context/AuthContext";
import {
  getSalesApi,
  createSalesApi,
  updateSalesApi,
  deleteSalesApi,
  getWarehousesApi,
} from "../services/api";

jest.mock("../services/api", () => ({
  getSalesApi: jest.fn(),
  createSalesApi: jest.fn(),
  updateSalesApi: jest.fn(),
  deleteSalesApi: jest.fn(),
  getWarehousesApi: jest.fn(),
}));

describe("Sales Orders Page Integration & CRUD Operations", () => {
  beforeEach(() => {
    getSalesApi.mockReset();
    createSalesApi.mockReset();
    updateSalesApi.mockReset();
    deleteSalesApi.mockReset();
    getWarehousesApi.mockReset();

    getWarehousesApi.mockResolvedValue({
      data: [
        { id: 1, warehouseCode: "WH-001", name: "Central Grain Storage" },
      ],
    });

    getSalesApi.mockResolvedValue({
      data: [
        {
          id: 100,
          orderNumber: "SO-1001",
          buyerName: "Agro Traders Pvt Ltd",
          buyerType: "PRIVATE",
          cropName: "Wheat",
          quantity: 100,
          unitPrice: 2500,
          totalAmount: 250000,
          warehouseId: 1,
          warehouseName: "Central Grain Storage",
          paymentStatus: "PENDING",
          orderDate: "2024-02-20",
          remarks: "Standard delivery order",
        },
      ],
    });
  });

  test("renders sales orders list from backend API", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Sales />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "Sales Orders Management" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("SO-1001")).toBeInTheDocument();
      expect(screen.getByText("Agro Traders Pvt Ltd")).toBeInTheDocument();
      expect(screen.getByText("Wheat")).toBeInTheDocument();
    });
  });

  test("opens Create Sales Order modal, selects warehouse, validates fields, and submits payload", async () => {
    createSalesApi.mockResolvedValueOnce({
      data: {
        id: 101,
        orderNumber: "SO-1002",
        buyerName: "Global Exports Corp",
        buyerType: "EXPORT",
        cropName: "Rice",
        quantity: 200,
        unitPrice: 3000,
        totalAmount: 600000,
        warehouseId: 1,
        warehouseName: "Central Grain Storage",
        paymentStatus: "PAID",
        orderDate: "2024-02-22",
        remarks: "Export batch",
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Sales />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("SO-1001")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Create Sales Order/i }));

    expect(screen.getByRole("heading", { name: "Create New Sales Order" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Buyer Name \*/i), { target: { value: "Global Exports Corp" } });
    fireEvent.change(screen.getByLabelText(/Crop Name \*/i), { target: { value: "Rice" } });
    fireEvent.change(screen.getByLabelText(/Quantity \(MT\) \*/i), { target: { value: "200" } });
    fireEvent.change(screen.getByLabelText(/Unit Price \(₹\/MT\) \*/i), { target: { value: "3000" } });
    fireEvent.change(screen.getByLabelText(/Dispatch Warehouse \*/i), { target: { value: "1" } });

    fireEvent.click(screen.getByRole("button", { name: /Save Sales Order/i }));

    await waitFor(() => {
      expect(createSalesApi).toHaveBeenCalledWith({
        orderNumber: expect.any(String),
        buyerName: "Global Exports Corp",
        buyerType: "PRIVATE",
        cropName: "Rice",
        quantity: 200,
        unitPrice: 3000,
        totalAmount: 600000,
        warehouseId: 1,
        paymentStatus: "PENDING",
        orderDate: expect.any(String),
        remarks: "",
      });
    });
  });

  test("opens Delete Sales Order confirmation modal and deletes record", async () => {
    deleteSalesApi.mockResolvedValueOnce({ data: "Sales record deleted successfully" });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Sales />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("SO-1001")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Delete/i }));

    expect(screen.getByRole("heading", { name: "Confirm Delete Sales Order" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Yes, Delete Order/i }));

    await waitFor(() => {
      expect(deleteSalesApi).toHaveBeenCalledWith(100);
    });
  });
});

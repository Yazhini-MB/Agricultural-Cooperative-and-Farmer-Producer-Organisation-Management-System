import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Warehouse from "./Warehouse";
import { AuthProvider } from "../context/AuthContext";
import {
  getWarehousesApi,
  createWarehouseApi,
  updateWarehouseApi,
  deleteWarehouseApi,
  getInventoriesApi,
} from "../services/api";

jest.mock("../services/api", () => ({
  getWarehousesApi: jest.fn(),
  createWarehouseApi: jest.fn(),
  updateWarehouseApi: jest.fn(),
  deleteWarehouseApi: jest.fn(),
  getInventoriesApi: jest.fn(),
}));

describe("Warehouse Page Integration & CRUD Operations", () => {
  beforeEach(() => {
    getWarehousesApi.mockReset();
    createWarehouseApi.mockReset();
    updateWarehouseApi.mockReset();
    deleteWarehouseApi.mockReset();
    getInventoriesApi.mockReset();

    getInventoriesApi.mockResolvedValue({
      data: [
        {
          id: 1,
          itemCode: "INV-001",
          cropName: "Wheat",
          warehouseId: 10,
          warehouseName: "Central Grain Storage",
          quantity: 500,
          unitOfMeasure: "Kg",
        },
      ],
    });

    getWarehousesApi.mockResolvedValue({
      data: [
        {
          id: 10,
          warehouseCode: "WH-001",
          name: "Central Grain Storage",
          location: "Rampur Yard",
          capacity: 5000,
          currentStock: 1200,
          managerName: "Rajesh Sharma",
          contactNumber: "9876543210",
          status: "ACTIVE",
        },
      ],
    });
  });

  test("renders warehouse list from backend API", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Warehouse />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "Warehouse & Stock Management" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("WH-001")).toBeInTheDocument();
      expect(screen.getByText("Central Grain Storage")).toBeInTheDocument();
      expect(screen.getByText("Rampur Yard")).toBeInTheDocument();
      expect(screen.getByText("Rajesh Sharma")).toBeInTheDocument();
    });
  });

  test("opens Add Warehouse modal, validates fields, and submits payload", async () => {
    createWarehouseApi.mockResolvedValueOnce({
      data: {
        id: 11,
        warehouseCode: "WH-002",
        name: "North Storage Depot",
        location: "Industrial Zone",
        capacity: 3000,
        currentStock: 500,
        managerName: "Suresh Singh",
        contactNumber: "9876543211",
        status: "ACTIVE",
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Warehouse />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("WH-001")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Add Warehouse/i }));

    expect(screen.getByRole("heading", { name: "Add New Storage Warehouse" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Warehouse Name \*/i), { target: { value: "North Storage Depot" } });
    fireEvent.change(screen.getByLabelText(/Storage Capacity \(MT\) \*/i), { target: { value: "3000" } });

    fireEvent.click(screen.getByRole("button", { name: /Save Warehouse/i }));

    await waitFor(() => {
      expect(createWarehouseApi).toHaveBeenCalledWith({
        warehouseCode: expect.any(String),
        name: "North Storage Depot",
        location: "",
        capacity: 3000,
        currentStock: 0,
        managerName: "",
        contactNumber: "",
        status: "ACTIVE",
      });
    });
  });

  test("opens Delete Warehouse confirmation modal and deletes record", async () => {
    deleteWarehouseApi.mockResolvedValueOnce({ data: "Warehouse deleted successfully" });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Warehouse />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("WH-001")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Delete/i }));

    expect(screen.getByRole("heading", { name: "Confirm Delete Warehouse" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Yes, Delete Warehouse/i }));

    await waitFor(() => {
      expect(deleteWarehouseApi).toHaveBeenCalledWith(10);
    });
  });
});

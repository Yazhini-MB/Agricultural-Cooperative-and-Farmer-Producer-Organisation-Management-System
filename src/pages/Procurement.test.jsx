import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Procurement from "./Procurement";
import { AuthProvider } from "../context/AuthContext";
import {
  getProcurementsApi,
  createProcurementApi,
  updateProcurementApi,
  deleteProcurementApi,
  getMembersApi,
} from "../services/api";

jest.mock("../services/api", () => ({
  getProcurementsApi: jest.fn(),
  createProcurementApi: jest.fn(),
  updateProcurementApi: jest.fn(),
  deleteProcurementApi: jest.fn(),
  getMembersApi: jest.fn(),
}));

describe("Procurement Page Integration & CRUD Operations", () => {
  beforeEach(() => {
    getProcurementsApi.mockReset();
    createProcurementApi.mockReset();
    updateProcurementApi.mockReset();
    deleteProcurementApi.mockReset();
    getMembersApi.mockReset();

    getMembersApi.mockResolvedValue({
      data: [
        { id: 1, memberId: "MEM-001", name: "Ramesh Kumar" },
      ],
    });

    getProcurementsApi.mockResolvedValue({
      data: [
        {
          id: 10,
          procurementNumber: "PR-1001",
          memberId: 1,
          memberName: "Ramesh Kumar",
          cropName: "Wheat",
          quantity: 50,
          unitPrice: 2150,
          totalAmount: 107500,
          grade: "A",
          paymentStatus: "PENDING",
          procurementDate: "2024-02-10",
          remarks: "Good quality wheat batch",
        },
      ],
    });
  });

  test("renders procurement list from backend API", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Procurement />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "Procurement Management" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("PR-1001")).toBeInTheDocument();
      expect(screen.getByText("Ramesh Kumar")).toBeInTheDocument();
      expect(screen.getAllByText("Wheat")[0]).toBeInTheDocument();
      expect(screen.getAllByText("PENDING").length).toBeGreaterThan(0);
    });
  });

  test("opens Record Procurement modal, selects member, validates required fields, and submits payload", async () => {
    createProcurementApi.mockResolvedValueOnce({
      data: {
        id: 11,
        procurementNumber: "PR-1002",
        memberId: 1,
        memberName: "Ramesh Kumar",
        cropName: "Paddy",
        quantity: 100,
        unitPrice: 2000,
        totalAmount: 200000,
        grade: "A",
        paymentStatus: "PAID",
        procurementDate: "2024-02-15",
        remarks: "High grade paddy",
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Procurement />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("PR-1001")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Record Procurement/i }));

    expect(screen.getByRole("heading", { name: "Record New Procurement" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Select Member \/ Farmer \*/i), { target: { value: "1" } });
    fireEvent.change(screen.getByLabelText(/Crop Name \*/i), { target: { value: "Paddy" } });
    fireEvent.change(screen.getByLabelText(/Quantity \*/i), { target: { value: "100" } });
    fireEvent.change(screen.getByLabelText(/Unit Price \(₹\) \*/i), { target: { value: "2000" } });

    fireEvent.click(screen.getByRole("button", { name: /Save Procurement/i }));

    await waitFor(() => {
      expect(createProcurementApi).toHaveBeenCalledWith({
        procurementNumber: expect.any(String),
        memberId: 1,
        cropName: "Paddy",
        quantity: 100,
        unitPrice: 2000,
        totalAmount: 200000,
        grade: "A",
        paymentStatus: "PENDING",
        procurementDate: expect.any(String),
        remarks: "",
      });
    });
  });

  test("opens Delete Procurement confirmation modal and deletes record", async () => {
    deleteProcurementApi.mockResolvedValueOnce({ data: "Procurement deleted successfully" });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Procurement />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("PR-1001")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Delete/i }));

    expect(screen.getByRole("heading", { name: "Confirm Delete Procurement" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Yes, Delete Record/i }));

    await waitFor(() => {
      expect(deleteProcurementApi).toHaveBeenCalledWith(10);
    });
  });
});

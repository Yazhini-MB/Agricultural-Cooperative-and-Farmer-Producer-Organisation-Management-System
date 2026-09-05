import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Compliance from "./Compliance";
import { AuthProvider } from "../context/AuthContext";
import {
  getShareCapitalApi,
  getUsersApi,
  getMembersApi,
  getLoansApi,
  getPaymentsApi,
  createShareCapitalApi,
  updateShareCapitalApi,
  deleteShareCapitalApi,
} from "../services/api";

jest.mock("../services/api", () => ({
  getShareCapitalApi: jest.fn(),
  getUsersApi: jest.fn(),
  getMembersApi: jest.fn(),
  getLoansApi: jest.fn(),
  getPaymentsApi: jest.fn(),
  createShareCapitalApi: jest.fn(),
  updateShareCapitalApi: jest.fn(),
  deleteShareCapitalApi: jest.fn(),
}));

describe("Compliance Page Regulatory & API Integration", () => {
  beforeEach(() => {
    getShareCapitalApi.mockReset();
    getUsersApi.mockReset();
    getMembersApi.mockReset();
    getLoansApi.mockReset();
    getPaymentsApi.mockReset();
    createShareCapitalApi.mockReset();
    updateShareCapitalApi.mockReset();
    deleteShareCapitalApi.mockReset();

    getShareCapitalApi.mockResolvedValue({
      data: [
        {
          id: 1,
          transactionNumber: "SHR001",
          memberId: 3,
          memberName: "Rishi M B",
          numberOfShares: 150,
          sharePrice: 100.0,
          totalAmount: 15000.0,
          transactionDate: "2026-08-03",
          paymentMode: "BANK_TRANSFER",
          remarks: "Additional shares purchased and ROC Form PAS-3 filed.",
        },
      ],
    });

    getUsersApi.mockResolvedValue({
      data: [
        {
          id: 2,
          name: "Yazhini M B",
          email: "yazhini@gmail.com",
          phoneNumber: "9876543210",
          role: "ADMIN",
          isActive: true,
          createdDate: "2026-08-10T11:08:20.429244",
        },
      ],
    });

    getMembersApi.mockResolvedValue({
      data: [
        {
          id: 3,
          memberId: "MEM-003",
          name: "Rishi M B",
          phone: "98765401232",
          status: "ACTIVE",
          kycStatus: "VERIFIED",
          joiningDate: "2026-08-01",
        },
      ],
    });

    getLoansApi.mockResolvedValue({
      data: [
        {
          id: 1,
          loanNumber: "LN001",
          memberId: 3,
          memberName: "Rishi M B",
          loanType: "Crop Loan",
          principalAmount: 100000.0,
          status: "APPROVED",
          applicationDate: "2026-08-03",
        },
      ],
    });

    getPaymentsApi.mockResolvedValue({ data: [] });
  });

  test("renders compliance portal header and KPI metrics", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Compliance />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "Compliance & Governance Portal" })).toBeInTheDocument();
    expect(screen.getByText("TOTAL STATUTORY RECORDS")).toBeInTheDocument();
    expect(screen.getByText("PAID-UP SHARE CAPITAL")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("SHR001")).toBeInTheDocument();
      expect(screen.getAllByText("Rishi M B").length).toBeGreaterThan(0);
    });
  });

  test("filters records by search query", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Compliance />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("SHR001")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/Search reference code, title, member or remarks/i);
    fireEvent.change(searchInput, { target: { value: "NonExistentRefCodeKeyword" } });

    expect(screen.queryByText("SHR001")).not.toBeInTheDocument();
    expect(screen.getByText("No Compliance Records Found")).toBeInTheDocument();
  });

  test("opens Log Statutory Filing modal and submits new share capital record", async () => {
    createShareCapitalApi.mockResolvedValueOnce({
      data: { id: 2, transactionNumber: "SHR002", totalAmount: 10000.0 },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Compliance />
        </BrowserRouter>
      </AuthProvider>
    );

    const logBtn = screen.getByRole("button", { name: /Log Statutory Filing/i });
    fireEvent.click(logBtn);

    expect(screen.getByRole("heading", { name: /Log Statutory Share Capital Filing/i })).toBeInTheDocument();

    const txnInput = screen.getByPlaceholderText(/e.g. SHR002/i);
    fireEvent.change(txnInput, { target: { value: "SHR002" } });

    const submitBtn = screen.getByRole("button", { name: /Save Filing/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(createShareCapitalApi).toHaveBeenCalled();
    });
  });
});


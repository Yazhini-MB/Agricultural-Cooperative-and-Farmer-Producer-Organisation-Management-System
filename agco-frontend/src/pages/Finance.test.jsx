import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Finance from "./Finance";
import { AuthProvider } from "../context/AuthContext";
import {
  getLoansApi,
  createLoanApi,
  updateLoanApi,
  deleteLoanApi,
  getMembersApi,
  getPaymentsApi,
} from "../services/api";

jest.mock("../services/api", () => ({
  getLoansApi: jest.fn(),
  createLoanApi: jest.fn(),
  updateLoanApi: jest.fn(),
  deleteLoanApi: jest.fn(),
  getMembersApi: jest.fn(),
  getPaymentsApi: jest.fn(),
}));

describe("Finance & Loans Page Integration & CRUD Operations", () => {
  beforeEach(() => {
    getLoansApi.mockReset();
    createLoanApi.mockReset();
    updateLoanApi.mockReset();
    deleteLoanApi.mockReset();
    getMembersApi.mockReset();
    getPaymentsApi.mockReset();

    getMembersApi.mockResolvedValue({
      data: [
        { id: 1, memberId: "MEM-001", name: "Ramesh Kumar" },
      ],
    });

    getPaymentsApi.mockResolvedValue({ data: [] });

    getLoansApi.mockResolvedValue({
      data: [
        {
          id: 50,
          loanNumber: "LN-1001",
          memberId: 1,
          memberName: "Ramesh Kumar",
          loanType: "Crop Loan",
          principalAmount: 50000,
          interestRate: 7.5,
          tenureMonths: 12,
          disbursedAmount: 50000,
          outstandingAmount: 35000,
          status: "DISBURSED",
          applicationDate: "2024-01-10",
          disbursementDate: "2024-01-15",
          remarks: "Hypothecated against crop",
        },
      ],
    });
  });

  test("renders loan records list from backend API", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Finance />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "Finance & Loans Management" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("LN-1001")).toBeInTheDocument();
      expect(screen.getByText("Ramesh Kumar")).toBeInTheDocument();
      expect(screen.getAllByText("Crop Loan").length).toBeGreaterThan(0);
      expect(screen.getAllByText("DISBURSED").length).toBeGreaterThan(0);
    });
  });

  test("opens New Loan Application modal, selects member, validates fields, and submits payload", async () => {
    createLoanApi.mockResolvedValueOnce({
      data: {
        id: 51,
        loanNumber: "LN-1002",
        memberId: 1,
        memberName: "Ramesh Kumar",
        loanType: "Equipment Loan",
        principalAmount: 100000,
        interestRate: 8.5,
        tenureMonths: 24,
        disbursedAmount: 100000,
        outstandingAmount: 100000,
        status: "APPLIED",
        applicationDate: "2024-02-01",
        disbursementDate: null,
        remarks: "Tractor purchase loan",
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Finance />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("LN-1001")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /New Loan Application/i }));

    expect(screen.getByRole("heading", { name: "New Member Loan Application" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Select Borrower \/ Member \*/i), { target: { value: "1" } });
    fireEvent.change(screen.getByLabelText(/Principal Amount \(₹\) \*/i), { target: { value: "100000" } });

    fireEvent.click(screen.getByRole("button", { name: /Save Loan Record/i }));

    await waitFor(() => {
      expect(createLoanApi).toHaveBeenCalledWith({
        loanNumber: expect.any(String),
        memberId: 1,
        loanType: "Crop Loan",
        principalAmount: 100000,
        interestRate: 7.5,
        tenureMonths: 12,
        disbursedAmount: 100000,
        outstandingAmount: 100000,
        status: "APPLIED",
        applicationDate: expect.any(String),
        disbursementDate: null,
        remarks: "",
      });
    });
  });

  test("opens Delete Loan confirmation modal and deletes record", async () => {
    deleteLoanApi.mockResolvedValueOnce({ data: "Loan deleted successfully" });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Finance />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("LN-1001")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Delete/i }));

    expect(screen.getByRole("heading", { name: "Confirm Delete Loan Record" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Yes, Delete Loan/i }));

    await waitFor(() => {
      expect(deleteLoanApi).toHaveBeenCalledWith(50);
    });
  });
});

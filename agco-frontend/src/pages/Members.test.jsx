import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Members from "./Members";
import { AuthProvider } from "../context/AuthContext";
import {
  getMembersApi,
  createMemberApi,
  updateMemberApi,
  deleteMemberApi,
} from "../services/api";

jest.mock("../services/api", () => ({
  getMembersApi: jest.fn(),
  createMemberApi: jest.fn(),
  updateMemberApi: jest.fn(),
  deleteMemberApi: jest.fn(),
}));

describe("Members Page Integration & CRUD Operations", () => {
  beforeEach(() => {
    getMembersApi.mockReset();
    createMemberApi.mockReset();
    updateMemberApi.mockReset();
    deleteMemberApi.mockReset();

    getMembersApi.mockResolvedValue({
      data: [
        {
          id: 1,
          memberId: "MEM-001",
          name: "Ramesh Kumar",
          phone: "9876543210",
          village: "Rampur",
          landHoldingAcres: 5.5,
          shareCapital: 5000,
          joiningDate: "2024-01-15",
          status: "ACTIVE",
        },
      ],
    });
  });

  test("renders member list from backend API", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Members />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "Member Management" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("MEM-001")).toBeInTheDocument();
      expect(screen.getByText("Ramesh Kumar")).toBeInTheDocument();
      expect(screen.getByText("9876543210")).toBeInTheDocument();
      expect(screen.getAllByText("Rampur")[0]).toBeInTheDocument();
    });
  });

  test("opens Add Member modal, validates required fields, and submits payload", async () => {
    createMemberApi.mockResolvedValueOnce({
      data: {
        id: 2,
        memberId: "MEM-002",
        name: "Suresh Singh",
        phone: "9876543211",
        village: "Kalyanpur",
        landHoldingAcres: 3.0,
        shareCapital: 3000,
        joiningDate: "2024-02-01",
        status: "ACTIVE",
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Members />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Add New Member/i }));

    expect(screen.getByRole("heading", { name: "Add New FPO Member" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Member ID \*/i), { target: { value: "MEM-002" } });
    fireEvent.change(screen.getByLabelText(/Full Name \*/i), { target: { value: "Suresh Singh" } });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), { target: { value: "9876543211" } });
    fireEvent.change(screen.getByLabelText(/Village \*/i), { target: { value: "Kalyanpur" } });
    fireEvent.change(screen.getByLabelText(/Land Holding/i), { target: { value: "3.0" } });
    fireEvent.change(screen.getByLabelText(/Share Capital/i), { target: { value: "3000" } });

    fireEvent.click(screen.getByRole("button", { name: /Save Member/i }));

    await waitFor(() => {
      expect(createMemberApi).toHaveBeenCalledWith({
        memberId: "MEM-002",
        name: "Suresh Singh",
        phone: "9876543211",
        village: "Kalyanpur",
        landHoldingAcres: 3.0,
        shareCapital: 3000,
        joiningDate: expect.any(String),
        status: "ACTIVE",
      });
    });
  });

  test("opens Delete Member confirmation modal and deletes member", async () => {
    deleteMemberApi.mockResolvedValueOnce({ data: "Member deleted successfully" });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Members />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("MEM-001")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Delete/i }));

    expect(screen.getByRole("heading", { name: "Confirm Delete Member" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Yes, Delete Member/i }));

    await waitFor(() => {
      expect(deleteMemberApi).toHaveBeenCalledWith(1);
    });
  });
});

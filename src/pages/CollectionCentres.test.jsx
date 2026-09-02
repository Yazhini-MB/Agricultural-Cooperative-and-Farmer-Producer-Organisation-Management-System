import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import CollectionCentres from "./CollectionCentres";
import { AuthProvider } from "../context/AuthContext";
import {
  getCollectionCentersApi,
  createCollectionCenterApi,
  updateCollectionCenterApi,
  deleteCollectionCenterApi,
} from "../services/api";

jest.mock("../services/api", () => ({
  getCollectionCentersApi: jest.fn(),
  createCollectionCenterApi: jest.fn(),
  updateCollectionCenterApi: jest.fn(),
  deleteCollectionCenterApi: jest.fn(),
}));

describe("CollectionCentres Page Integration & CRUD Operations", () => {
  beforeEach(() => {
    getCollectionCentersApi.mockReset();
    createCollectionCenterApi.mockReset();
    updateCollectionCenterApi.mockReset();
    deleteCollectionCenterApi.mockReset();

    getCollectionCentersApi.mockResolvedValue({
      data: [
        {
          id: 1,
          centerCode: "CC-001",
          name: "North Regional Intake Hub",
          location: "Rampur Sector 4",
          capacity: 500,
          contactPerson: "Rajesh Sharma",
          contactNumber: "9876543210",
          status: "ACTIVE",
          remarks: "Primary collection hub",
          createdAt: "2024-01-15T10:00:00",
          updatedAt: "2024-02-10T12:00:00",
        },
      ],
    });
  });

  test("renders collection centres list from backend API", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <CollectionCentres />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(
      screen.getByRole("heading", { name: "Collection Centres Management" })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("CC-001")).toBeInTheDocument();
      expect(screen.getByText("North Regional Intake Hub")).toBeInTheDocument();
      expect(screen.getByText("Rampur Sector 4")).toBeInTheDocument();
      expect(screen.getByText("Rajesh Sharma")).toBeInTheDocument();
    });
  });

  test("opens Add Collection Centre modal and submits payload", async () => {
    createCollectionCenterApi.mockResolvedValueOnce({
      data: {
        id: 2,
        centerCode: "CC-002",
        name: "South Processing Hub",
        location: "Kalyanpur",
        capacity: 300,
        contactPerson: "Sunil Verma",
        contactNumber: "9876543211",
        status: "ACTIVE",
        remarks: "Secondary hub",
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <CollectionCentres />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Add Collection Centre/i })
    );

    expect(
      screen.getByRole("heading", { name: "Add New Collection Centre" })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Centre Name \*/i), {
      target: { value: "South Processing Hub" },
    });
    fireEvent.change(screen.getByLabelText(/Location \/ Village/i), {
      target: { value: "Kalyanpur" },
    });
    fireEvent.change(screen.getByLabelText(/Capacity \(MT\)/i), {
      target: { value: "300" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /Save Collection Centre/i })
    );

    await waitFor(() => {
      expect(createCollectionCenterApi).toHaveBeenCalledWith({
        centerCode: expect.any(String),
        name: "South Processing Hub",
        location: "Kalyanpur",
        capacity: 300,
        contactPerson: "",
        contactNumber: "",
        status: "ACTIVE",
        remarks: "",
      });
    });
  });

  test("opens Delete Collection Centre confirmation modal and deletes record", async () => {
    deleteCollectionCenterApi.mockResolvedValueOnce({
      data: "Collection center deleted successfully",
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <CollectionCentres />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("CC-001")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Delete/i }));

    expect(
      screen.getByRole("heading", { name: "Confirm Delete Collection Centre" })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Yes, Delete Centre/i })
    );

    await waitFor(() => {
      expect(deleteCollectionCenterApi).toHaveBeenCalledWith(1);
    });
  });
});

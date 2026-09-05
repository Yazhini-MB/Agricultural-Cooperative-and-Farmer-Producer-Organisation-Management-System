import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Register from "./Register";
import { AuthProvider } from "../context/AuthContext";
import { registerApi } from "../services/api";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("../services/api", () => ({
  registerApi: jest.fn(),
}));

describe("FPO Registration Page Integration", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    registerApi.mockClear();
  });

  test("renders all registration fields and submits form successfully", async () => {
    registerApi.mockResolvedValueOnce({
      data: {
        id: 1,
        name: "Green Agriculture FPO",
        email: "fpo@greenagri.com",
        phoneNumber: "9876543210",
        role: "FPO_MANAGER",
        message: "User registered successfully",
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Register />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/Register your FPO/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Enter FPO or Organisation Name/i), {
      target: { value: "Green Agriculture FPO" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter email address/i), {
      target: { value: "fpo@greenagri.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter 10-digit mobile number/i), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter password \(min\. 6 characters\)/i), {
      target: { value: "Password123!" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Confirm password/i), {
      target: { value: "Password123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Register FPO Account/i }));

    await waitFor(() => {
      expect(registerApi).toHaveBeenCalledWith({
        name: "Green Agriculture FPO",
        email: "fpo@greenagri.com",
        phoneNumber: "9876543210",
        password: "Password123!",
        role: "FPO_MANAGER",
      });
    });
  });

  test("shows error when passwords do not match", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Register />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByPlaceholderText(/Enter FPO or Organisation Name/i), {
      target: { value: "Green Agriculture FPO" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter email address/i), {
      target: { value: "fpo@greenagri.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter password \(min\. 6 characters\)/i), {
      target: { value: "Password123!" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Confirm password/i), {
      target: { value: "MismatchPassword!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Register FPO Account/i }));

    await waitFor(() => {
      expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();
      expect(registerApi).not.toHaveBeenCalled();
    });
  });

  test("shows error message when backend registration fails", async () => {
    registerApi.mockRejectedValueOnce({
      response: {
        status: 400,
        data: { message: "Email is already registered" },
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Register />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByPlaceholderText(/Enter FPO or Organisation Name/i), {
      target: { value: "Green Agriculture FPO" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter email address/i), {
      target: { value: "existing@greenagri.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter password \(min\. 6 characters\)/i), {
      target: { value: "Password123!" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Confirm password/i), {
      target: { value: "Password123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Register FPO Account/i }));

    await waitFor(() => {
      expect(screen.getByText(/Email is already registered/i)).toBeInTheDocument();
    });
  });

  test("allows navigating back to sign in", () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Register />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Sign in/i }));

    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });
});

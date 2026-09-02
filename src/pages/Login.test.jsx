import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Login from "./Login";
import { AuthProvider } from "../context/AuthContext";
import { loginApi, sendOtpApi, verifyOtpApi } from "../services/api";
import { getToken, removeToken } from "../utils/token";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("../services/api", () => ({
  loginApi: jest.fn(),
  sendOtpApi: jest.fn(),
  verifyOtpApi: jest.fn(),
}));

describe("Login Page Authentication Integration", () => {
  beforeEach(() => {
    removeToken();
    mockNavigate.mockClear();
    loginApi.mockClear();
    sendOtpApi.mockClear();
    verifyOtpApi.mockClear();
  });

  test("successful login stores JWT and redirects to /dashboard", async () => {
    const validToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbkBleGFtcGxlLmNvbSIsImV4cCI6NDEwMjQ0NDgwMH0.signature";
    loginApi.mockResolvedValueOnce({
      data: {
        token: validToken,
        tokenType: "Bearer",
        userId: 1,
        name: "Admin User",
        email: "admin@agco.com",
        role: "ADMIN",
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your email or user ID"), {
      target: { value: "admin@agco.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "Password123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Login to Dashboard/i }));

    await waitFor(() => {
      expect(loginApi).toHaveBeenCalledWith("admin@agco.com", "Password123!");
      expect(getToken()).toBe(validToken);
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });

  test("failed login stays on /login and shows clean error message", async () => {
    loginApi.mockRejectedValueOnce({
      response: {
        status: 401,
        data: { message: "Bad credentials" },
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your email or user ID"), {
      target: { value: "admin@agco.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter your password"), {
      target: { value: "WrongPassword!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Login to Dashboard/i }));

    await waitFor(() => {
      expect(loginApi).toHaveBeenCalledWith("admin@agco.com", "WrongPassword!");
      expect(screen.getByText(/Bad credentials/i)).toBeInTheDocument();
      expect(getToken()).toBeNull();
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  test("switches to OTP mode and shows friendly unavailable error when sendOtpApi returns 404 static resource error", async () => {
    sendOtpApi.mockRejectedValueOnce({
      response: {
        status: 404,
        data: { message: "No static resource api/v1/auth/send-otp." },
      },
    });

    render(
      <AuthProvider>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Login with Mobile OTP/i }));

    expect(screen.getByText(/Mobile OTP Login/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter 10-digit mobile number/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Enter 10-digit mobile number/i), {
      target: { value: "9876543210" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Send OTP/i }));

    await waitFor(() => {
      expect(sendOtpApi).toHaveBeenCalledWith("9876543210");
      expect(screen.getByText(/Mobile OTP login is currently unavailable. Please use Email \/ User ID login./i)).toBeInTheDocument();
    });
  });

  test("allows navigating back to Email Login from OTP view", () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Login with Mobile OTP/i }));
    expect(screen.getByText(/Mobile OTP Login/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Back to Email Login/i }));
    expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email or user ID")).toBeInTheDocument();
  });
});

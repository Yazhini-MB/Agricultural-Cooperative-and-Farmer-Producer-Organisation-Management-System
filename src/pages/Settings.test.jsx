import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Settings from "./Settings";
import { AuthProvider } from "../context/AuthContext";
import { getUsersApi, updateUserApi } from "../services/api";

jest.mock("../services/api", () => ({
  getUsersApi: jest.fn(),
  updateUserApi: jest.fn(),
}));

describe("Settings Page Integration", () => {
  beforeEach(() => {
    getUsersApi.mockReset();
    updateUserApi.mockReset();

    getUsersApi.mockResolvedValue({
      data: [{ id: 1, name: "FPO Manager Admin", email: "admin@agrocoop.fpo.in" }],
    });

    updateUserApi.mockResolvedValue({
      data: { id: 1, name: "FPO Manager Updated", email: "admin@agrocoop.fpo.in" },
    });
  });

  test("renders settings header and all navigation tabs", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Settings />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "Settings & Configurations" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Profile \/ Account/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /FPO Information/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Change Password/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Notification Preferences/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /System Preferences/i })).toBeInTheDocument();
  });

  test("switches between settings tabs", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Settings />
        </BrowserRouter>
      </AuthProvider>
    );

    // Default tab: Profile
    expect(screen.getByRole("heading", { name: "Profile & Account Details" })).toBeInTheDocument();

    // Click FPO Information Tab
    fireEvent.click(screen.getByRole("button", { name: /FPO Information/i }));
    expect(screen.getByRole("heading", { name: "FPO Organization Information" })).toBeInTheDocument();

    // Click Security Tab
    fireEvent.click(screen.getByRole("button", { name: /Change Password/i }));
    expect(screen.getByRole("heading", { name: "Security & Password" })).toBeInTheDocument();

    // Click Notification Preferences Tab
    fireEvent.click(screen.getByRole("button", { name: /Notification Preferences/i }));
    expect(screen.getByRole("heading", { name: "Notification Preferences" })).toBeInTheDocument();

    // Click System Preferences Tab
    fireEvent.click(screen.getByRole("button", { name: /System Preferences/i }));
    expect(screen.getByRole("heading", { name: "System & Localization Preferences" })).toBeInTheDocument();
  });

  test("validates password match on Change Password tab", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Settings />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue("FPO Manager Admin")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Change Password/i }));

    const currentPwdInput = screen.getByPlaceholderText(/Enter current password/i);
    const newPwdInput = screen.getByPlaceholderText(/Enter new strong password/i);
    const confirmPwdInput = screen.getByPlaceholderText(/Re-enter new password/i);

    fireEvent.change(currentPwdInput, { target: { value: "oldpass123" } });
    fireEvent.change(newPwdInput, { target: { value: "newpass123" } });
    fireEvent.change(confirmPwdInput, { target: { value: "different123" } });

    fireEvent.click(screen.getByRole("button", { name: /Update Password/i }));

    await waitFor(() => {
      expect(screen.getByText(/New Password and Confirm Password do not match/i)).toBeInTheDocument();
    });
  });

  test("saves Profile Settings successfully", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Settings />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue("FPO Manager Admin")).toBeInTheDocument();
    });

    const saveBtn = screen.getByRole("button", { name: /Save Profile Settings/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText(/Profile settings updated successfully!/i)).toBeInTheDocument();
    });
  });

  test("validates required fields on Profile tab", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Settings />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue("FPO Manager Admin")).toBeInTheDocument();
    });

    const nameInput = screen.getByDisplayValue("FPO Manager Admin");
    fireEvent.change(nameInput, { target: { value: "" } });

    const saveBtn = screen.getByRole("button", { name: /Save Profile Settings/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText(/Full Name is required/i)).toBeInTheDocument();
    });
  });

  test("saves FPO Information successfully", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Settings />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /FPO Information/i }));
    expect(screen.getByRole("heading", { name: "FPO Organization Information" })).toBeInTheDocument();

    const saveBtn = screen.getByRole("button", { name: /Update FPO Info/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText(/FPO Information saved successfully!/i)).toBeInTheDocument();
    });
  });

  test("validates minimum password length on Change Password tab", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Settings />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Change Password/i }));

    const currentPwdInput = screen.getByPlaceholderText(/Enter current password/i);
    const newPwdInput = screen.getByPlaceholderText(/Enter new strong password/i);
    const confirmPwdInput = screen.getByPlaceholderText(/Re-enter new password/i);

    fireEvent.change(currentPwdInput, { target: { value: "oldpass123" } });
    fireEvent.change(newPwdInput, { target: { value: "short" } });
    fireEvent.change(confirmPwdInput, { target: { value: "short" } });

    fireEvent.click(screen.getByRole("button", { name: /Update Password/i }));

    await waitFor(() => {
      expect(screen.getByText(/New Password must be at least 8 characters long/i)).toBeInTheDocument();
    });
  });

  test("saves Notification Preferences successfully", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Settings />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Notification Preferences/i }));
    expect(screen.getByRole("heading", { name: "Notification Preferences" })).toBeInTheDocument();

    const saveBtn = screen.getByRole("button", { name: /Save Notification Preferences/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText(/Notification preferences saved successfully!/i)).toBeInTheDocument();
    });
  });

  test("saves System Preferences successfully", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Settings />
        </BrowserRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /System Preferences/i }));
    expect(screen.getByRole("heading", { name: "System & Localization Preferences" })).toBeInTheDocument();

    const saveBtn = screen.getByRole("button", { name: /Save System Preferences/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText(/System preferences saved successfully!/i)).toBeInTheDocument();
    });
  });

  test("triggers refresh settings button", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <Settings />
        </BrowserRouter>
      </AuthProvider>
    );

    const refreshBtn = await screen.findByRole("button", { name: /Refresh Settings/i });
    fireEvent.click(refreshBtn);

    await waitFor(() => {
      expect(getUsersApi).toHaveBeenCalledTimes(2);
    });
  });
});

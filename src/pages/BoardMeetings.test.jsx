import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import BoardMeetings from "./BoardMeetings";
import { AuthProvider } from "../context/AuthContext";
import {
  getBoardMeetingsApi,
  createBoardMeetingApi,
  updateBoardMeetingApi,
  deleteBoardMeetingApi,
  getUsersApi,
  getMembersApi,
} from "../services/api";

jest.mock("../services/api", () => ({
  getBoardMeetingsApi: jest.fn(),
  createBoardMeetingApi: jest.fn(),
  updateBoardMeetingApi: jest.fn(),
  deleteBoardMeetingApi: jest.fn(),
  getUsersApi: jest.fn(),
  getMembersApi: jest.fn(),
}));

describe("BoardMeetings Page Governance & API Integration", () => {
  beforeEach(() => {
    getBoardMeetingsApi.mockReset();
    createBoardMeetingApi.mockReset();
    updateBoardMeetingApi.mockReset();
    deleteBoardMeetingApi.mockReset();
    getUsersApi.mockReset();
    getMembersApi.mockReset();

    getBoardMeetingsApi.mockResolvedValue({
      data: [
        {
          id: 101,
          meetingCode: "BM-2026-101",
          title: "Quarterly Financial & Harvest Review",
          type: "Board Review",
          date: "2026-09-20",
          startTime: "10:00",
          endTime: "13:00",
          venue: "Main Boardroom",
          organizer: "Ramesh Patil (FPO Chairman)",
          attendees: "Ramesh Patil, Sunita Sharma",
          agenda: "Review Q3 procurement volume and approve warehouse budget.",
          status: "SCHEDULED",
          quorum: "5 / 7 Members",
          resolutions: "Pending approval",
          remarks: "All members notified.",
        },
      ],
    });

    getUsersApi.mockResolvedValue({ data: [{ id: 1, name: "Ramesh Patil" }] });
    getMembersApi.mockResolvedValue({ data: [{ id: 1, name: "Sunita Sharma" }] });
  });

  test("renders page title, summary metrics, and meetings directory", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <BoardMeetings />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "Board Meetings & Governance" })).toBeInTheDocument();
    expect(screen.getByText("Total Board Meetings")).toBeInTheDocument();
    expect(screen.getByText("Upcoming Meetings")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Quarterly Financial & Harvest Review")).toBeInTheDocument();
      expect(screen.getByText("BM-2026-101")).toBeInTheDocument();
    });
  });

  test("filters board meetings by search query", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <BoardMeetings />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Quarterly Financial & Harvest Review")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/Search title, venue, agenda/i);
    fireEvent.change(searchInput, { target: { value: "NonExistentMeetingKeyword" } });

    expect(screen.queryByText("Quarterly Financial & Harvest Review")).not.toBeInTheDocument();
    expect(screen.getByText("No Board Meetings Found")).toBeInTheDocument();
  });

  test("opens Schedule New Meeting modal and submits new meeting", async () => {
    createBoardMeetingApi.mockResolvedValueOnce({ data: { success: true } });

    render(
      <AuthProvider>
        <BrowserRouter>
          <BoardMeetings />
        </BrowserRouter>
      </AuthProvider>
    );

    const scheduleBtn = screen.getByRole("button", { name: /\+ Schedule New Meeting/i });
    fireEvent.click(scheduleBtn);

    expect(screen.getByRole("heading", { name: "📅 Schedule New Board Meeting" })).toBeInTheDocument();

    const titleInput = screen.getByPlaceholderText(/e.g. Q4 Financial Audit/i);
    const venueInput = screen.getByPlaceholderText(/e.g. AgroCoop Main Boardroom/i);
    const agendaInput = screen.getByPlaceholderText(/Outline key discussion items/i);

    fireEvent.change(titleInput, { target: { value: "New Kharif Planning Session" } });
    fireEvent.change(venueInput, { target: { value: "Nagpur Convention Center" } });
    fireEvent.change(agendaInput, { target: { value: "Discuss seed distribution and credit line." } });

    const submitBtn = screen.getByRole("button", { name: /Confirm Schedule/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(createBoardMeetingApi).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(screen.getAllByText(/New Kharif Planning Session/i).length).toBeGreaterThan(0);
    });
  });

  test("opens View Details modal when View button is clicked", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <BoardMeetings />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Quarterly Financial & Harvest Review")).toBeInTheDocument();
    });

    const viewBtn = screen.getByRole("button", { name: /View/i });
    fireEvent.click(viewBtn);

    expect(screen.getByText("AGENDA & DISCUSSION TOPICS")).toBeInTheDocument();
    expect(screen.getByText("Review Q3 procurement volume and approve warehouse budget.")).toBeInTheDocument();
  });
});

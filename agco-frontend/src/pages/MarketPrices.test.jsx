import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import MarketPrices from "./MarketPrices";
import { AuthProvider } from "../context/AuthContext";
import { getCommoditiesApi } from "../services/api";

jest.mock("../services/api", () => ({
  getCommoditiesApi: jest.fn(),
}));

describe("MarketPrices Page Integration", () => {
  beforeEach(() => {
    getCommoditiesApi.mockReset();
    getCommoditiesApi.mockResolvedValue({
      data: [
        {
          id: 1,
          commodityCode: "COM-001",
          name: "Wheat Sharbati",
          category: "Cereals",
          unitOfMeasure: "Quintal",
          minimumSupportPrice: 2275,
          marketPrice: 2450,
          description: "High quality premium wheat",
          status: "ACTIVE",
          createdAt: "2024-01-10T10:00:00",
          updatedAt: "2024-02-15T12:00:00",
        },
        {
          id: 2,
          commodityCode: "COM-002",
          name: "Yellow Mustard",
          category: "Oilseeds",
          unitOfMeasure: "Quintal",
          minimumSupportPrice: 5650,
          marketPrice: 5800,
          description: "Bold seed mustard",
          status: "ACTIVE",
          createdAt: "2024-01-12T10:00:00",
          updatedAt: "2024-02-16T12:00:00",
        },
      ],
    });
  });

  test("renders market prices list and summary metrics from API", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <MarketPrices />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: "Market Prices & Commodities" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("COM-001")).toBeInTheDocument();
      expect(screen.getByText("Wheat Sharbati")).toBeInTheDocument();
      expect(screen.getByText("Yellow Mustard")).toBeInTheDocument();
      expect(screen.getAllByText("Cereals").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Oilseeds").length).toBeGreaterThan(0);
    });
  });

  test("filters commodities by search query", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <MarketPrices />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Wheat Sharbati")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/Search commodity name, code, category.../i);
    fireEvent.change(searchInput, { target: { value: "Mustard" } });

    expect(screen.queryByText("Wheat Sharbati")).not.toBeInTheDocument();
    expect(screen.getByText("Yellow Mustard")).toBeInTheDocument();
  });

  test("opens view details modal when View button is clicked", async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <MarketPrices />
        </BrowserRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Wheat Sharbati")).toBeInTheDocument();
    });

    const viewButtons = screen.getAllByRole("button", { name: /View/i });
    fireEvent.click(viewButtons[0]);

    expect(screen.getByRole("heading", { name: "Commodity Details" })).toBeInTheDocument();
    expect(screen.getByText("High quality premium wheat")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "✕" }));
    expect(screen.queryByRole("heading", { name: "Commodity Details" })).not.toBeInTheDocument();
  });
});

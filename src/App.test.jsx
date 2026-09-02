import { render, screen } from "@testing-library/react";
import App from "./App";
import { setToken, removeToken } from "./utils/token";

jest.mock("./services/api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  },
  loginApi: jest.fn(),
}));

describe("Frontend Foundation & Route Protection", () => {
  beforeEach(() => {
    removeToken();
    window.history.pushState({}, "", "/");
  });

  test("redirects / to /login when unauthenticated", () => {
    render(<App />);
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
  });

  test("redirects /dashboard to /login when unauthenticated", () => {
    window.history.pushState({}, "", "/dashboard");
    render(<App />);
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
  });

  test("renders /dashboard when authenticated", () => {
    setToken("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbkBleGFtcGxlLmNvbSIsImV4cCI6NDEwMjQ0NDgwMH0.signature");
    window.history.pushState({}, "", "/dashboard");
    render(<App />);
    expect(screen.getAllByText("Dashboard").length).toBeGreaterThan(0);
  });
});

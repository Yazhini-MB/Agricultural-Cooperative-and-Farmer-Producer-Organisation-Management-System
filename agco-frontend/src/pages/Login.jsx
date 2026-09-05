import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginApi, sendOtpApi, verifyOtpApi } from "../services/api";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();

  const [loginMode, setLoginMode] = useState("email"); // "email" | "otp"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState(location.state?.successMessage || "");

  // OTP mode states
  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpLoading, setOtpLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [countdown]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await loginApi(email.trim(), password.trim());
      const { token } = response.data;
      if (token) {
        login(token);
        navigate("/dashboard");
      } else {
        setError("Invalid response from server. Token missing.");
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (typeof err.response?.data === "string" ? err.response.data : null) ||
        "Invalid email or password. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setInfoMessage("");

    const cleanedNumber = mobileNumber.trim();
    if (!cleanedNumber || !/^\d{10}$/.test(cleanedNumber)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setOtpLoading(true);

    try {
      await sendOtpApi(cleanedNumber);
      setOtpSent(true);
      setCountdown(30);
      setInfoMessage(`OTP sent successfully to +91 ${cleanedNumber}`);
    } catch (err) {
      const serverMsg = err.response?.data?.message || (typeof err.response?.data === "string" ? err.response.data : "");
      let message = "Mobile OTP login is currently unavailable. Please use Email / User ID login.";
      if (serverMsg && !serverMsg.toLowerCase().includes("no static resource") && err.response?.status !== 404) {
        message = serverMsg;
      }
      setError(message);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!otp.trim() || otp.trim().length < 4) {
      setError("Please enter a valid OTP code.");
      return;
    }

    setOtpLoading(true);

    try {
      const response = await verifyOtpApi(mobileNumber.trim(), otp.trim());
      const { token } = response.data || {};
      if (token) {
        login(token);
        navigate("/dashboard");
      } else {
        setError("Invalid response from server. Token missing.");
      }
    } catch (err) {
      const serverMsg = err.response?.data?.message || (typeof err.response?.data === "string" ? err.response.data : "");
      let message = "Mobile OTP login is currently unavailable. Please use Email / User ID login.";
      if (serverMsg && !serverMsg.toLowerCase().includes("no static resource") && err.response?.status !== 404) {
        message = serverMsg;
      }
      setError(message);
    } finally {
      setOtpLoading(false);
    }
  };

  const switchToOtpMode = () => {
    setLoginMode("otp");
    setError("");
    setInfoMessage("");
    setOtpSent(false);
    setOtp("");
    setMobileNumber("");
    setCountdown(0);
  };

  const switchToEmailMode = () => {
    setLoginMode("email");
    setError("");
    setInfoMessage("");
    setOtpSent(false);
    setOtp("");
    setMobileNumber("");
    setCountdown(0);
  };

  const handleResendOtp = () => {
    if (countdown > 0) return;
    handleSendOtp();
  };

  return (
    <div className="login-page">
      {/* ================= TOP HEADER ================= */}
      <header className="top-header">
        <div className="brand">
          <div className="brand-icon">◈</div>
          <div className="brand-text">
            <div className="brand-name">AgroCoopMS</div>
            <div className="brand-subtitle">Agricultural Cooperative Management</div>
          </div>
        </div>

        <button className="language-button" type="button">
          <span className="lang-icon">🌐</span> English
          <span className="caret">⌄</span>
        </button>
      </header>

      {/* ================= MAIN CONTAINER ================= */}
      <main className="login-main">
        {/* ================= LEFT SECTION (GREEN) ================= */}
        <section className="login-left">
          <div className="farm-illustration">
            <div className="cloud cloud-one"></div>
            <div className="cloud cloud-two"></div>
            <div className="sun"></div>

            <div className="tree tree-one">
              <div className="tree-top"></div>
              <div className="tree-trunk"></div>
            </div>
            <div className="tree tree-two">
              <div className="tree-top"></div>
              <div className="tree-trunk"></div>
            </div>

            <div className="tractor">
              <div className="tractor-body"></div>
              <div className="tractor-cabin"></div>
              <div className="wheel wheel-one"></div>
              <div className="wheel wheel-two"></div>
            </div>

            <div className="house">
              <div className="roof"></div>
              <div className="house-body"></div>
              <div className="door"></div>
            </div>

            <div className="ground"></div>
          </div>

          <div className="left-content">
            <h1>
              Agricultural Cooperative
              <br />
              Management System
            </h1>

            <p className="left-description">
              Empowering Farmer Producer Organisations through
              <br />
              Digital Management
            </p>

            <div className="feature-list">
              <div className="feature">
                <div className="feature-icon">👤</div>
                <div>
                  <h3>Member Management</h3>
                  <p>Onboard, track, and manage all FPO members and their profiles centrally.</p>
                </div>
              </div>

              <div className="feature">
                <div className="feature-icon">📦</div>
                <div>
                  <h3>Procurement &amp; Warehouse</h3>
                  <p>Streamline crop procurement, stock movements, and warehouse operations.</p>
                </div>
              </div>

              <div className="feature">
                <div className="feature-icon">📊</div>
                <div>
                  <h3>Reports &amp; Analytics</h3>
                  <p>Data-driven insights with real-time dashboards and exportable reports.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="trusted">
            <span className="dot">•</span>
            Trusted by 1,200+ Farmer Producer Organisations across India
          </div>
        </section>

        {/* ================= RIGHT SECTION (LOGIN CARD) ================= */}
        <section className="login-right">
          <div className="login-card">
            <div className="login-card-header">
              <div className="welcome-icon">{loginMode === "otp" ? "📱" : "✓"}</div>
              <div>
                <h2>{loginMode === "otp" ? "Mobile OTP Login" : "Welcome Back"}</h2>
                <p>{loginMode === "otp" ? "Sign in using your mobile number and OTP" : "Sign in to your FPO account"}</p>
              </div>
            </div>

            <div className="divider"></div>

            {error && (
              <div className="error-banner">
                <span>⚠️ {error}</span>
              </div>
            )}

            {infoMessage && (
              <div className="info-banner">
                <span>ℹ️ {infoMessage}</span>
              </div>
            )}

            {loginMode === "email" ? (
              <>
                <form onSubmit={handleLogin}>
                  <div className="form-group">
                    <label htmlFor="email">Email / User ID</label>
                    <div className="input-wrapper">
                      <span className="input-icon">👤</span>
                      <input
                        id="email"
                        type="text"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email or user ID"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <div className="input-wrapper">
                      <span className="input-icon">🔒</span>
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? "👁" : "👁‍🗨"}
                      </button>
                    </div>
                  </div>

                  <div className="login-options">
                    <label className="remember">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <span>Remember me</span>
                    </label>

                    <button
                      type="button"
                      className="forgot-button"
                      onClick={() => setError("Forgot Password feature coming soon.")}
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <button type="submit" className="login-button" disabled={loading}>
                    {loading ? "Signing in..." : <>↪ &nbsp; Login to Dashboard</>}
                  </button>
                </form>

                <div className="or-divider">
                  <span className="line"></span>
                  <span className="or-text">or</span>
                  <span className="line"></span>
                </div>

                <button
                  className="otp-button"
                  type="button"
                  onClick={switchToOtpMode}
                >
                  📱 &nbsp; Login with Mobile OTP
                </button>

                <div className="register-text">
                  New to the platform?{" "}
                  <button
                    type="button"
                    className="register-link"
                    onClick={() => navigate("/register")}
                  >
                    Register your FPO
                  </button>
                </div>
              </>
            ) : (
              <>
                {!otpSent ? (
                  <form onSubmit={handleSendOtp}>
                    <div className="form-group">
                      <label htmlFor="mobileNumber">Mobile Number</label>
                      <div className="input-wrapper">
                        <span className="input-icon">📱</span>
                        <input
                          id="mobileNumber"
                          type="tel"
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                          placeholder="Enter 10-digit mobile number"
                          maxLength={10}
                          required
                        />
                      </div>
                    </div>

                    <button type="submit" className="login-button" disabled={otpLoading}>
                      {otpLoading ? "Sending OTP..." : "Send OTP"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp}>
                    <div className="form-group">
                      <label htmlFor="mobileNumberReadonly">Mobile Number</label>
                      <div className="input-wrapper">
                        <span className="input-icon">📱</span>
                        <input
                          id="mobileNumberReadonly"
                          type="tel"
                          value={mobileNumber}
                          disabled
                          className="disabled-input"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="otp">Verification Code (OTP)</label>
                      <div className="input-wrapper">
                        <span className="input-icon">🔑</span>
                        <input
                          id="otp"
                          type="text"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="Enter OTP code"
                          maxLength={6}
                          required
                        />
                      </div>
                    </div>

                    <div className="resend-row">
                      {countdown > 0 ? (
                        <span className="countdown-text">Resend OTP in <strong>{countdown}s</strong></span>
                      ) : (
                        <button
                          type="button"
                          className="resend-button"
                          onClick={handleResendOtp}
                          disabled={otpLoading}
                        >
                          Resend OTP
                        </button>
                      )}
                    </div>

                    <button type="submit" className="login-button" disabled={otpLoading}>
                      {otpLoading ? "Verifying..." : "Verify OTP"}
                    </button>
                  </form>
                )}

                <div className="or-divider">
                  <span className="line"></span>
                  <span className="or-text">or</span>
                  <span className="line"></span>
                </div>

                <button
                  type="button"
                  className="back-to-email-button"
                  onClick={switchToEmailMode}
                >
                  ⬅ Back to Email Login
                </button>

                <div className="register-text">
                  New to the platform?{" "}
                  <button
                    type="button"
                    className="register-link"
                    onClick={() => navigate("/register")}
                  >
                    Register your FPO
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="login-footer">
        <div className="footer-links">
          <span>Privacy Policy</span>
          <span>Terms &amp; Conditions</span>
          <span>Help</span>
        </div>

        <div className="footer-version">
          • Version 1.0 &nbsp;|&nbsp; © 2024 AgroCoopMS
        </div>
      </footer>
    </div>
  );
};

export default Login;
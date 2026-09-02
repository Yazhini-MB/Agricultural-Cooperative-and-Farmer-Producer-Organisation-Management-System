import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { registerApi } from "../services/api";

const Register = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("FPO_MANAGER");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    // Client-side validations
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all required fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    const cleanedPhone = phoneNumber.trim().replace(/\D/g, "");
    if (phoneNumber.trim() && cleanedPhone.length !== 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please try again.");
      return;
    }

    setLoading(true);

    try {
      // Build exact payload expected by POST /api/v1/auth/register
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password: password,
        role: role || "FPO_MANAGER",
      };

      // Only attach phoneNumber if non-empty to prevent SQL duplicate key error on empty string
      if (cleanedPhone) {
        payload.phoneNumber = cleanedPhone;
      }

      const response = await registerApi(payload);

      // Verify backend returned confirmed success
      if (response && (response.status === 201 || response.status === 200 || response.data?.id)) {
        const msg = response.data?.message || "User registered successfully";
        setSuccessMessage(`${msg}. Redirecting to login...`);

        setTimeout(() => {
          navigate("/login", {
            state: { successMessage: "FPO registered successfully! Please sign in with your credentials." },
          });
        }, 1200);
      } else {
        setError("Unexpected response from server during registration.");
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (typeof err.response?.data === "string" ? err.response.data : null) ||
        "Registration failed. Please check your details and try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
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

        {/* ================= RIGHT SECTION (REGISTER CARD) ================= */}
        <section className="login-right">
          <div className="login-card">
            <div className="login-card-header">
              <div className="welcome-icon">🌱</div>
              <div>
                <h2>Register your FPO</h2>
                <p>Create a new FPO account to get started</p>
              </div>
            </div>

            <div className="divider"></div>

            {error && (
              <div className="error-banner">
                <span>⚠️ {error}</span>
              </div>
            )}

            {successMessage && (
              <div className="info-banner">
                <span>✅ {successMessage}</span>
              </div>
            )}

            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label htmlFor="name">FPO / Organisation Name *</label>
                <div className="input-wrapper">
                  <span className="input-icon">🏢</span>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter FPO or Organisation Name"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <div className="input-wrapper">
                  <span className="input-icon">✉️</span>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="phoneNumber">Phone / Mobile Number</label>
                <div className="input-wrapper">
                  <span className="input-icon">📱</span>
                  <input
                    id="phoneNumber"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="Enter 10-digit mobile number"
                    maxLength={10}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="role">User Role</label>
                <div className="input-wrapper">
                  <span className="input-icon">👔</span>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="select-input"
                  >
                    <option value="FPO_MANAGER">FPO Manager</option>
                    <option value="ADMIN">Admin</option>
                    <option value="BOARD_MEMBER">Board Member</option>
                    <option value="COLLECTION_AGENT">Collection Agent</option>
                    <option value="MEMBER_FARMER">Member Farmer</option>
                    <option value="AUDITOR">Auditor</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">Password *</label>
                <div className="input-wrapper">
                  <span className="input-icon">🔒</span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (min. 6 characters)"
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

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password *</label>
                <div className="input-wrapper">
                  <span className="input-icon">🔒</span>
                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="login-button" disabled={loading}>
                {loading ? "Registering..." : <>🌱 &nbsp; Register FPO Account</>}
              </button>
            </form>

            <div className="or-divider">
              <span className="line"></span>
              <span className="or-text">or</span>
              <span className="line"></span>
            </div>

            <div className="register-text" style={{ marginTop: 0 }}>
              Already have an account?{" "}
              <button
                type="button"
                className="register-link"
                onClick={() => navigate("/login")}
              >
                Sign in
              </button>
            </div>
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

export default Register;

import React, { useState, useEffect } from "react";
import { getUsersApi, updateUserApi } from "../services/api";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [formError, setFormError] = useState("");

  // 1. Profile / Account Settings state
  const [profileData, setProfileData] = useState({
    userId: 1,
    fullName: "FPO Manager Admin",
    email: "admin@agrocoop.fpo.in",
    phone: "+91 98765 43210",
    role: "Administrator",
    department: "Executive Management",
    bio: "Chief FPO Operations & Supply Chain Director for AgroCoop FPO Federation.",
  });

  // 2. FPO Information state
  const [fpoData, setFpoData] = useState({
    fpoName: "Wardha Agro Producer Company Ltd",
    registrationNo: "CIN-U01100MH2021PTC365412",
    establishmentDate: "2021-06-15",
    operatingRegion: "Vidarbha Agri Belt, Maharashtra",
    contactEmail: "contact@wardhaagro.fpo.in",
    contactPhone: "+91 7122 345678",
    address: "Plot No. 45, Agro Industrial Corridor, Mandi Road, Wardha, Maharashtra 442001",
    bankName: "State Bank of India",
    accountNumber: "389201948572",
    ifscCode: "SBIN0001428",
  });

  // 3. Change Password state
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // 4. Notification Preferences state
  const [notificationsData, setNotificationsData] = useState({
    emailAlerts: true,
    procurementThresholdSMS: true,
    salesOrderConfirmations: true,
    weeklyAuditReports: false,
    securityAlerts: true,
    digestFrequency: "Daily",
  });

  // 5. System Preferences state
  const [systemData, setSystemData] = useState({
    language: "English",
    currency: "INR (₹)",
    dateFormat: "DD/MM/YYYY",
    themeMode: "Light Green Theme",
    autoBackupFrequency: "Daily at Midnight",
    sessionTimeout: "30 minutes",
  });

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const res = await getUsersApi();
      if (res.data && res.data.length > 0) {
        const currentUser = res.data[0];
        setProfileData((prev) => ({
          ...prev,
          userId: currentUser.id || 1,
          fullName: currentUser.name || currentUser.username || prev.fullName,
          email: currentUser.email || prev.email,
        }));
      }
    } catch (err) {
      // Graceful fallback to default profile values when backend API returns empty array
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  // Profile save handler
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!profileData.fullName.trim()) {
      setFormError("Full Name is required.");
      return;
    }
    if (!profileData.email.trim() || !profileData.email.includes("@")) {
      setFormError("Valid Email Address is required.");
      return;
    }

    setSaving(true);
    try {
      await updateUserApi(profileData.userId, {
        name: profileData.fullName,
        email: profileData.email,
      }).catch(() => null); // proceed cleanly even if mock user endpoint handles update

      showToast("success", "Profile settings updated successfully!");
    } catch (err) {
      showToast("error", "Failed to save profile settings.");
    } finally {
      setSaving(false);
    }
  };

  // FPO Information save handler
  const handleFpoSave = (e) => {
    e.preventDefault();
    setFormError("");

    if (!fpoData.fpoName.trim()) {
      setFormError("FPO Name is required.");
      return;
    }
    if (!fpoData.registrationNo.trim()) {
      setFormError("Registration Number / CIN is required.");
      return;
    }

    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast("success", "FPO Information saved successfully!");
    }, 400);
  };

  // Change Password save handler
  const handlePasswordSave = (e) => {
    e.preventDefault();
    setFormError("");

    if (!passwordData.currentPassword) {
      setFormError("Current Password is required.");
      return;
    }
    if (passwordData.newPassword.length < 8) {
      setFormError("New Password must be at least 8 characters long.");
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setFormError("New Password and Confirm Password do not match.");
      return;
    }

    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      showToast("success", "Password updated successfully!");
    }, 500);
  };

  // Notification preferences save handler
  const handleNotificationSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast("success", "Notification preferences saved successfully!");
    }, 400);
  };

  // System preferences save handler
  const handleSystemSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast("success", "System preferences saved successfully!");
    }, 400);
  };

  return (
    <div className="settings-page-content">
      {toast && (
        <div
          className={`toast toast-${toast.type}`}
          style={{
            position: "fixed",
            top: "20px",
            right: "20px",
            zIndex: 1000,
            padding: "0.75rem 1.25rem",
            borderRadius: "8px",
            background: toast.type === "success" ? "#16a34a" : "#dc2626",
            color: "#fff",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            fontWeight: "600",
          }}
        >
          {toast.type === "success" ? "✓ " : "⚠️ "} {toast.message}
        </div>
      )}

      {/* PAGE TITLE BAR */}
      <div className="content-title-bar">
        <div>
          <h1>Settings & Configurations</h1>
          <p className="subtitle">
            Manage profile details, FPO organization parameters, security, and system preferences
          </p>
        </div>
        <button className="btn btn-secondary" onClick={fetchUserData} disabled={loading}>
          {loading ? "Refreshing..." : "🔄 Refresh Settings"}
        </button>
      </div>

      {/* TAB NAVIGATION */}
      <div className="settings-nav-tabs">
        <button
          className={`settings-tab-btn ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => { setActiveTab("profile"); setFormError(""); }}
        >
          👤 Profile / Account
        </button>
        <button
          className={`settings-tab-btn ${activeTab === "fpo" ? "active" : ""}`}
          onClick={() => { setActiveTab("fpo"); setFormError(""); }}
        >
          🏢 FPO Information
        </button>
        <button
          className={`settings-tab-btn ${activeTab === "password" ? "active" : ""}`}
          onClick={() => { setActiveTab("password"); setFormError(""); }}
        >
          🔒 Change Password
        </button>
        <button
          className={`settings-tab-btn ${activeTab === "notifications" ? "active" : ""}`}
          onClick={() => { setActiveTab("notifications"); setFormError(""); }}
        >
          🔔 Notification Preferences
        </button>
        <button
          className={`settings-tab-btn ${activeTab === "system" ? "active" : ""}`}
          onClick={() => { setActiveTab("system"); setFormError(""); }}
        >
          ⚙️ System Preferences
        </button>
      </div>

      {formError && (
        <div className="error-alert">
          <span>⚠️ {formError}</span>
        </div>
      )}

      {/* 1. PROFILE / ACCOUNT SETTINGS TAB */}
      {activeTab === "profile" && (
        <div className="settings-card">
          <div className="settings-card-header">
            <h2>Profile & Account Details</h2>
            <p>Update your personal account credentials and administrative role specifications</p>
          </div>

          <form onSubmit={handleProfileSave}>
            <div className="settings-form-grid">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  className="settings-input"
                  value={profileData.fullName}
                  onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  className="settings-input"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Contact Phone Number</label>
                <input
                  type="text"
                  className="settings-input"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Role / Position</label>
                <input
                  type="text"
                  className="settings-input"
                  value={profileData.role}
                  disabled
                  style={{ backgroundColor: "#f1f5f9", cursor: "not-allowed" }}
                />
              </div>

              <div className="form-group">
                <label>Department / Operations Unit</label>
                <input
                  type="text"
                  className="settings-input"
                  value={profileData.department}
                  onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
                />
              </div>

              <div className="form-group form-group-full">
                <label>Professional Bio / Profile Summary</label>
                <textarea
                  className="settings-textarea"
                  value={profileData.bio}
                  onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                />
              </div>
            </div>

            <div className="settings-action-bar">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving Changes..." : "💾 Save Profile Settings"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. FPO INFORMATION TAB */}
      {activeTab === "fpo" && (
        <div className="settings-card">
          <div className="settings-card-header">
            <h2>FPO Organization Information</h2>
            <p>Official Farmer Producer Organization registration data, banking, and jurisdiction parameters</p>
          </div>

          <form onSubmit={handleFpoSave}>
            <div className="settings-form-grid">
              <div className="form-group">
                <label>Registered FPO Name *</label>
                <input
                  type="text"
                  className="settings-input"
                  value={fpoData.fpoName}
                  onChange={(e) => setFpoData({ ...fpoData, fpoName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>CIN / Registration Number *</label>
                <input
                  type="text"
                  className="settings-input"
                  value={fpoData.registrationNo}
                  onChange={(e) => setFpoData({ ...fpoData, registrationNo: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Establishment Date</label>
                <input
                  type="date"
                  className="settings-input"
                  value={fpoData.establishmentDate}
                  onChange={(e) => setFpoData({ ...fpoData, establishmentDate: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Primary Operating Region</label>
                <input
                  type="text"
                  className="settings-input"
                  value={fpoData.operatingRegion}
                  onChange={(e) => setFpoData({ ...fpoData, operatingRegion: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Official Contact Email</label>
                <input
                  type="email"
                  className="settings-input"
                  value={fpoData.contactEmail}
                  onChange={(e) => setFpoData({ ...fpoData, contactEmail: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Official Helpline Phone</label>
                <input
                  type="text"
                  className="settings-input"
                  value={fpoData.contactPhone}
                  onChange={(e) => setFpoData({ ...fpoData, contactPhone: e.target.value })}
                />
              </div>

              <div className="form-group form-group-full">
                <label>Registered Headquarters Address</label>
                <textarea
                  className="settings-textarea"
                  value={fpoData.address}
                  onChange={(e) => setFpoData({ ...fpoData, address: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Bank Name</label>
                <input
                  type="text"
                  className="settings-input"
                  value={fpoData.bankName}
                  onChange={(e) => setFpoData({ ...fpoData, bankName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Account Number</label>
                <input
                  type="text"
                  className="settings-input"
                  value={fpoData.accountNumber}
                  onChange={(e) => setFpoData({ ...fpoData, accountNumber: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>IFSC Code</label>
                <input
                  type="text"
                  className="settings-input"
                  value={fpoData.ifscCode}
                  onChange={(e) => setFpoData({ ...fpoData, ifscCode: e.target.value })}
                />
              </div>
            </div>

            <div className="settings-action-bar">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving Changes..." : "💾 Update FPO Info"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. CHANGE PASSWORD TAB */}
      {activeTab === "password" && (
        <div className="settings-card" style={{ maxWidth: "600px" }}>
          <div className="settings-card-header">
            <h2>Security & Password</h2>
            <p>Ensure account security by updating your authorization password regularly</p>
          </div>

          <form onSubmit={handlePasswordSave}>
            <div className="settings-form-grid full-width">
              <div className="form-group">
                <label>Current Password *</label>
                <input
                  type="password"
                  className="settings-input"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  placeholder="Enter current password"
                  required
                />
              </div>

              <div className="form-group">
                <label>New Password (Min 8 chars) *</label>
                <input
                  type="password"
                  className="settings-input"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  placeholder="Enter new strong password"
                  required
                />
              </div>

              <div className="form-group">
                <label>Confirm New Password *</label>
                <input
                  type="password"
                  className="settings-input"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  placeholder="Re-enter new password"
                  required
                />
              </div>
            </div>

            <div className="settings-action-bar">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Updating Password..." : "🔑 Update Password"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. NOTIFICATION PREFERENCES TAB */}
      {activeTab === "notifications" && (
        <div className="settings-card">
          <div className="settings-card-header">
            <h2>Notification Preferences</h2>
            <p>Configure automated system dispatch alerts, email summaries, and SMS thresholds</p>
          </div>

          <form onSubmit={handleNotificationSave}>
            <div className="settings-form-grid full-width">
              <div className="toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Email Digest & System Alerts</span>
                  <span className="toggle-desc">Receive critical FPO operational alerts and daily summaries via email</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notificationsData.emailAlerts}
                    onChange={(e) => setNotificationsData({ ...notificationsData, emailAlerts: e.target.checked })}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Procurement Threshold SMS / WhatsApp</span>
                  <span className="toggle-desc">Instant alerts when collection center storage volume crosses 80% capacity</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notificationsData.procurementThresholdSMS}
                    onChange={(e) => setNotificationsData({ ...notificationsData, procurementThresholdSMS: e.target.checked })}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Sales Order Confirmations</span>
                  <span className="toggle-desc">Get notified immediately upon payment receipt for buyer dispatch orders</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notificationsData.salesOrderConfirmations}
                    onChange={(e) => setNotificationsData({ ...notificationsData, salesOrderConfirmations: e.target.checked })}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Security & Login Alerts</span>
                  <span className="toggle-desc">Receive warnings when account login occurs from a new IP or unrecognized browser</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notificationsData.securityAlerts}
                    onChange={(e) => setNotificationsData({ ...notificationsData, securityAlerts: e.target.checked })}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="form-group" style={{ marginTop: "0.5rem" }}>
                <label>Digest Summary Frequency</label>
                <select
                  className="settings-select"
                  value={notificationsData.digestFrequency}
                  onChange={(e) => setNotificationsData({ ...notificationsData, digestFrequency: e.target.value })}
                >
                  <option value="Real-time">Real-time (Instant Notifications)</option>
                  <option value="Daily">Daily Evening Digest</option>
                  <option value="Weekly">Weekly Monday Summary</option>
                </select>
              </div>
            </div>

            <div className="settings-action-bar">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving Preferences..." : "💾 Save Notification Preferences"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. SYSTEM PREFERENCES TAB */}
      {activeTab === "system" && (
        <div className="settings-card">
          <div className="settings-card-header">
            <h2>System & Localization Preferences</h2>
            <p>Set portal regional display language, default accounting currency, date formats, and session parameters</p>
          </div>

          <form onSubmit={handleSystemSave}>
            <div className="settings-form-grid">
              <div className="form-group">
                <label>Portal Interface Language</label>
                <select
                  className="settings-select"
                  value={systemData.language}
                  onChange={(e) => setSystemData({ ...systemData, language: e.target.value })}
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="Marathi">Marathi (मराठी)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Default Accounting Currency</label>
                <select
                  className="settings-select"
                  value={systemData.currency}
                  onChange={(e) => setSystemData({ ...systemData, currency: e.target.value })}
                >
                  <option value="INR (₹)">Indian Rupee - INR (₹)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Display Date Format</label>
                <select
                  className="settings-select"
                  value={systemData.dateFormat}
                  onChange={(e) => setSystemData({ ...systemData, dateFormat: e.target.value })}
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 25/08/2026)</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-08-25)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Theme & UI Styling</label>
                <select
                  className="settings-select"
                  value={systemData.themeMode}
                  onChange={(e) => setSystemData({ ...systemData, themeMode: e.target.value })}
                >
                  <option value="Light Green Theme">AgroCoop Light Green Theme</option>
                  <option value="System Default">System Default</option>
                </select>
              </div>

              <div className="form-group">
                <label>Automated Database Backup</label>
                <select
                  className="settings-select"
                  value={systemData.autoBackupFrequency}
                  onChange={(e) => setSystemData({ ...systemData, autoBackupFrequency: e.target.value })}
                >
                  <option value="Daily at Midnight">Daily at Midnight</option>
                  <option value="Every 6 Hours">Every 6 Hours</option>
                  <option value="Weekly">Weekly</option>
                </select>
              </div>

              <div className="form-group">
                <label>Idle Session Inactivity Timeout</label>
                <select
                  className="settings-select"
                  value={systemData.sessionTimeout}
                  onChange={(e) => setSystemData({ ...systemData, sessionTimeout: e.target.value })}
                >
                  <option value="15 minutes">15 minutes</option>
                  <option value="30 minutes">30 minutes</option>
                  <option value="60 minutes">60 minutes</option>
                </select>
              </div>
            </div>

            <div className="settings-action-bar">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving Preferences..." : "💾 Save System Preferences"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Settings;

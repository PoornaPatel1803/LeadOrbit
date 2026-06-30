import { Copy } from "lucide-react";

export function Settings({ user }) {
  const requiredKeys = [
    "JWT_ACCESS_SECRET",
    "JWT_REFRESH_SECRET",
    "DB_HOST / DB_USER / DB_PASSWORD",
    "REDIS_ENABLED=false",
    "REDIS_URL",
    "NOMINATIM_API_URL",
    "OVERPASS_API_URL",
    "OSM_USER_AGENT (use your real email)",
    "UPLOADS_DIR",
    "SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS",
  ];

  return (
    <div className="page-stack settings-grid">
      <section className="card info-card">
        <h2 style={{ margin: "0 0 16px" }}>Your Account</h2>
        <div style={{ display: "grid", gap: "12px" }}>
          <div>
            <strong>{user?.name || "User"}</strong>
            <span style={{ display: "block", marginTop: "4px" }}>
              {user?.email}
            </span>
          </div>
          <div>
            <strong>Role</strong>
            <span
              style={{
                display: "block",
                marginTop: "4px",
                textTransform: "capitalize",
              }}
            >
              {user?.role || "owner"}
            </span>
          </div>
          <div>
            <strong>Subscription Plan</strong>
            <span
              style={{
                display: "block",
                marginTop: "4px",
                textTransform: "capitalize",
              }}
            >
              {user?.subscriptionPlan || "basic"}
            </span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Environment Configuration</h2>
            <p>Required keys for this LeadOrbit installation</p>
          </div>
        </div>
        <div className="key-grid">
          {requiredKeys.map((key) => (
            <div className="key-item" key={key}>
              {key}
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Documentation</h2>
            <p>Learn more about LeadOrbit setup and features</p>
          </div>
        </div>
        <div style={{ padding: "20px", display: "grid", gap: "12px" }}>
          <p style={{ margin: "0", fontSize: "13px" }}>
            LeadOrbit is a lead discovery and CRM system powered by free
            OpenStreetMap data (Nominatim, Photon, and Overpass APIs).
          </p>
          <p style={{ margin: "0", fontSize: "13px" }}>
            For detailed configuration and setup instructions, see the{" "}
            <code style={{ display: "inline" }}>
              docs/IMPLEMENTATION_GUIDE.md
            </code>{" "}
            file in the project root.
          </p>
          <ul
            style={{
              margin: "12px 0 0",
              paddingLeft: "20px",
              fontSize: "13px",
              color: "var(--text-soft)",
            }}
          >
            <li>OpenStreetMap business discovery (free, no API key)</li>
            <li>Lead verification with syntax and MX checks</li>
            <li>Lightweight CRM with 6-stage pipeline</li>
            <li>Email, SMS, WhatsApp, and call campaign support</li>
            <li>Team collaboration with role-based access</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

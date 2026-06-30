import { useState } from "react";
import { Compass } from "lucide-react";
import { api, setSession } from "../services/api.js";

export function AuthPage({ onAuthed }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "Demo Owner",
    email: "owner@leadorbit.local",
    password: "password123",
    subscriptionPlan: "pro",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(endpoint, form);
      setSession(data);
      onAuthed(data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-panel">
        <div className="auth-copy">
          <div className="auth-brand">
            <Compass size={24} />
          </div>
          <h1>LeadOrbit</h1>
          <p>
            Geography-first lead discovery, verification, outreach, and CRM for
            freelancers and lean agencies.
          </p>
          <div
            style={{
              marginTop: "24px",
              display: "grid",
              gap: "12px",
              fontSize: "13px",
              color: "rgba(255,255,255,.8)",
            }}
          >
            <div>- Search any location with Google Maps</div>
            <div>- Verify emails with syntax & MX checks</div>
            <div>- Manage sales pipeline with CRM stages</div>
            <div>- Send campaigns via email, SMS, WhatsApp</div>
            <div>- Collaborate with your team in real time</div>
          </div>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <div className="segmented">
            <button
              type="button"
              className={mode === "login" ? "selected" : ""}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              className={mode === "register" ? "selected" : ""}
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </div>

          {mode === "register" && (
            <div className="field">
              <span>Full name</span>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
                required
              />
            </div>
          )}

          <div className="field">
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@company.com"
              required
            />
          </div>

          <div className="field">
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="password"
              required
            />
          </div>

          {mode === "register" && (
            <div className="field">
              <span>Subscription Plan</span>
              <select
                value={form.subscriptionPlan}
                onChange={(e) =>
                  setForm({ ...form, subscriptionPlan: e.target.value })
                }
              >
                <option value="basic">Basic - 10 km radius</option>
                <option value="go">Go - 20 km radius</option>
                <option value="pro">Pro - 100 km radius</option>
                <option value="max">Max - Unlimited radius</option>
              </select>
            </div>
          )}

          {error && (
            <div className="error">
              <strong>Error:</strong> {error}
            </div>
          )}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>

          <p
            style={{
              fontSize: "12px",
              color: "var(--text-soft)",
              margin: "8px 0 0",
              textAlign: "center",
            }}
          >
            {mode === "login"
              ? "Demo: owner@leadorbit.local / password123"
              : "Create a new workspace account"}
          </p>
        </form>
      </section>
    </div>
  );
}

import { Play, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import { title } from "../utils/format.js";

export function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [form, setForm] = useState({
    name: "Local services intro",
    type: "email",
    subject: "Quick idea for {{business_name}}",
    body: "Hi {{contact_name}}, I noticed {{business_name}} and had a quick growth idea.",
  });

  async function load() {
    try {
      const { data } = await api.get("/campaigns");
      setCampaigns(data.campaigns || []);
    } catch (err) {
      console.error("Load campaigns failed:", err);
      setCampaigns([]);
    }
  }

  async function create(e) {
    e.preventDefault();
    try {
      await api.post("/campaigns", form);
      setForm({ ...form, name: "" });
      load();
    } catch (err) {
      console.error("Create campaign failed:", err);
    }
  }

  async function status(id, nextStatus) {
    try {
      await api.patch(`/campaigns/${id}/status`, { status: nextStatus });
      load();
    } catch (err) {
      console.error("Update status failed:", err);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="two-col">
      <form className="card" onSubmit={create}>
        <div className="card-head">
          <div>
            <h2>Create campaign</h2>
            <p>Launch outreach to your leads</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <span>Campaign name</span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Q2 Growth Outreach"
              required
            />
          </div>
          <div className="field">
            <span>Channel</span>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="call">Call</option>
            </select>
          </div>
          <div className="field">
            <span>Subject</span>
            <input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="For email campaigns"
            />
          </div>
          <div className="field">
            <span>Message body</span>
            <textarea
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="Use {{business_name}}, {{contact_name}} for templates"
            />
          </div>
          <button className="btn-primary" type="submit">
            <Plus size={17} />
            Create
          </button>
        </div>
      </form>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Active campaigns</h2>
            <p>{campaigns.length} total campaigns</p>
          </div>
        </div>
        <div className="campaign-list">
          {campaigns.length > 0 ? (
            campaigns.map((campaign) => (
              <article className="campaign-item" key={campaign.id}>
                <div className="campaign-meta">
                  <strong>{campaign.name}</strong>
                  <span>
                    {title(campaign.type)} · {title(campaign.status)}
                  </span>
                </div>
                <button
                  className="btn-soft"
                  onClick={() =>
                    status(
                      campaign.id,
                      campaign.status === "running" ? "paused" : "running",
                    )
                  }
                >
                  <Play size={15} />
                  {campaign.status === "running" ? "Pause" : "Run"}
                </button>
              </article>
            ))
          ) : (
            <div className="empty">
              <p>No campaigns yet. Create one to get started.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

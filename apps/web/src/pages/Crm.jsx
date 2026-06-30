import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "../services/api.js";
import { stageMeta, title, currency } from "../utils/format.js";

const stageOrder = ["new", "contacted", "qualified", "proposal", "won", "lost"];

export function Crm() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      setLoading(true);
      const { data } = await api.get("/leads");
      setLeads(data.leads || []);
    } catch (err) {
      console.error("Load leads failed:", err);
      setLeads([]);
    } finally {
      setLoading(false);
    }
  }

  async function moveLead(lead, stage) {
    try {
      await api.patch(`/leads/${lead.id}`, { stage });
      load();
    } catch (err) {
      console.error("Move lead failed:", err);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="page-stack">
      <div className="crm-head">
        <div>
          <h2>Sales pipeline</h2>
          <p>{leads.length} leads across 6 stages</p>
        </div>
        <button className="btn-soft" onClick={load} disabled={loading}>
          <RefreshCw size={16} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="kanban">
        {stageOrder.map((stage) => {
          const meta = stageMeta[stage];
          const items = leads.filter((l) => l.stage === stage);

          return (
            <section className="kanban-col" key={stage}>
              <header className="kanban-col-head">
                <span className="col-title">
                  <i style={{ background: meta.color }} />
                  {meta.label}
                </span>
                <span className="col-count">{items.length}</span>
              </header>
              <div className="kanban-col-body">
                {items.map((lead) => (
                  <article className="lead-card" key={lead.id}>
                    <strong>{lead.business?.name || `Lead #${lead.id}`}</strong>
                    <div className="lead-tags">
                      <span className="tag">
                        {lead.business?.phone || "No phone"}
                      </span>
                      <span
                        className={`tag tag-${getVerifyTone(lead.verificationStatus)}`}
                      >
                        {title(lead.verificationStatus)}
                      </span>
                    </div>
                    <div className="lead-foot">
                      <span className="lead-value">{currency(lead.value)}</span>
                      <select
                        value={lead.stage}
                        onChange={(e) => moveLead(lead, e.target.value)}
                      >
                        {stageOrder.map((s) => (
                          <option key={s} value={s}>
                            {stageMeta[s].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </article>
                ))}
                {items.length === 0 && <p className="kanban-empty">No leads</p>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function getVerifyTone(status) {
  if (status.includes("verified")) return "verified";
  if (status.includes("failed") || status.includes("invalid")) return "failed";
  return "pending";
}

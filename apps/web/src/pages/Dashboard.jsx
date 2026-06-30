import { useEffect, useState } from "react";
import {
  MapPin,
  Target,
  RadioTower,
  TrendingUp,
  Trophy,
  Users,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { api } from "../services/api.js";
import { currency, title, timeAgo, stageMeta } from "../utils/format.js";
import { Stat } from "../components/Stat.jsx";

export function Dashboard({ onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);
      const res = await api.get("/dashboard");
      setData(res.data);
    } catch (err) {
      console.error("Dashboard load failed:", err);
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const stageMap = {};
  const totalLeads = data?.leadCount || 0;
  (data?.stages || []).forEach((s) => {
    stageMap[s.stage] = s.count;
  });

  const wonCount = stageMap.won || 0;
  const conversion =
    totalLeads > 0 ? Math.round((wonCount / totalLeads) * 100) : 0;

  return (
    <div className="page-stack">
      {/* Stats Grid */}
      <div className="stats-grid">
        <Stat
          icon={Users}
          label="Active leads"
          value={totalLeads}
          hint={`${data?.businessCount || 0} businesses cached`}
          tone="blue"
        />
        <Stat
          icon={Trophy}
          label="Won leads"
          value={wonCount}
          hint={currency(data?.wonValue || 0)}
          tone="green"
        />
        <Stat
          icon={RadioTower}
          label="Campaigns"
          value={data?.campaignCount || 0}
          hint="Email, SMS, calls"
          tone="orange"
        />
        <Stat
          icon={TrendingUp}
          label="Conversion"
          value={`${conversion}%`}
          hint="Won of all leads"
          tone="purple"
        />
      </div>

      {/* Main content columns */}
      <div className="dash-columns">
        <div className="page-stack">
          {/* Pipeline Health */}
          <section className="card">
            <div className="card-head">
              <div>
                <h2>Pipeline health</h2>
                <p>Lead distribution across stages</p>
              </div>
              <span className="chip">{totalLeads} leads</span>
            </div>
            <div className="stage-bars">
              {Object.keys(stageMeta).map((stage) => {
                const count = stageMap[stage] || 0;
                const pct =
                  totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0;
                const meta = stageMeta[stage];
                return (
                  <div className="stage-row" key={stage}>
                    <span className="stage-name">
                      <i style={{ background: meta.color }} />
                      {meta.label}
                    </span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.max(pct, 2)}%`,
                          background: meta.color,
                        }}
                      />
                    </div>
                    <span className="stage-count">{count}</span>
                    <span className="stage-pct">{pct}%</span>
                  </div>
                );
              })}
            </div>
            <div className="card-foot">
              <div className="foot-metric">
                <strong>{conversion}%</strong>
                <span>Win conversion</span>
              </div>
              <div className="foot-metric">
                <strong>{currency(data?.wonValue || 0)}</strong>
                <span>Won pipeline</span>
              </div>
              <div className="foot-metric">
                <strong>{data?.businessCount || 0}</strong>
                <span>Businesses cached</span>
              </div>
            </div>
          </section>

          {/* Primary Workflows */}
          <section className="card">
            <div className="card-head">
              <div>
                <h2>Primary workflows</h2>
                <p>Jump back into the work</p>
              </div>
            </div>
            <div className="workflow-grid">
              <button
                className="workflow"
                onClick={() => onNavigate && onNavigate("discovery")}
              >
                <span className="wf-icon blue">
                  <MapPin size={18} />
                </span>
                <strong>Discover businesses</strong>
                <span>Search Google Maps by area & category</span>
                <span className="wf-go">
                  Open <ArrowRight size={14} />
                </span>
              </button>
              <button
                className="workflow"
                onClick={() => onNavigate && onNavigate("crm")}
              >
                <span className="wf-icon green">
                  <Target size={18} />
                </span>
                <strong>Manage pipeline</strong>
                <span>Move leads through qualification stages</span>
                <span className="wf-go">
                  Open <ArrowRight size={14} />
                </span>
              </button>
              <button
                className="workflow"
                onClick={() => onNavigate && onNavigate("campaigns")}
              >
                <span className="wf-icon orange">
                  <RadioTower size={18} />
                </span>
                <strong>Launch outreach</strong>
                <span>Create email, SMS, and call campaigns</span>
                <span className="wf-go">
                  Open <ArrowRight size={14} />
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* Recent Activity Sidebar */}
        <section className="card activity-card">
          <div className="card-head">
            <div>
              <h2>Recent activity</h2>
              <p>Latest team actions</p>
            </div>
            <button className="btn-icon" onClick={load} title="Refresh">
              <RefreshCw size={16} />
            </button>
          </div>
          <div className="activity-feed">
            {!loading && data?.activity?.length > 0 ? (
              data.activity.map((item) => (
                <div className="activity-item" key={item.id}>
                  <span className="activity-dot" />
                  <div className="activity-body">
                    <strong>{title(item.action)}</strong>
                    <span>
                      {item.targetType} #{item.targetId}
                    </span>
                  </div>
                  <span className="activity-time">
                    {timeAgo(item.createdAt)}
                  </span>
                </div>
              ))
            ) : (
              <div className="empty">
                <p>{loading ? "Loading..." : "No activity yet"}</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

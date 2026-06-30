export function Team() {
  const roles = [
    {
      name: "Owner",
      perms: "Full access — search, save, outreach, assign, team management, billing"
    },
    {
      name: "Manager",
      perms: "Search, save, outreach, assign, partial team management"
    },
    {
      name: "Freelancer",
      perms: "Search, save, outreach to assigned leads"
    },
    {
      name: "Caller",
      perms: "Call logging only — limited to phone outreach"
    },
    {
      name: "Viewer",
      perms: "Read-only — view leads, campaigns, and activity"
    }
  ];

  return (
    <div className="page-stack">
      <section className="card">
        <div className="card-head">
          <div>
            <h2>Roles & Permissions</h2>
            <p>Team member access control</p>
          </div>
        </div>
        <div className="role-grid">
          {roles.map(role => (
            <article className="role-card" key={role.name}>
              <strong>{role.name}</strong>
              <span className="role-perms">{role.perms}</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

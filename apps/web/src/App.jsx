import { useState } from "react";
import { Layout } from "./components/Layout.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";
import { Campaigns } from "./pages/Campaigns.jsx";
import { Crm } from "./pages/Crm.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { Discovery } from "./pages/Discovery.jsx";
import { Messages } from "./pages/Messages.jsx";
import { Settings } from "./pages/Settings.jsx";
import { Team } from "./pages/Team.jsx";
import { clearSession, getStoredUser } from "./services/api.js";

export function App() {
  const [user, setUser] = useState(getStoredUser());
  const [active, setActive] = useState("dashboard");

  if (!user) return <AuthPage onAuthed={setUser} />;

  const pages = {
    dashboard: <Dashboard onNavigate={setActive} />,
    discovery: <Discovery user={user} />,
    crm: <Crm />,
    campaigns: <Campaigns />,
    messages: <Messages />,
    team: <Team />,
    settings: <Settings user={user} />,
  };

  return (
    <Layout
      active={active}
      onNavigate={setActive}
      user={user}
      onLogout={() => {
        clearSession();
        setUser(null);
      }}
    >
      {pages[active]}
    </Layout>
  );
}

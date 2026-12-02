import {
  Activity,
  GitBranch,
  LayoutDashboard,
  Plus,
  RadioTower,
  Settings2,
  Siren,
  Users,
  type LucideIcon,
} from "lucide-react";
import { CONSTANTS } from "../lib/config";
import type { ConnectionState } from "../lib/store";
import type { PresenceUser, ViewId } from "../lib/types";
import { Avatar } from "./ui";

const NAV: { id: ViewId; label: string; icon: LucideIcon; hint: string }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, hint: "Situation at a glance" },
  { id: "incidents", label: "Incidents", icon: Siren, hint: "Command board" },
  { id: "signals", label: "Field signals", icon: RadioTower, hint: "Public reports" },
  { id: "activity", label: "Activity", icon: Activity, hint: "Event stream" },
  { id: "engineering", label: "Engineering", icon: GitBranch, hint: "Delivery pipeline" },
];

const connectionLabel: Record<ConnectionState, string> = {
  live: "Realtime connected",
  connecting: "Connecting",
  reconnecting: "Reconnecting",
  demo: "Local demo mode",
};

export function Sidebar({
  view,
  setView,
  presence,
  connection,
  openIncidents,
  mobileOpen,
  closeMobile,
  onNewIncident,
  onSettings,
}: {
  view: ViewId;
  setView: (v: ViewId) => void;
  presence: PresenceUser[];
  connection: ConnectionState;
  openIncidents: number;
  mobileOpen: boolean;
  closeMobile: () => void;
  onNewIncident: () => void;
  onSettings: () => void;
}) {
  const navigate = (id: ViewId) => {
    setView(id);
    closeMobile();
  };

  return (
    <>
      <div
        className={`sidebar-scrim ${mobileOpen ? "visible" : ""}`}
        onClick={closeMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="24" height="24">
              <circle cx="16" cy="16" r="2.8" fill="#4cc38a" />
              <path d="M10.2 10.2a8.2 8.2 0 0 0 0 11.6" fill="none" stroke="#4cc38a" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M21.8 10.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="#4cc38a" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M6.2 6.2a13.8 13.8 0 0 0 0 19.6" fill="none" stroke="#85858b" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M25.8 6.2a13.8 13.8 0 0 1 0 19.6" fill="none" stroke="#85858b" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>Relay</strong>
            <small>Civic operations</small>
          </span>
        </div>

        <button className="sidebar-action" onClick={() => { onNewIncident(); closeMobile(); }}>
          <Plus size={16} strokeWidth={1.5} />
          <span>Open incident</span>
          <kbd>N</kbd>
        </button>

        <div className="nav-label">Workspace</div>
        <nav className="nav">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${view === item.id ? "active" : ""}`}
                onClick={() => navigate(item.id)}
                title={item.hint}
              >
                <Icon size={16} strokeWidth={1.5} />
                <span>{item.label}</span>
                {item.id === "incidents" && openIncidents > 0 && (
                  <span className="nav-count">{openIncidents}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-spacer" />

        <div className="connection-card">
          <div className="connection-head">
            <span className={`status-dot ${connection === "live" ? "on" : connection === "demo" ? "demo" : "waiting"}`} />
            <span className="connection-title">{connectionLabel[connection]}</span>
          </div>
          <p className="connection-detail">
            {connection === "live"
              ? "Postgres changes and presence streaming"
              : connection === "demo"
                ? "Local state syncs across browser tabs"
                : "Waiting for the Supabase channel"}
          </p>
          <div className="connection-divider" />
          <div className="presence-head">
            <Users size={14} strokeWidth={1.5} />
            <span>On console</span>
            <strong>{presence.length}</strong>
          </div>
          <div className="avatar-row">
            {presence.slice(0, 5).map((person) => (
              <Avatar key={person.id} name={person.name} color={person.color} size={28} />
            ))}
            {presence.length > 5 && <span className="avatar-more">+{presence.length - 5}</span>}
            {presence.length === 0 && <span className="presence-empty">Waiting for responders</span>}
          </div>
        </div>

        <button className="nav-item settings-item" onClick={() => { onSettings(); closeMobile(); }}>
          <Settings2 size={16} strokeWidth={1.5} />
          <span>Settings</span>
        </button>
        <div className="sidebar-version">Relay {CONSTANTS.version} · APCR</div>
      </aside>
    </>
  );
}

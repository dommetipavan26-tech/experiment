import { useEffect, useRef, useState } from "react";
import { Bell, Menu, Plus, Search } from "lucide-react";
import { CONSTANTS } from "../lib/config";
import { formatClock } from "../lib/format";
import type { ConnectionState } from "../lib/store";
import type { ViewId } from "../lib/types";

const TITLES: Record<ViewId, { title: string; crumb: string }> = {
  overview: { title: "Overview", crumb: `Operations · ${CONSTANTS.region}` },
  incidents: { title: "Incidents", crumb: `Operations · ${CONSTANTS.region}` },
  signals: { title: "Field signals", crumb: `Operations · ${CONSTANTS.region}` },
  activity: { title: "Activity", crumb: `Operations · ${CONSTANTS.region}` },
  engineering: { title: "Engineering", crumb: "System · Delivery pipeline" },
};

export function Topbar({
  view,
  query,
  setQuery,
  onMenu,
  onNewIncident,
  onNewSignal,
  onNotifications,
  connection,
  unread,
}: {
  view: ViewId;
  query: string;
  setQuery: (q: string) => void;
  onMenu: () => void;
  onNewIncident: () => void;
  onNewSignal: () => void;
  onSettings: () => void;
  onNotifications: () => void;
  connection: ConnectionState;
  unread: number;
}) {
  const [now, setNow] = useState(() => new Date());
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey) return;
      const target = event.target as HTMLElement | null;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "")) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open navigation">
          <Menu size={16} strokeWidth={1.5} />
        </button>
        <div className="topbar-titles">
          <span className="crumb">{TITLES[view].crumb}</span>
          <h1>{TITLES[view].title}</h1>
        </div>
      </div>

      <div className="topbar-right">
        <span
          className={`connection-chip ${connection === "live" ? "on" : connection === "demo" ? "demo" : ""}`}
          title={`Realtime link: ${connection}`}
        >
          <span className={`status-dot ${connection === "live" ? "on" : connection === "demo" ? "demo" : "waiting"}`} />
          {connection === "live" ? "Live" : connection === "demo" ? "Demo" : "Linking"}
        </span>
        <div className="search-wrap">
          <Search size={16} strokeWidth={1.5} />
          <input
            ref={searchRef}
            className="search-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            aria-label="Search board"
          />
          <kbd>/</kbd>
        </div>
        <div className="clock-block" title="Indian Standard Time">
          <span className="clock-time">{formatClock(now)}</span>
          <span className="clock-zone">IST</span>
        </div>
        <button className="icon-btn notification-btn" onClick={onNotifications} aria-label="Open activity stream">
          <Bell size={16} strokeWidth={1.5} />
          {unread > 0 && <span className="notification-dot" />}
        </button>
        <button className="btn btn-quiet new-signal-btn" onClick={onNewSignal}>
          <Plus size={16} strokeWidth={1.5} />
          <span>Field signal</span>
        </button>
        <button className="btn btn-primary" onClick={onNewIncident}>
          <Plus size={16} strokeWidth={1.5} />
          <span>New incident</span>
        </button>
      </div>
    </header>
  );
}

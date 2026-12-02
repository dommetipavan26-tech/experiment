import { medianFirstResponseMinutes } from "../lib/format";
import type { ConnectionState } from "../lib/store";
import type { Incident, IncidentUpdate, PresenceUser, Signal } from "../lib/types";
import { Avatar } from "./ui";

export function SituationStrip({
  incidents,
  signals,
  presence,
  connection = "demo",
}: {
  incidents: Incident[];
  signals: Signal[];
  presence: PresenceUser[];
  connection?: ConnectionState;
}) {
  const open = incidents.filter((i) => i.status !== "resolved");
  const critical = open.filter((i) => i.severity === "critical");
  const unreviewed = signals.filter((s) => s.status === "new");
  const headline = critical.length
    ? `${critical.length} critical incident${critical.length > 1 ? "s" : ""} ${critical.length > 1 ? "need" : "needs"} attention`
    : open.length
      ? `${open.length} active incident${open.length > 1 ? "s" : ""} under coordination`
      : "No active incidents in the region";

  const districts = new Set(incidents.map((i) => i.district)).size;

  return (
    <section className={`situation-strip ${critical.length > 0 ? "has-critical" : ""}`}>
      <div className="situation-main">
        <div className="situation-eyebrow">
          <span className={`status-dot ${connection === "live" ? "on" : "demo"}`} />
          <span>{connection === "live" ? "Live situation" : "Shift overview"}</span>
          <span className="situation-sep">·</span>
          <span>Amaravati Capital Region</span>
        </div>
        <h2>{headline}</h2>
        <p>
          {open.length} active · {unreviewed.length} unreviewed signals · {districts} districts covered
        </p>
      </div>
      <div className="situation-aside">
        <div className="situation-responders">
          <span className="situation-aside-label">On console</span>
          <div className="situation-avatars">
            {presence.slice(0, 4).map((person) => (
              <Avatar key={person.id} name={person.name} color={person.color} size={28} />
            ))}
            <span className="situation-responder-count">
              {presence.length > 0 ? `${presence.length} active` : "0 active"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StatCards({
  incidents,
  signals,
  updates,
}: {
  incidents: Incident[];
  signals: Signal[];
  updates: IncidentUpdate[];
}) {
  const open = incidents.filter((i) => i.status !== "resolved");
  const elevated = open.filter((i) => i.severity === "critical" || i.severity === "high");
  const recent = signals.filter((s) => Date.now() - new Date(s.created_at).getTime() < 3600_000);
  const median = medianFirstResponseMinutes(incidents, updates);
  const resolved = incidents.filter((i) => i.status === "resolved");

  const cards = [
    {
      label: "Open incidents",
      value: String(open.length),
      caption: `${resolved.length} resolved on this board`,
      tone: "default",
    },
    {
      label: "Elevated severity",
      value: String(elevated.length),
      caption: `${open.filter((i) => i.severity === "critical").length} critical, ${open.filter((i) => i.severity === "high").length} high priority`,
      tone: elevated.length > 0 ? "coral" : "default",
    },
    {
      label: "Signals · last 60 min",
      value: String(recent.length),
      caption: `${signals.length} reports total across 12h`,
      tone: "default",
    },
    {
      label: "First response",
      value: median === null ? "—" : `${median}m`,
      caption: median === null ? "Awaiting first update" : "Median across incidents",
      tone: "default",
    },
  ] as const;

  return (
    <div className="stat-grid">
      {cards.map((card) => (
        <div className="stat-card" key={card.label}>
          <span className="stat-label">{card.label}</span>
          <div className={`stat-value ${card.tone === "coral" ? "tone-coral" : ""}`}>{card.value}</div>
          <div className="stat-caption">{card.caption}</div>
        </div>
      ))}
    </div>
  );
}

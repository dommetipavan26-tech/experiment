import { ArrowUpRight, Filter, RadioTower } from "lucide-react";
import { ActivityStream, PresencePanel } from "./components/ActivityStream";
import {
  DeliveryPipeline,
  GithubCommitPanel,
  IntegrationPanel,
  VerificationPanel,
} from "./components/EngineeringPanel";
import { IncidentBoard } from "./components/IncidentBoard";
import { SignalList } from "./components/SignalList";
import { SituationStrip, StatCards } from "./components/StatCards";
import { EmptyState, Panel, Select, Sparkline } from "./components/ui";
import {
  categoryLabel,
  matchQuery,
  pulseSeries,
  severityLabel,
  signalStatusLabel,
  statusLabel,
  statusOrder,
} from "./lib/format";
import type { ConnectionState } from "./lib/store";
import type {
  Activity,
  Category,
  Incident,
  IncidentStatus,
  PresenceUser,
  RelayState,
  Severity,
  Signal,
  SignalStatus,
} from "./lib/types";

export interface BoardFilters {
  status: "all" | IncidentStatus;
  severity: "all" | Severity;
  category: "all" | Category;
}

export const defaultBoardFilters: BoardFilters = {
  status: "all",
  severity: "all",
  category: "all",
};

type Common = {
  state: RelayState;
  query: string;
  onSelectIncident: (id: string) => void;
};

export function OverviewView({
  state,
  query,
  presence,
  connection = "demo",
  onSelectIncident,
  onMove,
  onUpdateSignal,
  onNewSignal,
  onViewAllIncidents,
  onViewAllSignals,
}: Common & {
  presence: PresenceUser[];
  connection?: ConnectionState;
  onMove: (id: string, status: IncidentStatus) => void;
  onUpdateSignal: (id: string, patch: Partial<Signal>) => void;
  onNewSignal: () => void;
  onViewAllIncidents: () => void;
  onViewAllSignals: () => void;
}) {
  const filtered = filterIncidents(state.incidents, query, defaultBoardFilters);
  const filteredSignals = filterSignals(state.signals, query);
  const series = pulseSeries(state.signals);
  const peak = Math.max(...series, 0);
  const lastHour = state.signals.filter(
    (s) => Date.now() - new Date(s.created_at).getTime() < 3600_000,
  ).length;

  return (
    <div className="view-stack">
      <SituationStrip
        incidents={state.incidents}
        signals={state.signals}
        presence={presence}
        connection={connection}
      />
      <StatCards incidents={state.incidents} signals={state.signals} updates={state.updates} />

      <div className="overview-analytics">
        <Panel
          className="panel-stretch"
          title="Signal volume"
          subtitle="Reports and weighted confirmations over the last 12 hours"
          actions={
            <div className="volume-header-stats">
              <span><strong>{state.signals.length}</strong> total</span>
              <span><strong>{lastHour}</strong> last 60m</span>
              <span><strong>{peak}</strong> peak</span>
            </div>
          }
          bodyClassName="volume-body"
        >
          <Sparkline data={series} width={680} height={220} showGrid />
          <div className="volume-scale">
            <span>12h ago</span>
            <span>9h ago</span>
            <span>6h ago</span>
            <span>3h ago</span>
            <span>Now</span>
          </div>
        </Panel>

        <Panel
          className="panel-stretch"
          title="Live activity"
          subtitle="Operations, field and delivery events"
          actions={
            <span className={`live-tag ${connection === "live" ? "on" : ""}`}>
              <span className={`status-dot ${connection === "live" ? "on" : "demo"}`} />
              {connection === "live" ? "Live" : "Demo"}
            </span>
          }
        >
          <ActivityStream activity={state.activity} limit={4} connection={connection} />
        </Panel>
      </div>

      <Panel
        title="Incident command"
        subtitle="Drag a card between columns to update status"
        actions={
          <button className="text-link with-icon" onClick={onViewAllIncidents}>
            Full board <ArrowUpRight size={14} strokeWidth={1.5} />
          </button>
        }
        bodyClassName="board-wrap"
      >
        <IncidentBoard
          incidents={filtered}
          signals={state.signals}
          onSelect={onSelectIncident}
          onMove={onMove}
          limitPerColumn={3}
          onViewAll={onViewAllIncidents}
        />
      </Panel>

      <div className="overview-bottom">
        <Panel
          className="panel-stretch"
          title="Field signal intake"
          subtitle="Newest citizen and field reports awaiting review"
          actions={
            <button className="text-link with-icon" onClick={onViewAllSignals}>
              All signals <ArrowUpRight size={14} strokeWidth={1.5} />
            </button>
          }
        >
          <SignalList
            signals={filteredSignals.slice(0, 4)}
            incidents={state.incidents}
            onUpdate={onUpdateSignal}
            onSelectIncident={onSelectIncident}
            compact
            onNew={onNewSignal}
          />
        </Panel>

        <Panel className="panel-stretch" title="On console" subtitle="Responders with an active session">
          <PresencePanel presence={presence} />
        </Panel>
      </div>
    </div>
  );
}

export function IncidentsView({
  state,
  query,
  filters,
  setFilters,
  onSelectIncident,
  onMove,
}: Common & {
  filters: BoardFilters;
  setFilters: (f: BoardFilters) => void;
  onMove: (id: string, status: IncidentStatus) => void;
  onNewIncident: () => void;
}) {
  const filtered = filterIncidents(state.incidents, query, filters);
  const counts = statusOrder.reduce<Record<string, number>>((acc, status) => {
    acc[status] = state.incidents.filter((i) => i.status === status).length;
    return acc;
  }, {});
  const hasFilters = filters.status !== "all" || filters.severity !== "all" || filters.category !== "all";

  return (
    <div className="view-stack">
      <div className="view-intro">
        <div>
          <span className="view-kicker">Command board</span>
          <h2>Coordinate active incidents</h2>
          <p>Status changes, ownership and severity sync to every console in real time</p>
        </div>
        {hasFilters && (
          <button className="btn btn-quiet" onClick={() => setFilters(defaultBoardFilters)}>
            Reset filters
          </button>
        )}
      </div>

      <div className="filter-panel">
        <span className="filter-label"><Filter size={16} strokeWidth={1.5} /> Filters</span>
        <div className="filter-group">
          <span className="filter-key">Status</span>
          <button className={`chip ${filters.status === "all" ? "active" : ""}`} onClick={() => setFilters({ ...filters, status: "all" })}>All</button>
          {statusOrder.map((status) => (
            <button key={status} className={`chip ${filters.status === status ? "active" : ""}`} onClick={() => setFilters({ ...filters, status })}>
              {statusLabel[status]} <span className="chip-count">{counts[status]}</span>
            </button>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-key">Severity</span>
          <button className={`chip ${filters.severity === "all" ? "active" : ""}`} onClick={() => setFilters({ ...filters, severity: "all" })}>All</button>
          {(["critical", "high", "medium", "low"] as Severity[]).map((severity) => (
            <button key={severity} className={`chip ${filters.severity === severity ? "active" : ""}`} onClick={() => setFilters({ ...filters, severity })}>
              {severityLabel[severity]}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-key">Category</span>
          <Select
            compact
            value={filters.category}
            onChange={(event) => setFilters({ ...filters, category: event.target.value as BoardFilters["category"] })}
          >
            <option value="all">All categories</option>
            {(Object.keys(categoryLabel) as Category[]).map((category) => (
              <option key={category} value={category}>{categoryLabel[category]}</option>
            ))}
          </Select>
        </div>
      </div>

      <Panel
        title={`${filtered.length} incident${filtered.length === 1 ? "" : "s"}`}
        subtitle="Select a card to inspect details or drag between columns"
        bodyClassName="board-wrap"
      >
        <IncidentBoard
          incidents={filtered}
          signals={state.signals}
          onSelect={onSelectIncident}
          onMove={onMove}
        />
      </Panel>
    </div>
  );
}

export function SignalsView({
  state,
  query,
  statusFilter,
  setStatusFilter,
  onUpdateSignal,
  onSelectIncident,
  onNewSignal,
}: Common & {
  statusFilter: SignalStatus | "all";
  setStatusFilter: (s: SignalStatus | "all") => void;
  onUpdateSignal: (id: string, patch: Partial<Signal>) => void;
  onSelectIncident: (id: string) => void;
  onNewSignal: () => void;
}) {
  const filtered = filterSignals(state.signals, query).filter(
    (s) => statusFilter === "all" || s.status === statusFilter,
  );
  const statuses: (SignalStatus | "all")[] = ["all", "new", "verified", "actioned", "dismissed"];

  return (
    <div className="view-stack">
      <div className="view-intro">
        <div>
          <span className="view-kicker">Public intake</span>
          <h2>Field signals and citizen reports</h2>
          <p>Confirm, verify and action incoming reports before escalating to incidents</p>
        </div>
        <button className="btn btn-quiet" onClick={onNewSignal}>
          <RadioTower size={16} strokeWidth={1.5} /> Submit signal
        </button>
      </div>

      <div className="filter-panel">
        <span className="filter-label"><Filter size={16} strokeWidth={1.5} /> Queue</span>
        <div className="filter-group">
          {statuses.map((status) => (
            <button key={status} className={`chip ${statusFilter === status ? "active" : ""}`} onClick={() => setStatusFilter(status)}>
              {status === "all" ? "All reports" : signalStatusLabel[status]}
              <span className="chip-count">
                {status === "all" ? state.signals.length : state.signals.filter((s) => s.status === status).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Panel title={`${filtered.length} report${filtered.length === 1 ? "" : "s"}`} subtitle="Confirmations raise report weight in the 12-hour volume chart">
        {filtered.length ? (
          <SignalList
            signals={filtered}
            incidents={state.incidents}
            onUpdate={onUpdateSignal}
            onSelectIncident={onSelectIncident}
          />
        ) : (
          <EmptyState icon={<RadioTower size={18} strokeWidth={1.5} />} title="Queue is clear" detail="No reports match this filter" />
        )}
      </Panel>
    </div>
  );
}

export function ActivityView({
  activity,
  connection = "demo",
}: {
  activity: Activity[];
  connection?: ConnectionState;
}) {
  return (
    <div className="view-stack">
      <div className="view-intro">
        <div>
          <span className="view-kicker">Event stream</span>
          <h2>Operations and deployment timeline</h2>
          <p>Incident updates, field reports, commits, deployments and escalations in one stream</p>
        </div>
      </div>
      <Panel title="Live event timeline" subtitle="Supabase Realtime · postgres_changes on public.activity">
        <ActivityStream activity={activity} showFilters connection={connection} />
      </Panel>
    </div>
  );
}

export function EngineeringView() {
  return (
    <div className="view-stack">
      <div className="view-intro">
        <div>
          <span className="view-kicker">System health</span>
          <h2>Console wiring and verification</h2>
          <p>Source control, hosting, realtime database and issue escalation</p>
        </div>
      </div>
      <DeliveryPipeline />
      <div className="engineering-grid">
        <GithubCommitPanel />
        <IntegrationPanel />
      </div>
      <VerificationPanel />
    </div>
  );
}

function filterIncidents(incidents: Incident[], query: string, filters: BoardFilters): Incident[] {
  return incidents.filter((incident) => {
    if (filters.status !== "all" && incident.status !== filters.status) return false;
    if (filters.severity !== "all" && incident.severity !== filters.severity) return false;
    if (filters.category !== "all" && incident.category !== filters.category) return false;
    return matchQuery(
      [incident.code, incident.title, incident.summary, incident.district, incident.location, incident.assignee, incident.reporter],
      query,
    );
  });
}

function filterSignals(signals: Signal[], query: string): Signal[] {
  return signals.filter((signal) =>
    matchQuery([signal.title, signal.detail, signal.district, signal.location, signal.reporter], query),
  );
}

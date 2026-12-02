import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  CarFront,
  Check,
  ChevronDown,
  CircleDot,
  CloudRain,
  Droplets,
  Github,
  Layers,
  MapPin,
  Radio,
  Server,
  ShieldAlert,
  Triangle,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  categoryLabel,
  initials,
  severityLabel,
  statusLabel,
} from "../lib/format";
import type {
  ActivitySource,
  Category,
  IncidentStatus,
  Severity,
} from "../lib/types";

export type Tone = "teal" | "amber" | "coral" | "sky" | "muted" | "neutral";

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span className={`badge badge-${tone} ${className}`}>
      {dot && <span className="badge-dot" />}
      {children}
    </span>
  );
}

const severityTone: Record<Severity, Tone> = {
  critical: "coral",
  high: "amber",
  medium: "sky",
  low: "muted",
};

const statusTone: Record<IncidentStatus, Tone> = {
  triage: "amber",
  responding: "coral",
  monitoring: "sky",
  resolved: "teal",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <Badge tone={severityTone[severity]} dot>
      {severityLabel[severity]}
    </Badge>
  );
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  return (
    <Badge tone={statusTone[status]} dot>
      {statusLabel[status]}
    </Badge>
  );
}

const categoryIcon: Record<Category, LucideIcon> = {
  power: Zap,
  water: Droplets,
  traffic: CarFront,
  weather: CloudRain,
  network: Wifi,
  safety: ShieldAlert,
  other: CircleDot,
};

export function CategoryIcon({
  category,
  size = 16,
  className = "",
}: {
  category: Category;
  size?: number;
  className?: string;
}) {
  const Icon = categoryIcon[category] ?? CircleDot;
  return (
    <span
      className={`category-icon category-${category} ${className}`}
      title={categoryLabel[category]}
    >
      <Icon size={size} strokeWidth={1.5} />
    </span>
  );
}

const sourceIcon: Record<ActivitySource, LucideIcon> = {
  github: Github,
  vercel: Triangle,
  linear: Layers,
  ops: Radio,
  field: MapPin,
  system: Server,
};

export function SourceIcon({
  source,
  size = 16,
}: {
  source: ActivitySource;
  size?: number;
}) {
  const Icon = sourceIcon[source] ?? CircleDot;
  return (
    <span className={`source-icon source-${source}`}>
      <Icon size={size} strokeWidth={1.5} />
    </span>
  );
}

export function Avatar({
  name,
  color = "#4cc38a",
  size = 32,
  className = "",
}: {
  name: string;
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={`avatar ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.36)),
        color: "#ededed",
        borderColor: "rgba(237, 237, 237, 0.14)",
        background: "#232325",
      }}
      title={name}
    >
      {initials(name)}
      <span
        className="avatar-dot"
        style={{ background: color }}
        aria-hidden="true"
      />
    </span>
  );
}

interface OptionItem {
  value: string;
  label: ReactNode;
}

function collectOptions(children: ReactNode): OptionItem[] {
  const items: OptionItem[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{ value?: string | number; children?: ReactNode }>;
    if (el.type === "option") {
      items.push({
        value: el.props.value !== undefined ? String(el.props.value) : String(el.props.children ?? ""),
        label: el.props.children,
      });
    } else if (el.props.children) {
      items.push(...collectOptions(el.props.children));
    }
  });
  return items;
}

export function Select({
  className = "",
  compact = false,
  value,
  onChange,
  children,
  "aria-label": ariaLabel,
}: {
  className?: string;
  compact?: boolean;
  value?: string | number;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  children: ReactNode;
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const listId = useId();
  const options = collectOptions(children);
  const currentValue = value !== undefined ? String(value) : options[0]?.value ?? "";
  const selected = options.find((o) => o.value === currentValue) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (nextValue: string) => {
    setOpen(false);
    if (nextValue === currentValue || !onChange) return;
    onChange({ target: { value: nextValue }, currentTarget: { value: nextValue } } as ChangeEvent<HTMLSelectElement>);
  };

  return (
    <span ref={wrapRef} className={`select-wrap ${compact ? "select-wrap-compact" : ""} ${className}`}>
      <button
        type="button"
        className={`select select-trigger ${compact ? "select-compact" : ""} ${open ? "open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => setOpen((was) => !was)}
      >
        <span className="select-value">{selected?.label ?? ""}</span>
        <ChevronDown className="select-chevron" size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
      {open && (
        <div id={listId} role="listbox" className="select-menu">
          {options.map((opt) => {
            const isSelected = opt.value === currentValue;
            return (
              <button
                type="button"
                role="option"
                aria-selected={isSelected}
                key={opt.value}
                className={`select-option ${isSelected ? "selected" : ""}`}
                onClick={(event) => {
                  event.stopPropagation();
                  pick(opt.value);
                }}
              >
                <span className="select-option-label">{opt.label}</span>
                {isSelected && <Check size={14} strokeWidth={1.5} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </span>
  );
}

export function Panel({
  title,
  subtitle,
  actions,
  children,
  className = "",
  bodyClassName = "",
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {(title || actions) && (
        <header className="panel-head">
          <div className="panel-heading">
            {title && <h2 className="panel-title">{title}</h2>}
            {subtitle && <p className="panel-subtitle">{subtitle}</p>}
          </div>
          {actions && <div className="panel-actions">{actions}</div>}
        </header>
      )}
      <div className={`panel-body ${bodyClassName}`}>{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`field ${className}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function ModalShell({
  title,
  subtitle,
  onClose,
  children,
  footer,
  width = 520,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  return (
    <div className="overlay" onMouseDown={onClose}>
      <div
        className="modal"
        style={{ maxWidth: width }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="modal-head">
          <div>
            <h2 className="modal-title">{title}</h2>
            {subtitle && <p className="modal-subtitle">{subtitle}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <XIcon />
          </button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
    </div>
  );
}

function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function EmptyState({
  icon,
  title,
  detail,
}: {
  icon: ReactNode;
  title: string;
  detail?: string;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon}</span>
      <p className="empty-title">{title}</p>
      {detail && <p className="empty-detail">{detail}</p>}
    </div>
  );
}

export function Sparkline({
  data,
  color = "#4cc38a",
  height = 72,
  width = 320,
  showGrid = false,
}: {
  data: number[];
  color?: string;
  height?: number;
  width?: number;
  showGrid?: boolean;
}) {
  const padTop = showGrid ? 12 : 6;
  const padBottom = showGrid ? 12 : 6;
  const padLeft = showGrid ? 32 : 0;
  const padRight = showGrid ? 8 : 0;
  const plotW = Math.max(1, width - padLeft - padRight);
  const plotH = Math.max(1, height - padTop - padBottom);
  const max = Math.max(1, ...data);
  const step = plotW / Math.max(1, data.length - 1);
  const points = data.map((value, index) => [
    padLeft + index * step,
    padTop + plotH - (value / max) * plotH,
  ]);
  const line = points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const baselineY = padTop + plotH;
  const area = `${line} L${(padLeft + plotW).toFixed(1)} ${baselineY.toFixed(1)} L${padLeft.toFixed(1)} ${baselineY.toFixed(1)} Z`;

  const gridLevels = showGrid ? [0, 0.5, 1] : [];

  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio={showGrid ? "xMidYMid meet" : "none"}
      role="img"
      aria-label="Field signal volume over the last 12 hours"
    >
      {showGrid && (
        <defs>
          <linearGradient id="relay-signal-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
      )}
      {gridLevels.map((ratio) => {
        const y = padTop + plotH * (1 - ratio);
        const label = Math.round(max * ratio);
        return (
          <g key={ratio}>
            <line
              x1={padLeft}
              y1={y}
              x2={padLeft + plotW}
              y2={y}
              stroke="rgba(237, 237, 237, 0.08)"
              strokeDasharray={ratio === 0 ? undefined : "3 3"}
              strokeWidth="1"
            />
            <text
              x={padLeft - 8}
              y={y + 4}
              textAnchor="end"
              fill="#85858b"
              fontSize="11"
              fontFamily="var(--mono)"
            >
              {label}
            </text>
          </g>
        );
      })}
      <path d={area} fill={showGrid ? "url(#relay-signal-fill)" : color} opacity={showGrid ? 1 : 0.12} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {points.map(([x, y], i) => {
        const isLast = i === points.length - 1;
        const isPeak = data[i] === max && max > 0;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={showGrid ? (isLast || isPeak ? 4 : 2.5) : 2.4}
            fill={isLast || isPeak ? color : "#19191b"}
            stroke={color}
            strokeWidth={showGrid ? 1.5 : 0}
            opacity={showGrid ? 1 : isLast ? 1 : 0.4}
          />
        );
      })}
    </svg>
  );
}

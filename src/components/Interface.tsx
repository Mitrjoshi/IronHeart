import type { ReactNode } from "react";

export function PageIntro({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-intro">
      <div>
        <p className="eyebrow text-primary">{eyebrow}</p>
        <h1>
          {title}
          <span className="text-highlight" aria-hidden="true">
            .
          </span>
        </h1>
        {description && <p className="text-muted mt-2">{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

export function EmptyState({
  icon,
  title,
  children,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      {icon && <span className="icon-tile">{icon}</span>}
      <p className="font-bold">{title}</p>
      {children && <div className="text-muted text-sm">{children}</div>}
    </div>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <p className="loading-state" role="status">
      <span aria-hidden="true" />
      {label}
    </p>
  );
}

export function Meter({
  label,
  value,
  max,
  className = "",
}: {
  label: string;
  value: number;
  max: number;
  className?: string;
}) {
  const limit = Math.max(1, max);
  return (
    <progress
      className={`meter ${className}`}
      aria-label={label}
      value={Math.max(0, Math.min(value, limit))}
      max={limit}
    />
  );
}

export function Metrics({
  items,
  className = "",
}: {
  items: { label: string; value: ReactNode }[];
  className?: string;
}) {
  return (
    <dl className={`metric-grid ${className}`}>
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

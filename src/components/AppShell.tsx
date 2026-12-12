import { Link } from "@tanstack/react-router";
import {
  ChartNoAxesCombined,
  Dumbbell,
  House,
  Settings2,
  Utensils,
} from "lucide-react";
import type { ReactNode } from "react";

const destinations = [
  { to: "/", label: "Home", icon: House },
  { to: "/train", label: "Train", icon: Dumbbell },
  { to: "/food", label: "Food", icon: Utensils },
  { to: "/progress", label: "Progress", icon: ChartNoAxesCombined },
  { to: "/settings", label: "Settings", icon: Settings2 },
] as const;

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Iron Heart home">
      <span className="brand-mark">
        <svg
          aria-hidden="true"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M12 20.2 4.2 12.5C.1 8.4 6 2.5 10 6.5l2 2 2-2c4-4 9.9 1.9 5.8 6l-7.8 7.7Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M3.5 12h4l1.7-3 2.1 6 1.8-3h7.3"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>
        <span className="brand-name">
          IRON<span>HEART</span>
        </span>
        <span className="brand-caption">TRAINING LOG</span>
      </span>
    </Link>
  );
}

function Navigation({ className }: { className: string }) {
  return (
    <nav className={className} aria-label="Main navigation">
      {destinations.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: true, includeSearch: false }}
          className="nav-link"
        >
          <Icon size={19} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <aside className="app-sidebar">
        <Brand />
        <p className="eyebrow nav-caption">Workspace</p>
        <Navigation className="sidebar-links" />
        <div className="sidebar-footer">
          <span className="status-light" aria-hidden="true" />
          <span>Stored on this device</span>
        </div>
      </aside>
      <header className="mobile-masthead">
        <Brand />
        <span className="eyebrow">Training log</span>
      </header>
      <main id="main-content" tabIndex={-1} className="page-frame">
        {children}
      </main>
      <Navigation className="bottom-nav" />
    </div>
  );
}

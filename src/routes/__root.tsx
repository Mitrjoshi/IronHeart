import { Link, Outlet, createRootRoute } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/Interface";

export const Route = createRootRoute({
  component: Root,
  notFoundComponent: () => (
    <EmptyState title="Page not found">
      <Link to="/" className="inline-link">
        Back to Home
      </Link>
    </EmptyState>
  ),
});

function Root() {
  return (
    <AppShell>
      <Outlet />
      <Toaster theme="dark" position="top-right" />
    </AppShell>
  );
}

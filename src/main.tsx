import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { initStore } from "./store/schema";
import { EmptyState, Loading } from "./components/Interface";

const router = createRouter({
  routeTree,
  defaultPendingComponent: Loading,
  defaultErrorComponent: ({ reset }) => (
    <EmptyState title="This screen could not load">
      <button
        type="button"
        className="button button-subtle mt-2"
        onClick={reset}
      >
        Try again
      </button>
    </EmptyState>
  ),
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const root = createRoot(document.getElementById("root")!);
root.render(
  <div className="page-frame">
    <Loading label="Opening your training log…" />
  </div>,
);

initStore()
  .then(() => {
    root.render(
      <StrictMode>
        <RouterProvider router={router} />
      </StrictMode>,
    );
  })
  .catch(() => {
    root.render(
      <div className="page-frame">
        <EmptyState title="Your training log could not open">
          <button
            type="button"
            className="button button-subtle mt-2"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </EmptyState>
      </div>,
    );
  });

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  void navigator.serviceWorker.register("/sw.js").catch(() => {
    // Service worker availability does not affect local workout storage.
  });
}

import { X } from "lucide-react";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

export function Sheet({
  title,
  description,
  onClose,
  children,
  mode = "side",
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  mode?: "side" | "wide" | "modal";
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const detail = useId();

  useLayoutEffect(() => {
    const element = dialog.current!;
    const previous = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={`sheet sheet-${mode}`}
      aria-labelledby={heading}
      aria-describedby={description ? detail : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="sheet-inner">
        <header className="sheet-header">
          <div className="min-w-0">
            <h2 id={heading}>{title}</h2>
            {description && <p id={detail}>{description}</p>}
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </dialog>
  );
}

export function ConfirmSheet({
  title,
  description,
  action,
  onConfirm,
  onClose,
  busy = false,
}: {
  title: string;
  description: string;
  action: string;
  onConfirm: () => void;
  onClose: () => void;
  busy?: boolean;
}) {
  return (
    <Sheet
      title={title}
      description={description}
      onClose={onClose}
      mode="modal"
    >
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          className="button button-subtle"
          onClick={onClose}
          disabled={busy}
        >
          Cancel
        </button>
        <button
          type="button"
          className="button button-danger"
          onClick={onConfirm}
          disabled={busy}
        >
          {action}
        </button>
      </div>
    </Sheet>
  );
}

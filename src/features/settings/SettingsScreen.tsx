import { getRouteApi, Link } from "@tanstack/react-router";
import {
  ClipboardPaste,
  Copy,
  Download,
  FileText,
  Upload,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageIntro } from "@/components/Interface";
import { ConfirmSheet, Sheet } from "@/components/Sheet";
import { useSettings, useUpdateSettings } from "@/hooks/store/settings";
import { useNutritionTargets } from "@/hooks/store/weight";
import {
  copyBackup,
  downloadBackup,
  resetTracker,
  restoreBackup,
  validateBackup,
} from "./backup";
import { ProfileSetup } from "./ProfileSetup";

const route = getRouteApi("/settings");

export function SettingsScreen() {
  const { setup } = route.useSearch();
  const navigate = route.useNavigate();
  const settings = useSettings();
  const targets = useNutritionTargets();
  const updateSettings = useUpdateSettings();
  const closeSetup = () => void navigate({ search: {}, replace: true });
  return (
    <>
      <PageIntro
        eyebrow="Preferences & data"
        title="Settings"
        description="Manage your profile and keep a copy of your training data."
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="panel">
          <header className="panel-head title-stack">
            <span className="icon-tile">
              <UserRound size={19} aria-hidden="true" />
            </span>
            <div className="flex-1">
              <h2 className="section-title">Profile</h2>
              <p className="text-muted mt-1 text-sm">
                Used for weight insights and nutrition estimates.
              </p>
            </div>
          </header>
          <form
            key={`${settings.height}:${settings.age}:${settings.targetWeight}`}
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              updateSettings({
                height: Number(values.get("height")),
                age: Number(values.get("age")),
                targetWeight: Number(values.get("weight")),
              });
              toast.success("Profile saved");
            }}
          >
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              <label className="field">
                Height (cm)
                <input
                  name="height"
                  type="number"
                  className="control"
                  min={0}
                  step="any"
                  defaultValue={settings.height || ""}
                />
              </label>
              <label className="field">
                Age (years)
                <input
                  name="age"
                  type="number"
                  className="control"
                  min={0}
                  defaultValue={settings.age || ""}
                />
              </label>
              <label className="field">
                Target weight (kg)
                <input
                  name="weight"
                  type="number"
                  className="control"
                  min={0}
                  step="any"
                  defaultValue={settings.targetWeight || ""}
                />
              </label>
            </div>
            <button type="submit" className="button button-subtle">
              Save profile
            </button>
          </form>
          <div className="border-line mt-4 border-t pt-3">
            <h3 className="font-bold">Daily nutrition targets</h3>
            <p className="text-muted mt-1 text-sm">
              {targets.calories} kcal · {targets.protein} g protein ·{" "}
              {targets.carbs} g carbs · {targets.fats} g fats
            </p>
            <Link
              to="/settings"
              search={{ setup: true }}
              className="inline-link"
            >
              {settings.hasProfile
                ? "Recalculate targets"
                : "Run profile setup"}
            </Link>
          </div>
        </section>
        <DataPanel
          onReset={() =>
            void navigate({ search: { setup: true }, replace: true })
          }
        />
      </div>
      {setup && (
        <Sheet
          title="Profile setup"
          description="Estimate daily calorie and macro targets."
          onClose={closeSetup}
        >
          <ProfileSetup
            onSave={() => {
              toast.success("Profile saved");
              closeSetup();
            }}
          />
        </Sheet>
      )}
    </>
  );
}

function DataPanel({ onReset }: { onReset: () => void }) {
  const [text, setText] = useState("");
  const [confirm, setConfirm] = useState<"restore" | "reset">();
  const [pdfLoading, setPdfLoading] = useState(false);

  async function pdf() {
    setPdfLoading(true);
    try {
      const { exportDataToPdf } = await import("./pdf");
      await exportDataToPdf();
      toast.success("PDF downloaded");
    } catch {
      toast.error("Could not generate the PDF.");
    } finally {
      setPdfLoading(false);
    }
  }

  async function paste() {
    try {
      const clipboard = await navigator.clipboard.readText();
      if (!clipboard.trim()) toast.error("Clipboard is empty.");
      else setText(clipboard);
    } catch {
      toast.error(
        "Could not read the clipboard. Paste the backup into the text box.",
      );
    }
  }

  return (
    <div className="space-y-4">
      <section className="panel">
        <h2 className="section-title">Backup &amp; export</h2>
        <p className="text-muted mt-1 text-sm">
          Save JSON to restore later, or download a PDF report. Photo files are
          stored separately from the backup.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="button button-subtle"
            onClick={() => {
              downloadBackup();
              toast.success("JSON downloaded");
            }}
          >
            <Download size={16} aria-hidden="true" /> Download JSON
          </button>
          <button
            type="button"
            className="button button-subtle"
            onClick={async () => {
              try {
                await copyBackup();
                toast.success("JSON copied");
              } catch {
                toast.error("Could not copy to the clipboard.");
              }
            }}
          >
            <Copy size={16} aria-hidden="true" /> Copy JSON
          </button>
          <button
            type="button"
            className="button button-subtle"
            onClick={() => void pdf()}
            disabled={pdfLoading}
          >
            <FileText size={16} aria-hidden="true" />{" "}
            {pdfLoading ? "Generating…" : "Download PDF"}
          </button>
        </div>
      </section>
      <form
        className="panel space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            validateBackup(text.trim());
            setConfirm("restore");
          } catch {
            toast.error("Choose a valid Iron Heart JSON backup.");
          }
        }}
      >
        <h2 className="section-title">Restore from backup</h2>
        <label className="field">
          JSON backup
          <textarea
            className="control min-h-24 font-mono text-sm"
            rows={4}
            spellCheck={false}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Paste the contents of your backup file"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <label className="button button-subtle focus-within:outline-highlight relative cursor-pointer focus-within:outline-2">
            <Upload size={16} aria-hidden="true" /> Choose file
            <input
              type="file"
              className="sr-only"
              accept=".json,application/json"
              aria-label="Choose backup file"
              onChange={async (event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (!file) return;
                try {
                  const backup = await file.text();
                  validateBackup(backup);
                  setText(backup);
                  toast.success(`Loaded ${file.name}`);
                } catch {
                  toast.error(
                    "Could not read a valid JSON backup from that file.",
                  );
                }
              }}
            />
          </label>
          <button
            type="button"
            className="button button-subtle"
            onClick={() => void paste()}
          >
            <ClipboardPaste size={16} aria-hidden="true" /> Paste
          </button>
          <button type="submit" className="button">
            Restore data
          </button>
        </div>
      </form>
      <section className="panel">
        <h2 className="section-title text-danger">Reset tracker</h2>
        <p className="text-muted mt-1 text-sm">
          Remove all logged data, plans and profile settings from this device.
        </p>
        <button
          type="button"
          className="button button-danger mt-3"
          onClick={() => setConfirm("reset")}
        >
          Delete all data
        </button>
      </section>
      {confirm && (
        <ConfirmSheet
          title={
            confirm === "restore"
              ? "Replace your tracker data?"
              : "Delete all tracker data?"
          }
          description={
            confirm === "restore"
              ? "This backup replaces your current plans, workouts, nutrition logs, measurements and profile."
              : "This deletes all plans, logs, photo entries and settings. You can restore from a backup if you have one."
          }
          action={confirm === "restore" ? "Replace data" : "Delete all data"}
          onClose={() => setConfirm(undefined)}
          onConfirm={() => {
            if (confirm === "restore") {
              try {
                restoreBackup(text.trim());
                setText("");
                toast.success("Data restored");
              } catch {
                toast.error("Could not restore that backup.");
                return;
              }
            } else {
              resetTracker();
              setText("");
              toast.success("Tracker reset");
              onReset();
            }
            setConfirm(undefined);
          }}
        />
      )}
    </div>
  );
}

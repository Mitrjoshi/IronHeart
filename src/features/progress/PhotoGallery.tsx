import { getRouteApi, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  GalleryHorizontal,
  ImagePlus,
  Images,
  Share2,
  SwitchCamera,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { EmptyState, Loading } from "@/components/Interface";
import { ConfirmSheet, Sheet } from "@/components/Sheet";
import {
  deletePhoto,
  savePhoto,
  savePhotoNote,
  usePhotoPreviews,
  usePhotos,
} from "@/hooks/store/photos";
import { capturePhoto, compressPhoto, exportComparison } from "./photoMedia";

const route = getRouteApi("/progress");
const formatDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
type Photo = ReturnType<typeof usePhotos>[number];

export function PhotoGallery() {
  const { photo, group } = route.useSearch();
  const navigate = route.useNavigate();
  const photos = usePhotos();
  const previews = usePhotoPreviews();
  const upload = useRef<HTMLInputElement>(null);
  const [adding, setAdding] = useState(false);
  const [camera, setCamera] = useState(false);
  const [compare, setCompare] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const baseSearch = {
    tab: "measurements" as const,
    view: "photos" as const,
    group,
  };
  const index = photos.findIndex((item) => item.id === photo);
  const pair = photos.filter(({ id }) => selected.includes(id)).reverse();
  const before = previews[pair[0]?.id];
  const after = previews[pair[1]?.id];
  const browse = (delta: number) => {
    const next = photos[index + delta];
    if (next)
      void navigate({
        search: { ...baseSearch, photo: next.id },
        replace: true,
      });
  };
  const closeViewer = () =>
    void navigate({ search: baseSearch, replace: true });

  return (
    <section className="panel">
      <Link
        to="/progress"
        search={{ tab: "measurements", group }}
        className="inline-link mb-1"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Measurements
      </Link>
      <div className="panel-head">
        <div className="title-stack">
          <span className="icon-tile">
            <Images size={19} aria-hidden="true" />
          </span>
          <div>
            <h2 className="section-title">Progress photos</h2>
            <p className="text-muted mt-1 text-xs">
              {photos.length} {photos.length === 1 ? "photo" : "photos"} on this
              device
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {photos.length >= 2 && (
            <button
              type="button"
              className="button button-subtle"
              aria-pressed={compare}
              onClick={() => {
                setCompare(!compare);
                setSelected([]);
              }}
            >
              <GalleryHorizontal size={16} aria-hidden="true" />{" "}
              {compare ? "Cancel compare" : "Compare"}
            </button>
          )}
          <button
            type="button"
            className="button button-subtle"
            disabled={adding}
            onClick={() => upload.current?.click()}
          >
            <ImagePlus size={17} aria-hidden="true" />{" "}
            {adding ? "Uploading…" : "Upload"}
          </button>
          <button
            type="button"
            className="button"
            onClick={() => setCamera(true)}
          >
            <Camera size={17} aria-hidden="true" /> Take photo
          </button>
        </div>
      </div>
      <input
        className="hidden"
        ref={upload}
        type="file"
        accept="image/*"
        multiple
        onChange={async (event) => {
          const files = Array.from(event.currentTarget.files ?? []).filter(
            (file) => file.type.startsWith("image/"),
          );
          event.currentTarget.value = "";
          if (!files.length) return;
          setAdding(true);
          let saved = 0;
          for (const file of files) {
            try {
              await savePhoto(await compressPhoto(file));
              saved++;
            } catch {
              toast.error(`Could not save ${file.name}.`);
            }
          }
          setAdding(false);
          if (saved)
            toast.success(`${saved} ${saved === 1 ? "photo" : "photos"} saved`);
        }}
      />
      {compare && (
        <p className="text-muted mb-3 text-sm" role="status">
          Choose two available photos to compare ({pair.length}/2).
        </p>
      )}
      {!photos.length ? (
        <EmptyState title="No photos yet">
          Upload or take a photo to start your gallery.
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((item) => {
            const label = formatDate.format(item.loggedAt);
            const url = previews[item.id];
            const checked = selected.includes(item.id);
            const tile = (
              <>
                {url ? (
                  <img
                    src={url}
                    loading="lazy"
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-muted grid h-full place-items-center px-1 text-center text-xs">
                    {url === null ? "Image unavailable" : "Loading photo…"}
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 bg-black/75 px-2 py-1 text-left text-xs font-semibold text-white">
                  {label}
                </span>
                {checked && (
                  <span className="icon-tile border-primary bg-background absolute top-1.5 right-1.5 size-7">
                    <Check size={15} aria-hidden="true" />
                  </span>
                )}
              </>
            );
            const className = `photo-stage block aspect-square w-full ${checked ? "border-primary" : ""}`;
            return (
              <li key={item.id}>
                {compare ? (
                  <button
                    type="button"
                    className={className}
                    disabled={!url}
                    aria-label={`Select photo from ${label}`}
                    aria-pressed={checked}
                    onClick={() =>
                      setSelected((current) =>
                        checked
                          ? current.filter((id) => id !== item.id)
                          : [...current.slice(-1), item.id],
                      )
                    }
                  >
                    {tile}
                  </button>
                ) : (
                  <Link
                    to="/progress"
                    search={{ ...baseSearch, photo: item.id }}
                    className={className}
                    aria-label={`View photo from ${label}`}
                  >
                    {tile}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {photo &&
        (index >= 0 ? (
          <PhotoViewer
            photo={photos[index]}
            url={previews[photo]}
            onClose={closeViewer}
            newer={index > 0 ? () => browse(-1) : undefined}
            older={index + 1 < photos.length ? () => browse(1) : undefined}
          />
        ) : (
          <Sheet title="Photo not found" onClose={closeViewer} mode="wide">
            <EmptyState title="This photo entry is no longer available." />
          </Sheet>
        ))}
      {camera && (
        <CameraSheet
          guide={previews[photos[0]?.id]}
          onClose={() => setCamera(false)}
        />
      )}
      {pair.length === 2 && before && after && (
        <ComparisonSheet
          pair={pair}
          before={before}
          after={after}
          onClose={() => setSelected([])}
        />
      )}
    </section>
  );
}

function PhotoViewer({
  photo,
  url,
  onClose,
  newer,
  older,
}: {
  photo: Photo;
  url?: string | null;
  onClose: () => void;
  newer?: () => void;
  older?: () => void;
}) {
  const touch = useRef<{ x: number; y: number }>(null);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  function navigate(key: string) {
    if (key === "ArrowLeft") newer?.();
    if (key === "ArrowRight") older?.();
  }

  return (
    <Sheet
      title={`Photo from ${formatDate.format(photo.loggedAt)}`}
      onClose={onClose}
      mode="wide"
    >
      <div
        className="space-y-3"
        onKeyDown={(event) => {
          if (
            event.target instanceof HTMLInputElement ||
            !["ArrowLeft", "ArrowRight"].includes(event.key)
          )
            return;
          event.preventDefault();
          navigate(event.key);
        }}
      >
        <div
          className="photo-stage touch-pan-y"
          onTouchStart={(event) => {
            const point = event.touches[0];
            touch.current = { x: point.clientX, y: point.clientY };
          }}
          onTouchEnd={(event) => {
            const start = touch.current;
            touch.current = null;
            if (!start) return;
            const point = event.changedTouches[0];
            const dx = point.clientX - start.x;
            const dy = point.clientY - start.y;
            if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy))
              navigate(dx < 0 ? "ArrowRight" : "ArrowLeft");
          }}
        >
          {url ? (
            <img
              src={url}
              alt={`Progress photo from ${formatDate.format(photo.loggedAt)}`}
              className="mx-auto max-h-[56dvh] object-contain"
            />
          ) : url === null ? (
            <p className="text-muted p-6 text-center text-sm">
              This entry has no photo file on this device.
            </p>
          ) : (
            <Loading label="Loading photo…" />
          )}
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <button
            type="button"
            className="button button-subtle"
            disabled={!newer}
            onClick={newer}
          >
            <ChevronLeft size={16} aria-hidden="true" /> Newer
          </button>
          <button
            type="button"
            className="button button-subtle"
            disabled={!older}
            onClick={older}
          >
            Older <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
        <label className="field">
          Photo note
          <input
            className="control"
            value={photo.note}
            onChange={(event) => savePhotoNote(photo.id, event.target.value)}
          />
        </label>
        <button
          type="button"
          className="button button-danger"
          onClick={() => setDeleting(true)}
        >
          <Trash2 size={16} aria-hidden="true" /> Delete photo
        </button>
        {deleting && (
          <ConfirmSheet
            title="Delete this photo?"
            description="This removes the photo file and its note."
            action="Delete photo"
            busy={busy}
            onClose={() => {
              if (!busy) setDeleting(false);
            }}
            onConfirm={async () => {
              setBusy(true);
              try {
                await deletePhoto(photo.id);
                setDeleting(false);
                onClose();
              } catch {
                toast.error("Could not delete the photo.");
              } finally {
                setBusy(false);
              }
            }}
          />
        )}
      </div>
    </Sheet>
  );
}

function CameraSheet({
  guide,
  onClose,
}: {
  guide?: string | null;
  onClose: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [opacity, setOpacity] = useState(35);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let stream: MediaStream | undefined;
    async function start() {
      try {
        if (!navigator.mediaDevices?.getUserMedia)
          throw new Error(
            "Camera access requires HTTPS or localhost. You can still upload a photo.",
          );
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing },
          audio: false,
        });
        if (active && video.current) video.current.srcObject = stream;
        else stream.getTracks().forEach((track) => track.stop());
      } catch (error) {
        if (active)
          setError(
            error instanceof Error
              ? error.message
              : "Could not access the camera.",
          );
      }
    }
    void start();
    return () => {
      active = false;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [facing]);

  return (
    <Sheet
      title="Take a progress photo"
      onClose={() => {
        if (!busy) onClose();
      }}
      mode="wide"
    >
      <div className="space-y-3">
        <div className="photo-stage">
          <video
            key={facing}
            ref={video}
            className={`mx-auto max-h-[52dvh] w-full object-cover ${facing === "user" ? "-scale-x-100" : ""}`}
            muted
            autoPlay
            playsInline
            onLoadedData={() => setReady(true)}
          />
          {guide && (
            <img
              src={guide}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{ opacity: opacity / 100 }}
            />
          )}
        </div>
        {error ? (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        ) : (
          !ready && (
            <p role="status" className="text-muted text-sm">
              Waiting for the camera…
            </p>
          )
        )}
        {guide && (
          <label className="field">
            Pose guide opacity
            <input
              className="min-h-11 w-full"
              type="range"
              min={0}
              max={70}
              value={opacity}
              onChange={(event) => setOpacity(Number(event.target.value))}
            />
          </label>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="button button-subtle"
            disabled={busy}
            onClick={() => {
              setReady(false);
              setError("");
              setFacing((current) =>
                current === "user" ? "environment" : "user",
              );
            }}
          >
            <SwitchCamera size={17} aria-hidden="true" /> Switch camera
          </button>
          <button
            type="button"
            className="button"
            disabled={!ready || busy}
            onClick={async () => {
              if (!video.current) return;
              setBusy(true);
              try {
                await savePhoto(
                  await capturePhoto(video.current, facing === "user"),
                );
                toast.success("Photo saved");
                onClose();
              } catch {
                toast.error("Could not save the photo.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <Camera size={17} aria-hidden="true" />{" "}
            {busy ? "Saving…" : "Capture photo"}
          </button>
        </div>
      </div>
    </Sheet>
  );
}

function ComparisonSheet({
  pair,
  before,
  after,
  onClose,
}: {
  pair: Photo[];
  before: string;
  after: string;
  onClose: () => void;
}) {
  const [position, setPosition] = useState(50);
  const [busy, setBusy] = useState<"jpg" | "gif">();
  const oldDate = formatDate.format(pair[0].loggedAt);
  const newDate = formatDate.format(pair[1].loggedAt);
  async function exportFile(format: "jpg" | "gif") {
    setBusy(format);
    try {
      await exportComparison(before, after, oldDate, newDate, position, format);
    } catch {
      toast.error(`Could not export the ${format.toUpperCase()}.`);
    } finally {
      setBusy(undefined);
    }
  }
  return (
    <Sheet
      title="Compare progress photos"
      description={`${oldDate} and ${newDate}`}
      onClose={() => {
        if (!busy) onClose();
      }}
      mode="wide"
    >
      <div className="space-y-3">
        <div
          className="photo-stage touch-pan-y select-none"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            const { left, width } = event.currentTarget.getBoundingClientRect();
            setPosition(
              Math.max(
                0,
                Math.min(100, ((event.clientX - left) * 100) / width),
              ),
            );
          }}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            const { left, width } = event.currentTarget.getBoundingClientRect();
            setPosition(
              Math.max(
                0,
                Math.min(100, ((event.clientX - left) * 100) / width),
              ),
            );
          }}
        >
          <img
            src={after}
            alt={`After: ${newDate}`}
            draggable={false}
            className="block max-h-[55dvh] w-full object-fill"
          />
          <img
            src={before}
            alt={`Before: ${oldDate}`}
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-fill"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          />
          <span
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-white"
            style={{ left: `${position}%` }}
            aria-hidden="true"
          />
          <span className="absolute bottom-2 left-2 rounded bg-black/80 px-2 py-1 text-xs text-white">
            Before
          </span>
          <span className="absolute right-2 bottom-2 rounded bg-black/80 px-2 py-1 text-xs text-white">
            After
          </span>
        </div>
        <label className="field">
          Comparison slider
          <input
            className="min-h-11 w-full"
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="button"
            disabled={Boolean(busy)}
            onClick={() => void exportFile("jpg")}
          >
            <Share2 size={16} aria-hidden="true" />{" "}
            {busy === "jpg" ? "Preparing…" : "Share or save JPG"}
          </button>
          <button
            type="button"
            className="button button-subtle"
            disabled={Boolean(busy)}
            onClick={() => void exportFile("gif")}
          >
            <Film size={16} aria-hidden="true" />{" "}
            {busy === "gif" ? "Building GIF…" : "Share or save GIF"}
          </button>
        </div>
      </div>
    </Sheet>
  );
}

function jpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Image could not be saved.")),
      "image/jpeg",
      quality,
    ),
  );
}

function fittedCanvas(width: number, height: number, maxDim: number) {
  const scale = Math.min(1, maxDim / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");
  return { canvas, context };
}

export async function compressPhoto(file: File) {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    bitmap = await createImageBitmap(file);
  }
  try {
    const { canvas, context } = fittedCanvas(bitmap.width, bitmap.height, 1280);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await jpeg(canvas, 0.82);
  } finally {
    bitmap.close();
  }
}

export function capturePhoto(video: HTMLVideoElement, mirror: boolean) {
  if (!video.videoWidth || !video.videoHeight)
    throw new Error("Camera is still starting.");
  const { canvas, context } = fittedCanvas(
    video.videoWidth,
    video.videoHeight,
    1280,
  );
  if (mirror) {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  return jpeg(canvas, 0.82);
}

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

async function shareOrDownload(blob: Blob, name: string) {
  const file = new File([blob], name, { type: blob.type });
  const share = { files: [file] };
  if (navigator.share && navigator.canShare?.(share)) {
    try {
      await navigator.share(share);
      return;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function drawComparison(
  context: CanvasRenderingContext2D,
  before: HTMLImageElement,
  after: HTMLImageElement,
  position: number,
) {
  const { width, height } = context.canvas;
  const split = Math.round((position * width) / 100);
  context.drawImage(after, 0, 0, width, height);
  context.save();
  context.beginPath();
  context.rect(0, 0, split, height);
  context.clip();
  context.drawImage(before, 0, 0, width, height);
  context.restore();
  context.fillStyle = "#fff";
  context.fillRect(Math.max(0, Math.min(split - 1, width - 2)), 0, 2, height);
}

function dateStamp(
  context: CanvasRenderingContext2D,
  label: string,
  side: "left" | "right",
) {
  const { width, height } = context.canvas;
  context.font = "600 24px system-ui, sans-serif";
  const box = context.measureText(label).width + 20;
  const x = side === "left" ? 12 : Math.max(12, width - box - 12);
  context.fillStyle = "#000b";
  context.fillRect(x, height - 46, box, 34);
  context.fillStyle = "#fff";
  context.fillText(label, x + 10, height - 22);
}

export async function exportComparison(
  before: string,
  after: string,
  beforeLabel: string,
  afterLabel: string,
  position: number,
  format: "jpg" | "gif",
) {
  const [oldPhoto, newPhoto] = await Promise.all([
    loadImage(before),
    loadImage(after),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = format === "gif" ? 360 : Math.min(1080, newPhoto.naturalWidth);
  canvas.height = Math.max(
    1,
    Math.round((canvas.width * newPhoto.naturalHeight) / newPhoto.naturalWidth),
  );
  const context = canvas.getContext("2d", {
    willReadFrequently: format === "gif",
  });
  if (!context) throw new Error("Canvas is unavailable.");
  if (format === "jpg") {
    drawComparison(context, oldPhoto, newPhoto, position);
    dateStamp(context, beforeLabel, "left");
    dateStamp(context, afterLabel, "right");
    await shareOrDownload(await jpeg(canvas, 0.9), "before-after.jpg");
    return;
  }
  const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
  const gif = GIFEncoder();
  const frames = 16;
  for (let frame = 0; frame < frames; frame++) {
    drawComparison(context, oldPhoto, newPhoto, (frame * 100) / (frames - 1));
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const palette = quantize(pixels, 256);
    gif.writeFrame(applyPalette(pixels, palette), canvas.width, canvas.height, {
      palette,
      delay: frame === frames - 1 ? 800 : 70,
    });
  }
  gif.finish();
  await shareOrDownload(
    new Blob([gif.bytes()], { type: "image/gif" }),
    "before-after.gif",
  );
}

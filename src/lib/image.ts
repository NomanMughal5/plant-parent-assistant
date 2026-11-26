// Downscale a picked photo to a compact JPEG data URL (stored directly with the record).
export async function fileToDataUrl(file: File, max = 900, quality = 0.82): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("Photo processing is unavailable.");
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function imageQuality(dataUrl: string): Promise<{ ok: boolean; reason?: string }> {
  return new Promise((res) => {
    const i = new Image();
    i.onload = () => {
      if (i.width < 300 || i.height < 300) return res({ ok: false, reason: "Photo is small; move closer or use a sharper image." });
      const c = document.createElement("canvas");
      c.width = 64; c.height = 64;
      const ctx = c.getContext("2d");
      if (!ctx) return res({ ok: false, reason: "Photo processing is unavailable." });
      ctx.drawImage(i, 0, 0, 64, 64);
      const d = ctx.getImageData(0, 0, 64, 64).data;
      let sum = 0;
      for (let k = 0; k < d.length; k += 4) sum += ((d[k] ?? 0) + (d[k + 1] ?? 0) + (d[k + 2] ?? 0)) / 3;
      const avg = sum / (d.length / 4);
      if (avg < 35) return res({ ok: false, reason: "Photo looks too dark." });
      if (avg > 235) return res({ ok: false, reason: "Photo looks overexposed." });
      res({ ok: true });
    };
    i.onerror = () => res({ ok: false, reason: "This photo could not be opened." });
    i.src = dataUrl;
  });
}

/** Reads the cover picture baked into a .glb (its first embedded image), so one upload gives both model and cover. */
export async function extractGlbCover(file: File): Promise<File | null> {
  try {
    const buf = await file.arrayBuffer();
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546c67) return null; // "glTF"
    const jsonLen = dv.getUint32(12, true);
    const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jsonLen)));
    const img = json.images?.[0];
    if (!img || img.bufferView == null) return null;
    const view = json.bufferViews[img.bufferView];
    const binStart = 20 + jsonLen + 8; // skip the BIN chunk header
    const start = binStart + (view.byteOffset || 0);
    const type = img.mimeType === "image/png" ? "image/png" : "image/jpeg";
    const ext = type === "image/png" ? "png" : "jpg";
    return new File([buf.slice(start, start + view.byteLength)], `${file.name.replace(/\.glb$/i, "")}-cover.${ext}`, { type });
  } catch {
    return null;
  }
}

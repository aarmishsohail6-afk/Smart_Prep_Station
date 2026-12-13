"use client";

import { useCallback } from "react";
import { useProductFormStore } from "@/store/productForm";
import { Upload, X, Star, Video, Trash2, Box } from "lucide-react";

const isModelFile = (f: File) => /\.(glb|gltf|usdz)$/i.test(f.name) || f.type.startsWith("model/");

export default function MediaTab() {
  const { data, setData } = useProductFormStore();

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files);
      addFiles(files);
    },
    [data.mediaFiles]
  );

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    addFiles(files);
    e.target.value = "";
  }

  function addFiles(files: File[]) {
    const validFiles = files.filter(
      (f) => f.type.startsWith("image/") || f.type.startsWith("video/") || isModelFile(f)
    );
    const newPreviews = validFiles.map((f) =>
      isModelFile(f)
        ? "MODEL:" + f.name
        : f.type.startsWith("video/")
        ? "VIDEO:" + URL.createObjectURL(f)
        : URL.createObjectURL(f)
    );
    setData({
      mediaFiles: [...(data.mediaFiles || []), ...validFiles],
      mediaPreviewUrls: [...(data.mediaPreviewUrls || []), ...newPreviews],
    });
  }

  function removeNewFile(index: number) {
    const files = [...(data.mediaFiles || [])];
    const previews = [...(data.mediaPreviewUrls || [])];
    files.splice(index, 1);
    previews.splice(index, 1);
    setData({ mediaFiles: files, mediaPreviewUrls: previews });
  }

  function setMainNewImage(index: number) {
    const files = [...(data.mediaFiles || [])];
    const previews = [...(data.mediaPreviewUrls || [])];
    const [file] = files.splice(index, 1);
    const [preview] = previews.splice(index, 1);
    setData({ mediaFiles: [file, ...files], mediaPreviewUrls: [preview, ...previews] });
  }

  function removeExistingMedia(id: string) {
    setData({
      existingMedia: (data.existingMedia || []).filter((m) => m.id !== id),
      removedMediaIds: [...(data.removedMediaIds || []), id],
    });
  }

  function setMainExisting(id: string) {
    const updated = (data.existingMedia || []).map((m) => ({
      ...m,
      isMain: m.id === id,
    }));
    setData({ existingMedia: updated });
  }

  const isVideo = (url: string) => url.startsWith("VIDEO:");
  const isModel = (url: string) => url.startsWith("MODEL:");
  const getUrl = (url: string) => url.replace("VIDEO:", "");

  const totalCount =
    (data.existingMedia?.length || 0) + (data.mediaPreviewUrls?.length || 0);

  return (
    <div className="space-y-5">
      {/* Drop Zone */}
      <div
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-[rgba(201,198,214,0.14)] rounded-xl p-8 text-center hover:border-[#C8FF1F] transition-colors cursor-pointer"
        onClick={() => document.getElementById("media-input")?.click()}
      >
        <Upload className="w-10 h-10 text-[#C9C6D6] mx-auto mb-3" />
        <p className="text-[#C9C6D6] font-medium">
          Drag & drop images, videos or 3D models (.glb, .gltf, .usdz) here, or click to select
        </p>
        <p className="text-[#C9C6D6] text-sm mt-1">
          PNG, JPG, WEBP up to 10MB · MP4, MOV up to 50MB
        </p>
        <input
          id="media-input"
          type="file"
          multiple
          accept="image/*,video/*,.glb,.gltf,.usdz,model/gltf-binary,model/gltf+json"
          className="hidden"
          onChange={handleFileInput}
        />
      </div>

      {totalCount > 0 && (
        <p className="text-[#C9C6D6] text-sm">
          {totalCount} file{totalCount !== 1 ? "s" : ""} — first image is the main image
        </p>
      )}

      {/* Existing Media */}
      {data.existingMedia && data.existingMedia.length > 0 && (
        <div>
          <p className="text-xs text-[#C9C6D6] uppercase tracking-wider mb-2">Saved Media</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {data.existingMedia.map((media) => (
              <div
                key={media.id}
                className={`relative group rounded-xl overflow-hidden aspect-square border-2 transition-colors ${
                  media.isMain ? "border-[#C8FF1F]" : "border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)]"
                }`}
              >
                {media.type === "MODEL_3D" ? (
                  <div className="w-full h-full bg-[#1D2244] flex flex-col items-center justify-center gap-2">
                    <Box className="w-8 h-8 text-[#C8FF1F]" />
                    <p className="text-xs text-[#C9C6D6]">3D model</p>
                  </div>
                ) : media.type === "VIDEO" ? (
                  <div className="w-full h-full bg-[#1D2244] flex flex-col items-center justify-center gap-2">
                    <Video className="w-8 h-8 text-[#C9C6D6]" />
                    <p className="text-xs text-[#C9C6D6]">Video</p>
                  </div>
                ) : (
                  <img
                    src={media.url}
                    alt={media.alt}
                    className="w-full h-full object-cover"
                  />
                )}

                {media.isMain && (
                  <div className="absolute top-2 left-2 bg-[#C8FF1F] text-black text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Star className="w-3 h-3" /> Main
                  </div>
                )}

                <div className="absolute inset-0 bg-[#161A35]/75 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  {!media.isMain && media.type === "IMAGE" && (
                    <button
                      type="button"
                      onClick={() => setMainExisting(media.id)}
                      className="bg-[#C8FF1F] text-black text-xs font-bold px-2 py-1 rounded-lg"
                    >
                      Set Main
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeExistingMedia(media.id)}
                    className="bg-red-500 text-white p-1 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Files */}
      {data.mediaPreviewUrls && data.mediaPreviewUrls.length > 0 && (
        <div>
          {data.existingMedia && data.existingMedia.length > 0 && (
            <p className="text-xs text-[#C9C6D6] uppercase tracking-wider mb-2">New Uploads</p>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {data.mediaPreviewUrls.map((url, index) => (
              <div
                key={index}
                className={`relative group rounded-xl overflow-hidden aspect-square border-2 transition-colors ${
                  index === 0 &&
                  !isVideo(url) &&
                  (!data.existingMedia || data.existingMedia.length === 0)
                    ? "border-[#C8FF1F]"
                    : "border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)]"
                }`}
              >
                {isModel(url) ? (
                  <div className="w-full h-full bg-[#1D2244] flex flex-col items-center justify-center gap-2 px-2">
                    <Box className="w-8 h-8 text-[#C8FF1F]" />
                    <p className="text-xs text-[#C9C6D6] text-center break-all">3D · {url.replace("MODEL:", "")}</p>
                  </div>
                ) : isVideo(url) ? (
                  <div className="w-full h-full bg-[#1D2244] flex flex-col items-center justify-center gap-2">
                    <Video className="w-8 h-8 text-[#C9C6D6]" />
                    <p className="text-xs text-[#C9C6D6]">Video</p>
                  </div>
                ) : (
                  <img
                    src={getUrl(url)}
                    alt={`New ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                )}

                {index === 0 &&
                  !isVideo(url) &&
                  !isModel(url) &&
                  (!data.existingMedia || data.existingMedia.length === 0) && (
                    <div className="absolute top-2 left-2 bg-[#C8FF1F] text-black text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Star className="w-3 h-3" /> Main
                    </div>
                  )}

                {isVideo(url) && (
                  <div className="absolute top-2 left-2 bg-[#C9C6D6] text-[#161A35] text-xs font-bold px-2 py-0.5 rounded-full">
                    Video
                  </div>
                )}

                <div className="absolute inset-0 bg-[#161A35]/75 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  {index !== 0 && !isVideo(url) && !isModel(url) && !data.existingMedia?.length && (
                    <button
                      type="button"
                      onClick={() => setMainNewImage(index)}
                      className="bg-[#C8FF1F] text-black text-xs font-bold px-2 py-1 rounded-lg"
                    >
                      Set Main
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeNewFile(index)}
                    className="bg-red-500 text-white p-1 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
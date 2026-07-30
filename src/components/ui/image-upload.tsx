"use client";

import { useRef, useState } from "react";
import { UploadCloud, X } from "lucide-react";
import { fileToDataUrl, cn } from "@/lib/utils";
import toast from "react-hot-toast";

export function ImageUpload({
  value,
  onChange,
  label = "Upload image",
  className,
  aspect = "aspect-video",
}: {
  value: string;
  onChange: (dataUrl: string) => void;
  label?: string;
  className?: string;
  aspect?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Image must be under 4MB");
      return;
    }
    const url = await fileToDataUrl(file);
    onChange(url);
  };

  return (
    <div className={cn("w-full", className)}>
      {value ? (
        <div
          className={cn(
            "group relative flex items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--muted-bg)]",
            aspect
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Uploaded" className="h-full w-full object-contain" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
            aria-label="Remove image"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--muted-bg)] px-4 py-6 text-center transition-colors hover:border-[var(--primary)] hover:bg-[var(--accent)]",
            aspect,
            dragging && "border-[var(--primary)] bg-[var(--accent)]"
          )}
        >
          <UploadCloud className="h-6 w-6 text-[var(--muted)]" />
          <span className="text-xs font-medium text-[var(--muted)]">{label}</span>
          <span className="text-[10px] text-[var(--muted)]">PNG, JPG up to 4MB</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
}

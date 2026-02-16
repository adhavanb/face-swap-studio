import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Upload, X, Image as ImageIcon, Film } from "lucide-react";

interface UploadZoneProps {
  label: string;
  accept: string;
  file: File | null;
  onFileSelect: (file: File | null) => void;
  icon: "image" | "video";
  maxSizeMB: number;
}

const UploadZone: React.FC<UploadZoneProps> = ({
  label,
  accept,
  file,
  onFileSelect,
  icon,
  maxSizeMB,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFile = useCallback(
    (f: File) => {
      if (f.size > maxSizeMB * 1024 * 1024) {
        alert(`File too large. Max ${maxSizeMB}MB.`);
        return;
      }
      onFileSelect(f);
      if (f.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => setPreview(e.target?.result as string);
        reader.readAsDataURL(f);
      } else if (f.type.startsWith("video/")) {
        setPreview(URL.createObjectURL(f));
      }
    },
    [maxSizeMB, onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const clear = () => {
    onFileSelect(null);
    setPreview(null);
  };

  const Icon = icon === "video" ? Film : ImageIcon;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-secondary-foreground">{label}</label>
      {file && preview ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative rounded-lg overflow-hidden glass glow-cyan-sm"
        >
          {file.type.startsWith("image/") ? (
            <img src={preview} alt="Preview" className="w-full h-48 object-cover" />
          ) : (
            <video src={preview} className="w-full h-48 object-cover" controls />
          )}
          <button
            onClick={clear}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 hover:bg-destructive/80 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-0 inset-x-0 bg-background/70 backdrop-blur px-3 py-1.5 text-xs text-muted-foreground truncate">
            {file.name}
          </div>
        </motion.div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center gap-3 rounded-lg h-48 cursor-pointer transition-all duration-200 ${
            isDragging ? "upload-zone-active glow-cyan-sm" : "upload-zone-idle hover:border-primary/40"
          }`}
          onClick={() => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = accept;
            input.onchange = (e) => {
              const f = (e.target as HTMLInputElement).files?.[0];
              if (f) handleFile(f);
            };
            input.click();
          }}
        >
          <Icon className="w-8 h-8 text-muted-foreground" />
          <div className="text-sm text-muted-foreground text-center">
            <span className="text-primary font-medium">Click to upload</span> or drag & drop
          </div>
          <div className="text-xs text-muted-foreground/60">
            Max {maxSizeMB}MB • {accept.replace(/\./g, "").toUpperCase()}
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadZone;

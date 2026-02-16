import React from "react";
import { motion } from "framer-motion";
import { Image, Film } from "lucide-react";

type Mode = "image" | "video";

interface ModeSelectorProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ mode, onModeChange }) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-secondary-foreground">Swap Mode</label>
      <div className="relative flex rounded-lg bg-muted p-1 gap-1">
        {(["image", "video"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => onModeChange(m)}
            className="relative flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-colors z-10"
          >
            {mode === m && (
              <motion.div
                layoutId="mode-bg"
                className="absolute inset-0 rounded-md bg-primary glow-cyan-sm"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span className={`relative z-10 flex items-center gap-2 ${mode === m ? "text-primary-foreground" : "text-muted-foreground"}`}>
              {m === "image" ? <Image className="w-4 h-4" /> : <Film className="w-4 h-4" />}
              Image → {m === "image" ? "Image" : "Video"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ModeSelector;

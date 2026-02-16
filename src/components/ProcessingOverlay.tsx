import React from "react";
import { motion } from "framer-motion";

interface ProcessingOverlayProps {
  isProcessing: boolean;
  progress: number;
}

const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({ isProcessing, progress }) => {
  if (!isProcessing) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center gap-6 py-8"
    >
      {/* Animated face icon */}
      <div className="relative w-20 h-20">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary border-r-primary/50 glow-cyan"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-2 rounded-full border-2 border-transparent border-b-accent border-l-accent/50"
        />
        <div className="absolute inset-4 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="text-2xl">🔄</span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <p className="text-sm font-medium text-foreground">Processing face swap...</p>
        <p className="text-xs text-muted-foreground">This may take a moment</p>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-xs">
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <p className="text-xs text-muted-foreground text-center mt-1">{progress}%</p>
      </div>
    </motion.div>
  );
};

export default ProcessingOverlay;

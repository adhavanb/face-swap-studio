import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Zap, AlertTriangle, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import heroBg from "@/assets/hero-bg.jpg";
import UploadZone from "@/components/UploadZone";
import ModeSelector from "@/components/ModeSelector";
import ResultPreview from "@/components/ResultPreview";
import ProcessingOverlay from "@/components/ProcessingOverlay";

const API_BASE = "http://localhost:8000";

const Index = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [targetFile, setTargetFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"image" | "video">("image");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSwap = useCallback(async () => {
    if (!sourceFile || !targetFile) return;
    setError(null);
    setResultUrl(null);
    setIsProcessing(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((p) => Math.min(p + Math.random() * 15, 90));
    }, 500);

    try {
      const formData = new FormData();
      formData.append("source_image", sourceFile);

      const endpoint = mode === "image" ? "/swap-image" : "/swap-video";
      formData.append(mode === "image" ? "target_image" : "target_video", targetFile);

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Server error" }));
        throw new Error(err.detail || "Processing failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setProgress(100);
      setResultUrl(url);
    } catch (err: any) {
      setError(err.message || "Failed to connect to backend. Make sure the FastAPI server is running.");
    } finally {
      clearInterval(interval);
      setIsProcessing(false);
    }
  }, [sourceFile, targetFile, mode]);

  const canGenerate = sourceFile && targetFile && !isProcessing;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative h-48 md:h-64 overflow-hidden">
        <img src={heroBg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-bold glow-text text-primary tracking-tight"
          >
            FACE SWAP PRO
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-sm md:text-base text-muted-foreground mt-2"
          >
            AI-powered face swapping for images & videos
          </motion.p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 -mt-4 pb-20 space-y-6">
        {/* Consent Warning */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm"
        >
          <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <p className="text-destructive/90">
            <strong>Use responsibly.</strong> Only use with explicit consent from all persons involved. Misuse may violate laws.
          </p>
        </motion.div>

        {/* Upload Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-xl p-5 space-y-5 gradient-border"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <UploadZone
              label="Source Face"
              accept=".jpg,.jpeg,.png"
              file={sourceFile}
              onFileSelect={setSourceFile}
              icon="image"
              maxSizeMB={10}
            />
            <UploadZone
              label={mode === "image" ? "Target Image" : "Target Video"}
              accept={mode === "image" ? ".jpg,.jpeg,.png" : ".mp4"}
              file={targetFile}
              onFileSelect={setTargetFile}
              icon={mode === "image" ? "image" : "video"}
              maxSizeMB={mode === "image" ? 10 : 50}
            />
          </div>

          <ModeSelector mode={mode} onModeChange={(m) => { setMode(m); setTargetFile(null); setResultUrl(null); }} />

          <button
            onClick={handleSwap}
            disabled={!canGenerate}
            className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-lg font-semibold text-sm transition-all duration-200 ${
              canGenerate
                ? "bg-primary text-primary-foreground glow-cyan hover:brightness-110 active:scale-[0.98]"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            }`}
          >
            <Zap className="w-5 h-5" />
            Generate Face Swap
          </button>
        </motion.div>

        {/* Processing */}
        {isProcessing && <ProcessingOverlay isProcessing={isProcessing} progress={progress} />}

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive"
          >
            <p className="font-medium mb-1">Error</p>
            <p>{error}</p>
          </motion.div>
        )}

        {/* Result */}
        <ResultPreview resultUrl={resultUrl} isVideo={mode === "video"} />

        {/* Backend Setup Link */}
        <div className="text-center pt-4">
          <Link
            to="/setup"
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            <Terminal className="w-4 h-4" />
            Backend Setup Instructions
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Index;

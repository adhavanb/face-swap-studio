import React from "react";
import { motion } from "framer-motion";
import { Download, CheckCircle2 } from "lucide-react";

interface ResultPreviewProps {
  resultUrl: string | null;
  isVideo: boolean;
}

const ResultPreview: React.FC<ResultPreviewProps> = ({ resultUrl, isVideo }) => {
  if (!resultUrl) return null;

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = isVideo ? "face-swap-result.mp4" : "face-swap-result.png";
    a.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center gap-2 text-neon-green">
        <CheckCircle2 className="w-5 h-5" />
        <span className="text-sm font-medium">Face swap complete!</span>
      </div>

      <div className="rounded-lg overflow-hidden glass glow-cyan gradient-border">
        {isVideo ? (
          <video src={resultUrl} className="w-full max-h-[400px] object-contain bg-background" controls autoPlay />
        ) : (
          <img src={resultUrl} alt="Result" className="w-full max-h-[400px] object-contain bg-background" />
        )}
      </div>

      <button
        onClick={handleDownload}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-neon-green/10 border border-neon-green/30 text-neon-green hover:bg-neon-green/20 transition-colors font-medium"
      >
        <Download className="w-5 h-5" />
        Download Result
      </button>
    </motion.div>
  );
};

export default ResultPreview;

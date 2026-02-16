import React from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Copy, Check } from "lucide-react";
import { Link } from "react-router-dom";

const codeBlocks = {
  requirements: `fastapi
uvicorn
opencv-python
insightface
onnxruntime
numpy
moviepy
ffmpeg-python
gfpgan
python-multipart
pillow`,

  mainPy: `from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from image_swap import swap_image_faces
from video_swap import swap_video_faces
import tempfile, os, shutil

app = FastAPI(title="Face Swap API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

ALLOWED_IMG = {"image/jpeg", "image/png"}
ALLOWED_VID = {"video/mp4"}

@app.post("/swap-image")
async def swap_image(
    source_image: UploadFile = File(...),
    target_image: UploadFile = File(...)
):
    if source_image.content_type not in ALLOWED_IMG:
        raise HTTPException(400, "Source must be JPG/PNG")
    if target_image.content_type not in ALLOWED_IMG:
        raise HTTPException(400, "Target must be JPG/PNG")
    if source_image.size > 10 * 1024 * 1024:
        raise HTTPException(400, "Source image too large (max 10MB)")
    if target_image.size > 10 * 1024 * 1024:
        raise HTTPException(400, "Target image too large (max 10MB)")

    tmp = tempfile.mkdtemp()
    try:
        src_path = os.path.join(tmp, "source.png")
        tgt_path = os.path.join(tmp, "target.png")
        out_path = os.path.join(tmp, "result.png")

        with open(src_path, "wb") as f:
            f.write(await source_image.read())
        with open(tgt_path, "wb") as f:
            f.write(await target_image.read())

        swap_image_faces(src_path, tgt_path, out_path)
        return FileResponse(out_path, media_type="image/png",
                          filename="face-swap-result.png")
    except Exception as e:
        raise HTTPException(500, str(e))
    finally:
        # Cleanup happens after response is sent
        pass

@app.post("/swap-video")
async def swap_video(
    source_image: UploadFile = File(...),
    target_video: UploadFile = File(...)
):
    if source_image.content_type not in ALLOWED_IMG:
        raise HTTPException(400, "Source must be JPG/PNG")
    if target_video.content_type not in ALLOWED_VID:
        raise HTTPException(400, "Target must be MP4")
    if target_video.size > 50 * 1024 * 1024:
        raise HTTPException(400, "Video too large (max 50MB)")

    tmp = tempfile.mkdtemp()
    try:
        src_path = os.path.join(tmp, "source.png")
        vid_path = os.path.join(tmp, "target.mp4")
        out_path = os.path.join(tmp, "result.mp4")

        with open(src_path, "wb") as f:
            f.write(await source_image.read())
        with open(vid_path, "wb") as f:
            f.write(await target_video.read())

        swap_video_faces(src_path, vid_path, out_path)
        return FileResponse(out_path, media_type="video/mp4",
                          filename="face-swap-result.mp4")
    except Exception as e:
        raise HTTPException(500, str(e))`,

  imageSwapPy: `import cv2
import numpy as np
import insightface
from insightface.app import FaceAnalysis

app = FaceAnalysis(name="buffalo_l")
app.prepare(ctx_id=0, det_size=(640, 640))

swapper = insightface.model_zoo.get_model(
    "inswapper_128.onnx", download=True
)

def swap_image_faces(source_path: str, target_path: str, output_path: str):
    source_img = cv2.imread(source_path)
    target_img = cv2.imread(target_path)

    if source_img is None or target_img is None:
        raise ValueError("Could not read images")

    source_faces = app.get(source_img)
    target_faces = app.get(target_img)

    if len(source_faces) == 0:
        raise ValueError("No face detected in source image")
    if len(target_faces) == 0:
        raise ValueError("No face detected in target image")
    if len(source_faces) > 1:
        raise ValueError("Multiple faces in source — use a single face")

    source_face = source_faces[0]
    result = target_img.copy()

    for face in target_faces:
        result = swapper.get(result, face, source_face, paste_back=True)

    cv2.imwrite(output_path, result)
    return output_path`,

  videoSwapPy: `import cv2
import numpy as np
import insightface
from insightface.app import FaceAnalysis
from moviepy.editor import VideoFileClip

app = FaceAnalysis(name="buffalo_l")
app.prepare(ctx_id=0, det_size=(640, 640))

swapper = insightface.model_zoo.get_model(
    "inswapper_128.onnx", download=True
)

def swap_video_faces(source_path: str, video_path: str, output_path: str):
    source_img = cv2.imread(source_path)
    source_faces = app.get(source_img)

    if len(source_faces) == 0:
        raise ValueError("No face detected in source image")

    source_face = source_faces[0]
    clip = VideoFileClip(video_path)
    fps = clip.fps

    cap = cv2.VideoCapture(video_path)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    temp_video = output_path.replace(".mp4", "_noaudio.mp4")
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    out = cv2.VideoWriter(temp_video, fourcc, fps, (width, height))

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        faces = app.get(frame)
        for face in faces:
            frame = swapper.get(frame, face, source_face, paste_back=True)
        out.write(frame)

    cap.release()
    out.release()

    # Re-add audio
    from moviepy.editor import VideoFileClip as VFC
    swapped = VFC(temp_video)
    if clip.audio:
        swapped = swapped.set_audio(clip.audio)
    swapped.write_videofile(output_path, codec="libx264", audio_codec="aac")

    import os
    os.remove(temp_video)
    return output_path`,
};

const CopyBlock = ({ code, title }: { code: string; title: string }) => {
  const [copied, setCopied] = React.useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-primary">{title}</h3>
        <button onClick={copy} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="p-4 rounded-lg bg-muted/50 border border-border text-xs overflow-x-auto font-mono text-foreground/80 whitespace-pre-wrap">
        {code}
      </pre>
    </div>
  );
};

const Setup = () => {
  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to App
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Backend Setup</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Run the FastAPI backend locally to enable face swapping.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-6">
          <div className="glass rounded-xl p-5 space-y-4 gradient-border">
            <h2 className="text-lg font-semibold text-foreground">1. Project Structure</h2>
            <pre className="p-3 rounded-lg bg-muted/50 border border-border text-xs font-mono text-foreground/80">
{`backend/
  main.py
  image_swap.py
  video_swap.py
  requirements.txt`}
            </pre>
          </div>

          <div className="glass rounded-xl p-5 space-y-4 gradient-border">
            <h2 className="text-lg font-semibold text-foreground">2. Files</h2>
            <CopyBlock title="requirements.txt" code={codeBlocks.requirements} />
            <CopyBlock title="main.py" code={codeBlocks.mainPy} />
            <CopyBlock title="image_swap.py" code={codeBlocks.imageSwapPy} />
            <CopyBlock title="video_swap.py" code={codeBlocks.videoSwapPy} />
          </div>

          <div className="glass rounded-xl p-5 space-y-4 gradient-border">
            <h2 className="text-lg font-semibold text-foreground">3. Run</h2>
            <pre className="p-3 rounded-lg bg-muted/50 border border-border text-xs font-mono text-foreground/80">
{`cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000`}
            </pre>
            <p className="text-xs text-muted-foreground">
              The frontend connects to <code className="text-primary">http://localhost:8000</code>. Make sure CORS is enabled (included in main.py).
            </p>
          </div>

          <div className="glass rounded-xl p-5 space-y-3 gradient-border">
            <h2 className="text-lg font-semibold text-foreground">4. Model Download</h2>
            <p className="text-sm text-muted-foreground">
              On first run, InsightFace will auto-download the <code className="text-primary">buffalo_l</code> model and <code className="text-primary">inswapper_128.onnx</code>. Ensure you have internet access and ~1GB free space.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Setup;

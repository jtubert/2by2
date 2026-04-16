"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

const BLEND_MODES: { value: GlobalCompositeOperation; label: string }[] = [
  { value: "lighten", label: "Lighten" },
  { value: "darken", label: "Darken" },
  { value: "screen", label: "Screen" },
  { value: "multiply", label: "Multiply" },
  { value: "overlay", label: "Overlay" },
  { value: "soft-light", label: "Soft Light" },
  { value: "hard-light", label: "Hard Light" },
  { value: "color-dodge", label: "Color Dodge" },
  { value: "color-burn", label: "Color Burn" },
];

function CameraContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const completeId = searchParams.get("completeId");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [halfImageUrl, setHalfImageUrl] = useState<string>("");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [blendedResult, setBlendedResult] = useState<string | null>(null);
  const [blendMode, setBlendMode] = useState<GlobalCompositeOperation>("lighten");
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [cameraActive, setCameraActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [phase, setPhase] = useState<"capture" | "preview" | "uploading" | "done">("capture");

  // Load half image if completing a photo
  useEffect(() => {
    if (completeId) {
      fetch(`/api/photos/${completeId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.imageHalfUrl) setHalfImageUrl(data.imageHalfUrl);
        });
    }
  }, [completeId]);

  // Start camera
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [facingMode]);

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 640 }, height: { ideal: 640 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch {
      setCameraActive(false);
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }

  // Capture from camera
  function captureFromCamera() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const size = 640;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const cropSize = Math.min(vw, vh);
    ctx.drawImage(video, (vw - cropSize) / 2, (vh - cropSize) / 2, cropSize, cropSize, 0, 0, size, size);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setCapturedImage(dataUrl);
    stopCamera();
    setPhase("preview");

    if (completeId && halfImageUrl) {
      blendImages(halfImageUrl, dataUrl, blendMode);
    }
  }

  // Handle file selection
  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = canvasRef.current!;
        const size = 640;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d")!;
        const cropSize = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - cropSize) / 2, (img.height - cropSize) / 2, cropSize, cropSize, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        setCapturedImage(dataUrl);
        stopCamera();
        setPhase("preview");

        if (completeId && halfImageUrl) {
          blendImages(halfImageUrl, dataUrl, blendMode);
        }
      };
      img.src = ev.target!.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  // Real double-exposure blending
  const blendImages = useCallback((baseUrl: string, newDataUrl: string, mode: GlobalCompositeOperation) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const size = 640;
    canvas.width = size;
    canvas.height = size;

    const baseImg = new window.Image();
    baseImg.crossOrigin = "anonymous";
    baseImg.onload = () => {
      // Draw base (half) image
      const cs1 = Math.min(baseImg.width, baseImg.height);
      ctx.drawImage(baseImg, (baseImg.width - cs1) / 2, (baseImg.height - cs1) / 2, cs1, cs1, 0, 0, size, size);

      // Draw new image with blend mode
      const newImg = new window.Image();
      newImg.onload = () => {
        ctx.globalCompositeOperation = mode;
        const cs2 = Math.min(newImg.width, newImg.height);
        ctx.drawImage(newImg, (newImg.width - cs2) / 2, (newImg.height - cs2) / 2, cs2, cs2, 0, 0, size, size);
        ctx.globalCompositeOperation = "source-over";
        setBlendedResult(canvas.toDataURL("image/jpeg", 0.9));
      };
      newImg.src = newDataUrl;
    };
    baseImg.src = baseUrl;
  }, []);

  // Re-blend when blend mode changes
  useEffect(() => {
    if (capturedImage && completeId && halfImageUrl && phase === "preview") {
      blendImages(halfImageUrl, capturedImage, blendMode);
    }
  }, [blendMode, capturedImage, completeId, halfImageUrl, phase, blendImages]);

  // Upload
  async function handleUpload() {
    const imageToUpload = blendedResult || capturedImage;
    if (!imageToUpload) return;

    setPhase("uploading");
    setUploading(true);

    // Convert data URL to blob
    const response = await fetch(imageToUpload);
    const blob = await response.blob();

    const formData = new FormData();
    formData.append("image", blob, "photo.jpg");
    if (completeId) formData.append("existingPhotoId", completeId);
    formData.append("filter", blendMode);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress((p) => Math.min(p + 10, 90));
    }, 200);

    const res = await fetch("/api/photos/upload", {
      method: "POST",
      body: formData,
    });

    clearInterval(progressInterval);
    setUploadProgress(100);

    if (res.ok) {
      const photo = await res.json();
      setPhase("done");
      setTimeout(() => {
        router.push(`/photo/${photo.id}`);
      }, 500);
    } else {
      setUploading(false);
      setPhase("preview");
      alert("Upload failed. Please try again.");
    }
  }

  function handleRetake() {
    setCapturedImage(null);
    setBlendedResult(null);
    setPhase("capture");
    startCamera();
  }

  const displayImage = blendedResult || capturedImage;

  return (
    <div className="fixed inset-0 bg-gray-900 z-[1000] flex flex-col items-center">
      <div className="w-full max-w-[430px] h-full flex flex-col">
        {/* Top bar */}
        <div className="flex justify-between p-3 z-10">
          <button
            onClick={() => phase === "preview" ? handleRetake() : router.back()}
            className="w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center text-xl"
          >
            {phase === "preview" ? "←" : "×"}
          </button>
          {phase === "capture" && (
            <button
              onClick={() => setFacingMode(f => f === "environment" ? "user" : "environment")}
              className="w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center text-xl"
            >
              🔄
            </button>
          )}
        </div>

        {/* Preview area */}
        <div className="flex-1 flex items-center justify-center relative overflow-hidden bg-black">
          {phase === "capture" ? (
            cameraActive ? (
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            ) : (
              <div className="text-gray-400 text-center p-8">
                <p className="text-lg mb-2">Camera not available</p>
                <p className="text-sm">Use the Library button to select a photo</p>
              </div>
            )
          ) : (
            displayImage && <img src={displayImage} alt="Preview" className="w-full h-full object-contain" />
          )}
          {phase === "uploading" && (
            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center">
              <div className="w-48 h-1 bg-gray-700 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-pink-500 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
              <p className="text-gray-400 text-sm">Uploading...</p>
            </div>
          )}
          {phase === "done" && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-5xl">✓</span>
            </div>
          )}
        </div>

        {/* Blend mode picker (only when completing a photo) */}
        {completeId && phase === "preview" && (
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-black/50">
            <span className="text-white text-sm font-medium">Blend:</span>
            <select
              value={blendMode}
              onChange={(e) => setBlendMode(e.target.value as GlobalCompositeOperation)}
              className="flex-1 px-2.5 py-1.5 rounded-md bg-white/15 text-white border border-white/20 text-sm"
            >
              {BLEND_MODES.map((m) => (
                <option key={m.value} value={m.value} className="bg-gray-900">
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Bottom bar */}
        <div className="flex items-center justify-around p-4">
          {phase === "capture" && (
            <>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center gap-1 text-white text-xs px-4 py-2"
              >
                <span className="text-2xl">🖼</span>
                <span>Library</span>
              </button>
              <button
                onClick={captureFromCamera}
                className="w-16 h-16 rounded-full bg-white border-4 border-gray-400 active:scale-90 transition-transform"
              />
              <div className="w-16" />
            </>
          )}
          {phase === "preview" && (
            <>
              <button onClick={handleRetake} className="text-white text-sm px-4 py-2">
                Retake
              </button>
              <button
                onClick={handleUpload}
                className="w-16 h-16 rounded-full bg-emerald-500 border-4 border-emerald-400 flex items-center justify-center text-white text-2xl active:scale-90 transition-transform"
              >
                ↑
              </button>
              <div className="w-16" />
            </>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      </div>
    </div>
  );
}

export default function CameraPage() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-gray-900 z-[1000]" />}>
      <CameraContent />
    </Suspense>
  );
}

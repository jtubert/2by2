"use client";
import { useRef, useEffect, useState, useCallback } from "react";

interface DoubleExposureCanvasProps {
  halfImageUrl: string;
  newImageSrc: string | null; // data URL or object URL of captured/selected image
  blendMode: GlobalCompositeOperation;
  onResult: (dataUrl: string) => void;
  width?: number;
  height?: number;
}

const BLEND_MODES: { value: GlobalCompositeOperation; label: string }[] = [
  { value: "lighten", label: "Lighten" },
  { value: "darken", label: "Darken" },
  { value: "color-dodge", label: "Color Dodge" },
  { value: "color-burn", label: "Color Burn" },
  { value: "soft-light", label: "Soft Light" },
  { value: "hard-light", label: "Hard Light" },
  { value: "multiply", label: "Multiply" },
  { value: "screen", label: "Screen" },
  { value: "overlay", label: "Overlay" },
];

export { BLEND_MODES };

export default function DoubleExposureCanvas({
  halfImageUrl,
  newImageSrc,
  blendMode,
  onResult,
  width = 640,
  height = 640,
}: DoubleExposureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [halfImage, setHalfImage] = useState<HTMLImageElement | null>(null);
  const [newImage, setNewImage] = useState<HTMLImageElement | null>(null);

  // Load the half image
  useEffect(() => {
    if (!halfImageUrl) return;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => setHalfImage(img);
    img.src = halfImageUrl;
  }, [halfImageUrl]);

  // Load the new image
  useEffect(() => {
    if (!newImageSrc) {
      setNewImage(null);
      return;
    }
    const img = new window.Image();
    img.onload = () => setNewImage(img);
    img.src = newImageSrc;
  }, [newImageSrc]);

  // Composite both images
  const composite = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !halfImage || !newImage) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    // Draw the half image as base
    ctx.globalCompositeOperation = "source-over";
    drawCentered(ctx, halfImage, width, height);

    // Draw new image with blend mode
    ctx.globalCompositeOperation = blendMode;
    drawCentered(ctx, newImage, width, height);

    // Reset
    ctx.globalCompositeOperation = "source-over";

    // Return result
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    onResult(dataUrl);
  }, [halfImage, newImage, blendMode, width, height, onResult]);

  useEffect(() => {
    composite();
  }, [composite]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="w-full h-full object-contain"
    />
  );
}

function drawCentered(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number
) {
  const cropSize = Math.min(img.width, img.height);
  const sx = (img.width - cropSize) / 2;
  const sy = (img.height - cropSize) / 2;
  ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, w, h);
}

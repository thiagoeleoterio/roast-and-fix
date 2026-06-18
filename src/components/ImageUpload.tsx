"use client";

import { useRef, useState } from "react";

interface ImageUploadProps {
  onImageSelect: (base64: string, mimeType: string) => void;
  lang: "pt" | "en";
}

function isMobile(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

export default function ImageUpload({ onImageSelect, lang }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert(lang === "pt" ? "Selecione uma imagem (JPG, PNG ou WEBP)." : "Select an image (JPG, PNG or WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert(lang === "pt" ? "Imagem muito grande. Máximo 5MB." : "Image too large. Max 5MB.");
      return;
    }

    const canvas = document.createElement("canvas");
    const img = new Image();

    img.onload = () => {
      let { width, height } = img;
      const MAX = 1024;

      if (width > MAX || height > MAX) {
        if (width > height) {
          height = Math.round((height / width) * MAX);
          width = MAX;
        } else {
          width = Math.round((width / height) * MAX);
          height = MAX;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, width, height);

      const compressed = canvas.toDataURL("image/jpeg", 0.85);
      setPreview(compressed);
      onImageSelect(compressed, "image/jpeg");
    };

    img.src = URL.createObjectURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const startCamera = async () => {
    if (isMobile()) {
      cameraInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1024 }, height: { ideal: 1024 } },
      });
      streamRef.current = stream;
      setCameraActive(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
    } catch {
      alert(lang === "pt" ? "Não foi possível acessar a câmera." : "Could not access camera.");
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(video, 0, 0);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setPreview(dataUrl);
    onImageSelect(dataUrl, "image/jpeg");
    stopCamera();
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  if (cameraActive) {
    return (
      <div className="w-full">
        <div className="relative rounded-2xl overflow-hidden bg-black border-2 border-red-500">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full max-h-[400px] object-contain bg-black"
          />
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
            <button
              onClick={capturePhoto}
              className="bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-8 rounded-xl transition-all duration-200 shadow-lg flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {lang === "pt" ? "Capturar" : "Capture"}
            </button>
            <button
              onClick={stopCamera}
              className="bg-zinc-700 hover:bg-zinc-600 text-white font-bold py-3 px-8 rounded-xl transition-all duration-200"
            >
              {lang === "pt" ? "Cancelar" : "Cancel"}
            </button>
          </div>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  return (
    <div className="w-full">
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="user"
        onChange={handleChange}
        className="hidden"
      />

      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`
          relative cursor-pointer rounded-2xl border-2 border-dashed p-8
          transition-all duration-300 flex flex-col items-center gap-4
          ${
            isDragging
              ? "border-red-500 bg-red-500/10"
              : "border-zinc-700 bg-zinc-900 hover:border-zinc-500 hover:bg-zinc-800"
          }
        `}
      >
        {preview ? (
          <div className="relative">
            <div className="w-32 h-32 rounded-full overflow-hidden ring-4 ring-red-500/50">
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
              ✓
            </div>
          </div>
        ) : (
          <div className="w-20 h-20 rounded-full bg-zinc-800 flex items-center justify-center">
            <svg className="w-10 h-10 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
        )}

        <div className="text-center">
          <p className="text-zinc-300 font-medium">
            {preview
              ? lang === "pt"
                ? "Clique para trocar a foto"
                : "Click to change photo"
              : lang === "pt"
                ? "Arraste sua foto aqui"
                : "Drag your photo here"}
          </p>
          <p className="text-zinc-500 text-sm mt-1">
            {preview
              ? lang === "pt"
                ? "ou arraste outra imagem"
                : "or drag another image"
              : lang === "pt"
                ? "ou clique para selecionar"
                : "or click to select"}
          </p>
          <p className="text-zinc-600 text-xs mt-2">
            JPG, PNG {lang === "pt" ? "ou" : "or"} WEBP • {lang === "pt" ? "Máximo" : "Max"} 5MB
          </p>
        </div>
      </div>

      <div className="mt-3 flex justify-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            startCamera();
          }}
          className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium py-2.5 px-5 rounded-xl transition-all duration-200 text-sm border border-zinc-700 hover:border-zinc-500"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
          </svg>
          {lang === "pt" ? "Tirar Foto com a Câmera" : "Take Photo with Camera"}
        </button>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { SlideshowImage } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Trash2, Image as ImageIcon, RotateCcw } from "lucide-react";

interface SlideshowBackgroundProps {
  images: SlideshowImage[];
  onUpload: (base64: string, title: string) => Promise<void>;
  onDeleteImage: (id: string) => Promise<void>;
  onResetImages: () => Promise<void>;
}

export default function SlideshowBackground({
  images,
  onUpload,
  onDeleteImage,
  onResetImages
}: SlideshowBackgroundProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [showConfig, setShowConfig] = useState(false);

  useEffect(() => {
    if (images.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 8000); // changes every 8 seconds for calm, pleasant effect
    return () => clearInterval(interval);
  }, [images]);

  // Adjust index if images length changes
  useEffect(() => {
    if (currentIndex >= images.length && images.length > 0) {
      setCurrentIndex(0);
    }
  }, [images, currentIndex]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // limit size to 4MB for fast communication and safety
    if (file.size > 4 * 1024 * 1024) {
      alert("L'image est trop volumineuse (maximum 4 Mo)");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      await onUpload(base64String, uploadTitle || file.name.split(".")[0]);
      setUploadTitle("");
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const currentImage = images[currentIndex] || {
    url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80",
    title: "On-Call Control Center"
  };

  return (
    <div className="fixed inset-0 w-full h-full z-0 overflow-hidden select-none pointer-events-none">
      {/* Background Images with AnimatePresence */}
      <AnimatePresence mode="wait">
        <motion.div
          key={((currentImage as any).id || "default") + "-" + currentIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 0.35, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full bg-cover bg-center"
          style={{ backgroundImage: `url(${currentImage.url})` }}
        />
      </AnimatePresence>

      {/* Grid overlay for a high tech, high contrast digital screen vibe */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent to-slate-950/90 z-2 bg-slate-950/70" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(18,24,38,0.1)_1px,transparent_1px)] bg-[size:32px_32px] opacity-40 z-3" />

      {/* Floating Widget to manage Diaporama backgrounds (Pointer events enabled here!) */}
      <div className="absolute bottom-6 right-6 z-40 pointer-events-auto">
        <div className="flex flex-col items-end gap-2">
          {showConfig && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="bg-slate-900/95 border border-slate-800 text-slate-100 rounded-xl p-4 w-80 shadow-2xl backdrop-blur-md text-sm"
              id="diaporama-manager-panel"
            >
              <div className="flex justify-between items-center mb-3">
                <span className="font-semibold text-sky-400 font-sans tracking-wide">Diaporama d'arrière-plan</span>
                <span className="text-xs text-slate-400">({images.length} images)</span>
              </div>

              {/* Upload field */}
              <div className="mb-4 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Uploader une image du thème :
                </label>
                <input
                  type="text"
                  placeholder="Ex: Astreinte Nuit, Bureau..."
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full text-xs px-2 py-1 bg-slate-900 border border-slate-705 rounded-md text-slate-200 placeholder-slate-500 mb-2 focus:outline-hidden focus:border-sky-500"
                />
                <input
                  type="file"
                  id="image-file-upload-input"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  className="hidden"
                />
                <label
                  htmlFor="image-file-upload-input"
                  className="flex items-center justify-center gap-2 cursor-pointer w-full text-xs font-semibold py-1.5 px-3 rounded-md border border-dashed border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 active:scale-98 transition text-sky-400"
                >
                  <ImageIcon size={14} />
                  {isUploading ? "Upload en cours..." : "Choisir un fichier"}
                </label>
              </div>

              {/* Current rotation checklist */}
              <div className="max-h-40 overflow-y-auto space-y-2 pr-1 mb-2">
                {images.map((img, idx) => (
                  <div
                    key={img.id}
                    className={`flex items-center justify-between p-1.5 rounded-md text-xs transition ${
                      idx === currentIndex ? "bg-sky-500/15 border border-sky-500/30 text-sky-300" : "bg-slate-950/40 text-slate-300"
                    }`}
                  >
                    <span className="truncate pr-2 font-medium max-w-[180px]">{img.title}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {images.length > 1 && (
                        <button
                          onClick={() => onDeleteImage(img.id)}
                          title="Supprimer cette image"
                          className="text-slate-400 hover:text-rose-400 p-1 rounded-sm hover:bg-rose-500/10 transition cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between mt-3 pt-2 border-t border-slate-800">
                <button
                  onClick={onResetImages}
                  className="flex items-center gap-1 text-slate-400 hover:text-sky-400 text-xs transition px-1 py-0.5"
                  title="Rétablir les images d'origine"
                >
                  <RotateCcw size={12} /> Rétablir par défaut
                </button>
              </div>
            </motion.div>
          )}

          <button
            onClick={() => setShowConfig(!showConfig)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 rounded-full text-xs text-slate-200 hover:text-sky-300 shadow-xl backdrop-blur-md cursor-pointer select-none transition shrink-0"
            id="toggle-background-settings"
          >
            <ImageIcon size={14} className="animate-pulse text-sky-400" />
            <span>Fond Diaporama: {currentImage.title}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

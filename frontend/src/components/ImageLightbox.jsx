import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect } from "react";

export function ImageLightbox({ images, currentIndex, onClose, onNavigate }) {
  const activeImage = images[currentIndex];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") onNavigate((currentIndex + 1) % images.length);
      if (e.key === "ArrowLeft")
        onNavigate((currentIndex - 1 + images.length) % images.length);
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, images.length, onNavigate, onClose]);

  return (
    <AnimatePresence>
      {activeImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] flex flex-col items-center justify-center p-4 bg-navy-950/95 backdrop-blur-xl cursor-pointer"
          onClick={onClose} // This handles clicking "outside"
        >
          {/* Top Bar - We stop propagation here so clicking the counter doesn't close it */}
          <div
            className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-[110]"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-cream/60 font-mono text-sm tracking-widest selection:none">
              {currentIndex + 1} <span className="text-cream/20 px-1">/</span>{" "}
              {images.length}
            </span>
            <button
              className="p-3 rounded-full bg-white/5 text-cream hover:bg-white/10 transition-colors"
              onClick={onClose}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Nav Controls - Stop propagation so clicking arrows doesn't close it */}
          {images.length > 1 && (
            <>
              <button
                className="absolute left-4 md:left-8 z-[110] p-4 text-cream/40 hover:text-cream transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate((currentIndex - 1 + images.length) % images.length);
                }}
              >
                <ChevronLeft className="w-10 h-10" />
              </button>
              <button
                className="absolute right-4 md:right-8 z-[110] p-4 text-cream/40 hover:text-cream transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate((currentIndex + 1) % images.length);
                }}
              >
                <ChevronRight className="w-10 h-10" />
              </button>
            </>
          )}

          {/* Large Image Wrapper */}
          <motion.div
            key={activeImage.publicId}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            // Use pointer-events-none so clicks on the empty space of this div
            // "fall through" to the background onClick handler
            className="relative w-full h-full flex items-center justify-center pointer-events-none"
          >
            <img
              src={activeImage.url}
              alt=""
              // Re-enable pointer events for the image itself
              // and stop propagation so clicking the photo doesn't close it
              className="max-w-full max-h-[80vh] rounded-lg shadow-2xl object-contain pointer-events-auto cursor-default"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>

          {/* Caption */}
          <div
            className="mt-6 text-cream/30 font-serif italic text-lg text-center z-[110]"
            onClick={(e) => e.stopPropagation()}
          >
            {activeImage.caption || "Reviewing attached evidence..."}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

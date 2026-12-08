import React, { useState, useEffect } from "react";
import axios from "axios";
import { AiOutlineLeft, AiOutlineRight } from "react-icons/ai";
import { ClipLoader } from "react-spinners";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Carousel = ({ data, folder }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setActiveIndex(0);

    // Charge toutes les images dans l'ordre, ignore celles qui échouent
    Promise.all(
      (data || []).map((name) =>
        axios
          .get(`${API_URL}/convertImage`, { params: folder ? { name, folder } : { name } })
          .then((res) => ({ name, src: "data:image/jpeg;base64," + res.data }))
          .catch(() => null)
      )
    ).then((result) => {
      if (!cancelled) {
        setImages(result.filter(Boolean));
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [data, folder]);

  const count = images.length;
  const handlePrev = () => setActiveIndex((i) => (i === 0 ? count - 1 : i - 1));
  const handleNext = () => setActiveIndex((i) => (i === count - 1 ? 0 : i + 1));

  if (loading) {
    return (
      <div className="h-56 md:h-96 rounded-xl bg-slate-100 flex items-center justify-center">
        <ClipLoader color="#023e8a" size={28} />
      </div>
    );
  }

  if (!count) {
    return (
      <div className="h-40 rounded-xl bg-slate-100 flex items-center justify-center text-sm text-slate-500">
        No images available
      </div>
    );
  }

  const current = images[activeIndex];

  return (
    <div>
      <div className="relative h-56 md:h-96 rounded-xl overflow-hidden bg-slate-900">
        <img src={current.src} alt={current.name} className="h-full w-full object-contain" />

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 text-slate-800 flex items-center justify-center shadow hover:bg-white"
            >
              <AiOutlineLeft />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 text-slate-800 flex items-center justify-center shadow hover:bg-white"
            >
              <AiOutlineRight />
            </button>
          </>
        )}

        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white tabular-nums">
          {activeIndex + 1} / {count}
        </span>
      </div>

      {count > 1 && (
        <div className="flex justify-center gap-1.5 mt-3">
          {images.map((img, i) => (
            <button
              key={img.name}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`Image ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                i === activeIndex ? "w-6 bg-[#023e8a]" : "w-2 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Carousel;

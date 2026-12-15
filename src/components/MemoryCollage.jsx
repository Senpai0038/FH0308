import { useRef, useState, useEffect, useMemo } from "react";
import useTypewriter from "../hooks/useTypewriter";
import useScrollProgress from "../hooks/useScrollProgress";
import { CONFIG } from "../config";
import "./MemoryCollage.css";

const PHOTOS = [
  { src: "pictures/1.jpeg", alt: "memory", caption: "Freezing just for the aesthetic" },
  { src: "pictures/2.jpeg", alt: "memory", caption: "Double Battery" },
  { src: "pictures/3.jpeg", alt: "memory", caption: "Busy doing absolutely nothing" },
  { src: "pictures/4.jpeg", alt: "memory", caption: "Looking for who asked" },
  { src: "pictures/5.jpeg", alt: "memory", caption: "Okay, you look decent here" },
  { src: "pictures/6.jpeg", alt: "memory", caption: "60 degree head tilt unlocked" },
  { src: "pictures/7.jpeg", alt: "memory", caption: "Caption 7" },
  { src: "pictures/8.jpeg", alt: "memory", caption: "Caption 8" },
  { src: "pictures/9.jpeg", alt: "memory", caption: "Caption 9" },
  { src: "pictures/10.jpeg", alt: "memory", caption: "Caption 10" },
  { src: "pictures/11.jpeg", alt: "memory", caption: "Caption 11" },
];

const ROTATIONS = [-6, 4, -3, 7, -5, 4, -8, 6, -4, 7, -5];
const HEART_SYMBOLS = ["♥", "♡", "❤"];

function visibleFor(w) {
  if (w >= 1200) return 5;
  if (w >= 900) return 4;
  if (w >= 600) return 3;
  return 2;
}

function getCurveY(normX, svgHeight = 80) {
  const x = Math.max(0, Math.min(1, normX));
  if (x <= 0.5) {
    const t = x * 2;
    const y0 = 0, y1 = 80, y2 = 18;
    const svgY = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2;
    return (svgY / 80) * svgHeight;
  } else {
    const t = (x - 0.5) * 2;
    const y0 = 18, y1 = 80, y2 = 0;
    const svgY = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2;
    return (svgY / 80) * svgHeight;
  }
}

function FallingHearts({ count = 24 }) {
  // useMemo keeps heart positions/timings stable across scroll re-renders
  const hearts = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 4.3 + Math.random() * 5) % 100}%`,
      size: `${12 + (i % 4) * 5}px`,
      duration: `${7 + (i % 6) * 1.5}s`,
      delay: `${-(i * 0.9)}s`,
      sway: `${(i % 2 === 0 ? 1 : -1) * (15 + (i % 3) * 10)}px`,
      opacity: 0.35 + (i % 4) * 0.15,
      symbol: HEART_SYMBOLS[i % HEART_SYMBOLS.length],
    }));
  }, [count]);

  return (
    <div className="hearts-layer" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="falling-heart"
          style={{
            left: h.left,
            fontSize: h.size,
            animationDuration: h.duration,
            animationDelay: h.delay,
            "--sway": h.sway,
            "--heart-opacity": h.opacity,
          }}
        >
          {h.symbol}
        </span>
      ))}
    </div>
  );
}

function HangingPhoto({ photo, index, slot, shift, vw, show }) {
  const width = slot * 0.78;
  const threadWidth = Math.max(1, vw - 30);

  const centerX = index * slot + slot * 0.5 - shift - 15;
  const normX = centerX / threadWidth;
  const threadTopY = 17 + getCurveY(normX, 80);

  return (
    <div
      className={"hang" + (show ? " in" : "")}
      style={{
        left: index * slot + slot * 0.11,
        top: `${threadTopY}px`,
        width,
        "--r": `${ROTATIONS[index % ROTATIONS.length]}deg`,
        "--d": `${1.1 + index * 0.12}s`,
        "--sd": `${-index * 0.7}s`,
      }}
    >
      <div className="swing">
        <span className="drop-string" />
        <figure className="frame">
          <div className="ph">
            <img src={photo.src} alt={photo.alt} loading="lazy" />
          </div>
          <figcaption>{photo.caption}</figcaption>
        </figure>
      </div>
    </div>
  );
}

export default function MemoryCollage({ started }) {
  const text = useTypewriter(CONFIG.headline, started, 90);

  const trackRef = useRef(null);
  const progress = useScrollProgress(trackRef);

  const [vw, setVw] = useState(window.innerWidth);
  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const n = PHOTOS.length;
  const visible = Math.min(visibleFor(vw), n);
  const slot = vw / visible;
  const hidden = Math.max(0, n - visible);
  const shift = progress * hidden * slot;

  return (
    <div className="memorymain">
      <div
        className="collage-track"
        ref={trackRef}
        style={{ height: `${100 + hidden * 55}vh` }}
      >
        <div className="collage-stage">
          {/* Falling hearts layer */}
          {started && <FallingHearts count={24} />}

          <h1 className="big">{text}</h1>

          <div className="wall">
            <svg
              className="thread"
              viewBox="0 0 100 80"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M 0 0 Q 25 80 50 18 Q 75 80 100 0" />
            </svg>

            <span className="nail l" />
            <span className="nail c" />
            <span className="nail r" />

            <div
              className="strip"
              style={{ width: n * slot, transform: `translateX(${-shift}px)` }}
            >
              {PHOTOS.map((photo, i) => (
                <HangingPhoto
                  key={photo.src}
                  photo={photo}
                  index={i}
                  slot={slot}
                  shift={shift}
                  vw={vw}
                  show={started}
                />
              ))}
            </div>
          </div>

          <div className="hint">SCROLL</div>
        </div>
      </div>
    </div>
  );
}
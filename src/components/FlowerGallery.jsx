import { useMemo } from "react";

const COLORS = ["#e8607a", "#f4c542", "#3a7bd5", "#e2672a", "#58a889", "#8a63c9", "#f3f0ea", "#d93f3f", "#7fc8b8"];

// A wall of flowers that opens outward from the center when `open` is true.
export default function FlowerGallery({ open }) {
  const flowers = useMemo(() => {
    const list = [];
    const w = window.innerWidth;
    const h = window.innerHeight;
    const size = Math.max(70, Math.min(w, h) / 5.5);
    const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let y = -size / 2; y < h + size; y += size * 0.68) {
      for (let x = -size / 2; x < w + size; x += size * 0.68) {
        const dist = Math.hypot(x - w / 2, y - h / 2) / Math.hypot(w / 2, h / 2);
        list.push({
          id: list.length,
          x: x + Math.random() * 20 - 10,
          y: y + Math.random() * 20 - 10,
          size: size * (0.85 + Math.random() * 0.5),
          delay: dist * 0.9,
          bg: `radial-gradient(circle,#f7d65a 0 7%,${pick()} 8% 30%,${pick()} 31% 55%,${pick()} 56% 80%,rgba(0,0,0,.18) 100%)`,
        });
      }
    }
    return list;
  }, []);

  return (
    <div className={"flowers" + (open ? " gone" : "")} aria-hidden="true">
      {flowers.map((f) => (
        <div
          key={f.id}
          className="fl"
          style={{ left: f.x, top: f.y, width: f.size, height: f.size, background: f.bg, transitionDelay: `${f.delay}s` }}
        />
      ))}
    </div>
  );
}

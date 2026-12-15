import { useRef, useState, useEffect } from "react";

// Returns [ref, seen]. Attach `ref` to an element; `seen` turns true once it scrolls into view.
// `threshold` is optional (default 0.5, exactly as before) so existing calls keep working.
export default function useInView(threshold = 0.5) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, seen];
}

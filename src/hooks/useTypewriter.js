import { useState, useEffect } from "react";

// Types `text` out one letter at a time once `active` becomes true.
export default function useTypewriter(text, active, speed = 60) {
  const [output, setOutput] = useState("");

  useEffect(() => {
    if (!active) return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setOutput(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id); // cleanup
  }, [text, active, speed]);

  return output;
}

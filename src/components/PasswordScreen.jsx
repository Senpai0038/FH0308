import { useState, useEffect } from "react";
import { CONFIG } from "../config";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];

export default function PasswordScreen({ onUnlock, open }) {
  const [entered, setEntered] = useState("");
  const [wrong, setWrong] = useState(false);

  function press(key) {
    if (key === "C") setEntered("");
    else if (key === "⌫") setEntered((prev) => prev.slice(0, -1));
    else setEntered((prev) => (prev.length < 6 ? prev + key : prev));
  }

  // Check the code whenever `entered` changes.
  useEffect(() => {
    if (entered.length !== 6) return;
    if (entered === "030807") {
      onUnlock();
    } else {
      setWrong(true);
      const t = setTimeout(() => {
        setWrong(false);
        setEntered("");
      }, 500);
      return () => clearTimeout(t);
    }
  }, [entered, onUnlock]);

  // Real keyboard support.
  useEffect(() => {
    function onKey(e) {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("⌫");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className={"lock" + (open ? " open" : "")}>
      <svg className="heart" viewBox="0 0 24 22" aria-hidden="true">
        <path d="M12 21C-6 9 4-3 12 5c8-8 18 4 0 16z" />
      </svg>

      <div className={"dots" + (wrong ? " shake" : "")}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <i key={i} className={i < entered.length ? "on" : ""} />
        ))}
      </div>

      <div className="pad">
        {KEYS.map((k) => (
          <button key={k} className={k === "C" || k === "⌫" ? "x" : ""} onClick={() => press(k)}>
            {k}
          </button>
        ))}
      </div>

      {wrong && <p className="msg">Its your birthdate,dumbo.</p>}
    </div>
  );
}

import { useMemo, useState } from "react";
import { CONFIG } from "../config";
import useTypewriter from "../hooks/useTypewriter";
import useInView from "../hooks/useInView";
import Sunflower from "./Sunflower";
import "./Reveal.css";
import "./LoveLetter.css";


export default function LoveLetter() {
  const [ref, seen] = useInView(0.3);
  const [opened, setOpened] = useState(false);

  const full = CONFIG.letter.join("\n");

  // The letter only starts typing once the envelope is opened.
  const typed = useTypewriter(full, opened, 28);

  const sign = useTypewriter(
    CONFIG.sign,
    typed.length === full.length,
    70
  );

  const text = useTypewriter(CONFIG.ending, seen, 80);

  

  return (
    <section className="love-letter" ref={ref}>

      

      {/* Animated heading */}
      

      <div className="letter-stage">
        {/* Sunflower on the left: grows when this section scrolls into view */}
        <div className={"sunflower-wrap reveal left" + (seen ? " show" : "")}>
          <Sunflower grow={seen} />
        </div>

        {/* Envelope on the right: click the heart and the letter pops out */}
        <div className={"env-wrap reveal right" + (seen ? " show" : "")} style={{ "--rd": "0.3s" }}>
          <div className={"card letter-paper" + (opened ? " out" : "")}>
            {typed.split("\n").map((line, i) => (
              <p key={i}>{line}</p>
            ))}

            <div className="sig">{sign}</div>
          </div>

          <div className={"envelope" + (opened ? " open" : "")}>
            <div className="env-back" />
            <div className="env-flap" />
            <div className="env-front" />
            <button
              className="env-seal"
              aria-label="Open the letter"
              onClick={() => setOpened(true)}
              disabled={opened}
            >
              ♥
            </button>
          </div>

          {!opened && <p className="env-hint">Tap the heart to open</p>}
        </div>
      </div>

    </section>
  );
}

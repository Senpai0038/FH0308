import Snowfall from "./Snowfall";
import useInView from "../hooks/useInView";
import home from "../assets/home.png";
import "./Reveal.css";
import "./FinalMessage.css";

export default function FinalMessage() {
  const [ref, seen] = useInView(0.3);
  const show = seen ? " show" : "";

  return (
    <section className="final-message" ref={ref}>
      <Snowfall />

      <div className="final-content">
        <h1 className={"reveal zoom" + show}>
          Forever & Always <span className="beat">❤️</span>
        </h1>

        <p className={"reveal" + show} style={{ "--rd": "0.7s" }}>
          You are my favourite person.
        </p>
      </div>

      <div className="back-button">
        <div className="back-content">
        <button
          className={"replay reveal" + show}
          id="backbutton"
          style={{ "--rd": "1.4s" }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <img src={home} alt="Home" />
          Back to the beginning ↑
        </button>
        </div>
      </div>
    </section>
  );
}
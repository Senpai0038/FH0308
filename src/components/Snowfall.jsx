import { useMemo } from "react";
import "./Snowfall.css";

// random integer from 1..n (same as Sass random(n))
const rand = (n) => Math.floor(Math.random() * n) + 1;

function makeFlake(size, blur) {
  return {
    size,
    style: {
      left: `${rand(120) - 20}vw`,
      filter: blur ? `blur(${rand(2) - 1}px)` : undefined,
      animation: `${(rand(20) + 20) / 10}s flickr ${rand(20) / -10}s infinite,
                  ${(rand(100) + 50) / 5}s fall ${rand(100) / -5}s infinite`,
    },
  };
}

export default function Snowfall({ small = 250, medium = 50, large = 50 }) {
  const flakes = useMemo(
    () => [
      ...Array.from({ length: small }, () => makeFlake("", true)),
      ...Array.from({ length: medium }, () => makeFlake("_md", true)),
      ...Array.from({ length: large }, () => makeFlake("_lg", false)),
    ],
    [small, medium, large]
  );

  return (
    <div className="snowflake-area" aria-hidden="true">
      {flakes.map((flake, i) => (
        <span key={i} className={`snowflake ${flake.size}`} style={flake.style}>
          ❄
        </span>
      ))}
    </div>
  );
}
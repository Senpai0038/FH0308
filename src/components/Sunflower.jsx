// Sunflower that grows when `grow` becomes true. Animation lives in LoveLetter.css.
const PETAL_ANGLES = Array.from({ length: 16 }, (_, i) => i * 22.5);

// Seeds laid out in a sunflower (golden-angle) spiral.
const SEEDS = Array.from({ length: 60 }, (_, k) => {
  const a = (k * 137.508 * Math.PI) / 180;
  const r = 3.7 * Math.sqrt(k + 1);
  return { x: 150 + r * Math.cos(a), y: 150 + r * Math.sin(a) };
});

export default function Sunflower({ grow }) {
  return (
    <svg className={"sf" + (grow ? " grow" : "")} viewBox="0 0 300 480" aria-hidden="true">
      <defs>
        <radialGradient id="sfCenter" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#5a3417" />
          <stop offset="100%" stopColor="#2b190a" />
        </radialGradient>
      </defs>

      <ellipse cx="150" cy="472" rx="70" ry="8" fill="#00000033" />

      <g className="plant">
        <path className="stem" pathLength="1" d="M150 470 C146 400 158 300 150 150" />
        <path className="leaf leaf-l" d="M150 395 C118 352 78 358 50 330 C58 382 100 410 150 395 Z" />
        <path className="leaf leaf-r" d="M150 355 C182 312 222 318 250 290 C242 342 200 370 150 355 Z" />

        <g className="head">
          <g>
            {PETAL_ANGLES.map((a) => (
              <ellipse key={"b" + a} cx="150" cy="86" rx="17" ry="40" fill="#f2a900" transform={`rotate(${a} 150 150)`} />
            ))}
          </g>
          <g>
            {PETAL_ANGLES.map((a) => (
              <ellipse key={"f" + a} cx="150" cy="92" rx="15" ry="35" fill="#ffc61a" transform={`rotate(${a + 11.25} 150 150)`} />
            ))}
          </g>
          <circle cx="150" cy="150" r="34" fill="url(#sfCenter)" />
          {SEEDS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r="1.8" fill="#9b6a35" opacity="0.8" />
          ))}
        </g>
      </g>
    </svg>
  );
}

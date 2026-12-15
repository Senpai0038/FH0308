import { useEffect, useRef, useState } from "react";

const messages = [
  "Someone special is waiting for you... ❤️",
  "Collecting all your beautiful little moments...",
  "A thousand flowers, but you are my favourite. 🌻",
  "Sending butterflies and warm hugs your way... 🦋",
  "Just a little more... something magical awaits!",
  "Preparing a little world made just for you... 💗",
];

/* One sunflower, drawn around (0,0) */
function Sunflower({ x, y, scale = 1, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* back petals */}
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse
          key={`b${i}`}
          cx="0"
          cy="-12"
          rx="3.6"
          ry="8"
          fill="#f2a81d"
          transform={`rotate(${i * 30 + 15})`}
        />
      ))}
      {/* front petals */}
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse
          key={`f${i}`}
          cx="0"
          cy="-11"
          rx="3.4"
          ry="7.5"
          fill="#ffcf3f"
          transform={`rotate(${i * 30})`}
        />
      ))}
      <circle r="6.6" fill="#6b3f22" />
      <circle r="4.2" fill="#85522d" />
      <circle cx="-1.4" cy="-1.2" r="0.9" fill="#4a2a15" />
      <circle cx="1.6" cy="0.8" r="0.9" fill="#4a2a15" />
      <circle cx="-0.4" cy="2" r="0.8" fill="#4a2a15" />
    </g>
  );
}

/* ------------------------------------------------------------------
   Real loading progress
   ------------------------------------------------------------------ */

const IMAGE_EXT = ["png", "jpg", "jpeg", "gif", "webp", "avif", "svg", "bmp", "ico"];

function extensionOf(url) {
  return url.split("#")[0].split("?")[0].split(".").pop().toLowerCase();
}

// Images resolve on `load`, which fires after the image data has downloaded.
// Other files are fetched and their response streams are read to the end.
// This avoids treating `canplaythrough` as proof that an entire song/video downloaded.
async function loadAsset(url, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      if (IMAGE_EXT.includes(extensionOf(url))) {
        await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = resolve;
          img.onerror = () => reject(new Error(`Image failed: ${url}`));
          img.src = url;
        });
        return;
      }

      const response = await fetch(url, { cache: "force-cache" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${url}`);
      }

      if (response.body?.getReader) {
        const reader = response.body.getReader();
        try {
          while (true) {
            const { done } = await reader.read();
            if (done) break;
          }
        } finally {
          reader.releaseLock();
        }
      } else {
        await response.arrayBuffer();
      }
      return;
    } catch (error) {
      if (attempt === retries) throw error;
      // Briefly retry transient network errors before marking the asset failed.
      await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
    }
  }
}

const pageLoaded = () =>
  new Promise((resolve) => {
    if (document.readyState === "complete") return resolve();
    window.addEventListener("load", resolve, { once: true });
  });

const fontsReady = () =>
  (document.fonts?.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve());

function discoverAssets() {
  const found = new Set();
  document.querySelectorAll("img, audio, video, source").forEach((el) => {
    const src = el.currentSrc || el.src;
    if (src && !src.startsWith("data:") && !src.startsWith("blob:")) found.add(src);
  });
  return [...found];
}

// Progress reaches 100 only when every item succeeds. Failed URLs are reported
// instead of being counted as downloaded, so the loader cannot fade early.
function usePreloadProgress(assets, tasks) {
  const [status, setStatus] = useState({ progress: 0, failed: [] });
  const key = [...assets].join("|") + "::" + tasks.length;

  useEffect(() => {
    let cancelled = false;
    const urls = [...new Set([...assets, ...discoverAssets()])];
    const items = [
      { label: "page", promise: pageLoaded() },
      { label: "fonts", promise: fontsReady() },
      ...urls.map((url) => ({ label: url, promise: loadAsset(url) })),
      ...tasks.map((task, index) => ({
        label: `task-${index + 1}`,
        promise: Promise.resolve().then(() =>
          typeof task === "function" ? task() : task
        ),
      })),
    ];

    let completed = 0;
    const failed = [];
    setStatus({ progress: 0, failed: [] });

    items.forEach(({ label, promise }) => {
      Promise.resolve(promise)
        .catch(() => {
          failed.push(label);
        })
        .finally(() => {
          if (cancelled) return;
          completed += 1;
          const successful = completed - failed.length;
          setStatus({
            progress: Math.floor((successful / items.length) * 100),
            failed: [...failed],
          });
        });
    });

    return () => {
      cancelled = true;
    };
    // `assets` and `tasks` are represented by the stable key above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return status;
}

const NO_ASSETS = [];

export default function LoveLoadingScreen({
  onComplete,
  assets = NO_ASSETS,
  tasks = NO_ASSETS,
  visible = true,
}) {
  const { progress: realProgress, failed } = usePreloadProgress(assets, tasks);
  const [progress, setProgress] = useState(0); // what the runner / bar shows (smoothed)
  const [messageIndex, setMessageIndex] = useState(0);

  // keep latest callback without restarting the timers
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // ease the display toward the real progress: it never runs ahead of the
  // downloads, and never jumps (the runner glides instead of teleporting)
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= realProgress) return p;
        const step = Math.min(2, Math.max(0.3, (realProgress - p) * 0.1));
        return Math.min(realProgress, p + step);
      });
    }, 40);
    return () => clearInterval(timer);
  }, [realProgress]);

  // fire onComplete once: everything is downloaded AND the runner reached the end
  useEffect(() => {
    // Preloading continues while the lock screen is visible, but do not
    // finish the app transition until the user has unlocked the page.
    if (!visible || progress < 100 || failed.length > 0) return;

    const t = setTimeout(() => onCompleteRef.current?.(), 900);
    return () => clearTimeout(t);
  }, [progress, visible, failed.length]);

  // rotating messages
  useEffect(() => {
    const timer = setInterval(() => {
      setMessageIndex((p) => (p + 1) % messages.length);
    }, 1900);
    return () => clearInterval(timer);
  }, []);

  const percent = Math.floor(progress);
  const done = progress >= 100;

  return (
    <div
      className="love-loader"
      role="progressbar"
      aria-label="Loading website assets"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-hidden={!visible}
      style={{
        visibility: visible ? "visible" : "hidden",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <style>{`
        .love-loader {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: radial-gradient(circle at 50% 35%, #fffdf9 0%, #fff4ec 60%, #fde9e4 100%);
          font-family: Georgia, 'Times New Roman', serif;
          color: #704b4c;
        }

        .loader-content {
          width: min(92%, 520px);
          text-align: center;
          position: relative;
          z-index: 2;
          animation: loaderAppear 1s ease both;
        }

        .loader-heart {
          font-size: 36px;
          display: block;
          margin-bottom: 10px;
          animation: heartBeat 1.2s infinite;
        }

        .loader-title {
          font-size: clamp(25px, 5vw, 36px);
          font-weight: normal;
          color: #b85c70;
          margin: 0 0 10px;
        }

        .loader-subtitle {
          font-size: 13px;
          letter-spacing: 2px;
          color: #b28a84;
          margin-bottom: 8px;
        }

        /* ---------- scene ---------- */
        .loader-scene {
          position: relative;
          width: 100%;
          height: 200px;
          margin: 6px auto 4px;
        }

        .scene-ground {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 44px;
          height: 2px;
          background: #e8c9c4;
          border-radius: 2px;
        }

        .scene-ground-dashes {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 30px;
          height: 4px;
          background: repeating-linear-gradient(90deg, #efd5d0 0 18px, transparent 18px 46px);
          animation: groundScroll .55s linear infinite;
          opacity: .8;
        }

        .scene-flag {
          position: absolute;
          right: 0;
          bottom: 46px;
          font-size: 28px;
          line-height: 1;
          transition: transform .4s ease;
        }
        .scene-flag.reached { transform: scale(1.3) rotate(8deg); }

        .runner {
          position: absolute;
          bottom: 28px;
          width: 150px;
          height: 169px;
          transition: left .1s linear;
          will-change: left;
        }

        .runner svg { width: 100%; height: 100%; overflow: visible; }

        /* every animated svg group measures from the viewBox */
        .rg { transform-box: view-box; }

        .body-bob      { animation: bob .7s ease-in-out infinite; }
        .shadow        { transform-box: fill-box; transform-origin: center; animation: shadowPulse .7s ease-in-out infinite; }

        .thigh-near    { transform-origin: 84px 112px; animation: thighSwing .7s ease-in-out infinite; }
        .thigh-far     { transform-origin: 84px 112px; animation: thighSwing .7s ease-in-out infinite; animation-delay: -.35s; }
        .shin-near     { transform-origin: 84px 136px; animation: shinBend .7s ease-in-out infinite; }
        .shin-far      { transform-origin: 84px 136px; animation: shinBend .7s ease-in-out infinite; animation-delay: -.35s; }

        .arm-far-up    { transform-origin: 88px 66px;  animation: armPump .7s ease-in-out infinite; }
        .arm-far-low   { transform-origin: 88px 84px;  animation: forearmPump .7s ease-in-out infinite; }

        .arm-near-up   { transform-origin: 88px 66px;  transform: rotate(-20deg); animation: holdUpper .35s ease-in-out infinite alternate; }
        .arm-near-low  { transform-origin: 88px 84px;  transform: rotate(-80deg); }
        .bouquet-sway  { transform-origin: 88px 100px; animation: bouquetSway .35s ease-in-out infinite alternate; }

        .hair-tuft     { transform-origin: 92px 19px; animation: tuft .35s ease-in-out infinite alternate; }

        .dust {
          position: absolute;
          bottom: 40px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #f1d9d3;
          opacity: 0;
          animation: dust .7s ease-out infinite;
        }

        /* ---------- progress ---------- */
        .loader-track {
          height: 10px;
          width: 100%;
          background: #f0dedb;
          border-radius: 30px;
          overflow: hidden;
          margin: 14px auto 8px;
          box-shadow: inset 0 1px 3px #cba9a455;
        }

        .loader-fill {
          height: 100%;
          background: linear-gradient(90deg, #f6a5b7, #e87996, #f5b6a3);
          border-radius: inherit;
          transition: width .12s linear;
          position: relative;
        }

        .loader-fill::after {
          content: '';
          position: absolute;
          right: 4px;
          top: 1px;
          height: 8px;
          width: 8px;
          background: white;
          border-radius: 50%;
          box-shadow: 0 0 8px white;
        }

        .loader-percent {
          font-size: 24px;
          font-weight: bold;
          color: #c66c82;
          margin: 6px 0 14px;
          font-variant-numeric: tabular-nums;
        }

        .loader-message {
          min-height: 44px;
          font-size: 16px;
          font-style: italic;
          color: #a66f76;
          line-height: 1.6;
          animation: messageFade .5s ease;
        }

        .loader-footer {
          font-size: 12px;
          letter-spacing: 2px;
          color: #c5a09a;
          margin-top: 22px;
        }

        .floating-heart,
        .floating-flower {
          position: absolute;
          bottom: -40px;
          pointer-events: none;
          animation: floatUp linear infinite;
        }
        .floating-heart  { color: #ed9eaf; opacity: .5; }
        .floating-flower { opacity: .45; }

        /* ---------- keyframes ---------- */
        @keyframes loaderAppear { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes heartBeat    { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.2); } }
        @keyframes groundScroll { from { background-position: 0 0; } to { background-position: -46px 0; } }

        /* body is highest while both feet are in the air */
        @keyframes bob {
          0%, 50%, 100% { transform: translateY(-4px); }
          25%, 75%      { transform: translateY(1px); }
        }
        @keyframes shadowPulse {
          0%, 50%, 100% { transform: scale(.85); opacity: .5; }
          25%, 75%      { transform: scale(1);   opacity: .8; }
        }

        /* + = foot swings back, - = foot swings forward */
        @keyframes thighSwing {
          0%, 100% { transform: rotate(-42deg); }
          50%      { transform: rotate(30deg); }
        }
        @keyframes shinBend {
          0%   { transform: rotate(8deg); }
          25%  { transform: rotate(4deg); }
          50%  { transform: rotate(45deg); }
          75%  { transform: rotate(85deg); }
          100% { transform: rotate(8deg); }
        }

        @keyframes armPump {
          0%, 100% { transform: rotate(-45deg); }
          50%      { transform: rotate(38deg); }
        }
        @keyframes forearmPump {
          0%, 100% { transform: rotate(-95deg); }
          50%      { transform: rotate(-38deg); }
        }
        @keyframes holdUpper {
          from { transform: rotate(-24deg); }
          to   { transform: rotate(-16deg); }
        }
        @keyframes bouquetSway {
          from { transform: rotate(-4deg); }
          to   { transform: rotate(5deg); }
        }
        @keyframes tuft {
          from { transform: rotate(-7deg); }
          to   { transform: rotate(9deg); }
        }

        @keyframes dust {
          0%   { transform: translate(0, 0) scale(.3); opacity: 0; }
          20%  { opacity: .7; }
          100% { transform: translate(-34px, -14px) scale(1.4); opacity: 0; }
        }

        @keyframes messageFade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes floatUp {
          0%   { transform: translateY(0) rotate(0deg); opacity: 0; }
          15%  { opacity: .5; }
          100% { transform: translateY(-110vh) rotate(45deg); opacity: 0; }
        }

        @media (max-width: 480px) {
          .loader-scene { height: 180px; }
          .runner { width: 124px; height: 140px; bottom: 26px; }
          .scene-ground { bottom: 36px; }
          .loader-message { font-size: 14px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .love-loader *, .love-loader *::before, .love-loader *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
          }
        }
      `}</style>

      {/* Floating decorations */}
      {Array.from({ length: 14 }).map((_, i) => (
        <span
          key={i}
          className={i % 3 === 0 ? "floating-flower" : "floating-heart"}
          style={{
            left: `${(i * 37 + 7) % 100}%`,
            animationDuration: `${7 + (i % 5) * 2}s`,
            animationDelay: `${-(i % 7) * 1.5}s`,
            fontSize: `${14 + (i % 4) * 7}px`,
          }}
        >
          {i % 3 === 0 ? "🌸" : "♡"}
        </span>
      ))}

      <div className="loader-content">
        <span className="loader-heart">❤️</span>
        <h1 className="loader-title">A Little World of Love</h1>
        <div className="loader-subtitle">MADE WITH LOVE, JUST FOR YOU</div>

        {/* ---------- running scene ---------- */}
        <div className="loader-scene">
          <div className="scene-ground" />
          <div className="scene-ground-dashes" />
          <span className={`scene-flag ${done ? "reached" : ""}`}>🏡</span>

          {/* the runner travels with the progress */}
          <div
            className="runner"
            style={{ left: `calc((100% - 150px) * ${progress / 100})` }}
          >
            {!done && (
              <>
                <span className="dust" style={{ left: 14, animationDelay: "0s" }} />
                <span className="dust" style={{ left: 22, animationDelay: ".23s" }} />
                <span className="dust" style={{ left: 8, animationDelay: ".46s" }} />
              </>
            )}

            <svg viewBox="0 0 160 180" fill="none" aria-hidden="true">
              {/* ground shadow */}
              <ellipse className="shadow" cx="88" cy="166" rx="30" ry="4" fill="#704b4c" opacity=".35" />

              <g className="rg body-bob">
                {/* ===== far leg (behind) ===== */}
                <g className="rg thigh-far">
                  <path d="M84 112 L84 136" stroke="#363a55" strokeWidth="13" strokeLinecap="round" />
                  <g className="rg shin-far">
                    <path d="M84 136 L84 158" stroke="#363a55" strokeWidth="10.5" strokeLinecap="round" />
                    <path d="M79 158 L79 163 Q79 166 83 166 L97 166 Q101 166 100 162 Q98 159 92 158 Z" fill="#cfc6bb" />
                  </g>
                </g>

                {/* ===== upper body (leans forward) ===== */}
                <g transform="rotate(7 84 112)">
                  {/* far arm (behind torso) */}
                  <g className="rg arm-far-up">
                    <path d="M88 66 L88 84" stroke="#c68f6b" strokeWidth="8" strokeLinecap="round" />
                    <path d="M88 66 L88 74" stroke="#5f93bd" strokeWidth="10.5" strokeLinecap="round" />
                    <g className="rg arm-far-low">
                      <path d="M88 84 L88 99" stroke="#c68f6b" strokeWidth="7" strokeLinecap="round" />
                      <circle cx="88" cy="101" r="4.4" fill="#c68f6b" />
                    </g>
                  </g>

                  {/* torso */}
                  <path
                    d="M77 62 Q91 55 99 64 L97 90 Q97 104 93 114 L74 114 Q71 88 77 62 Z"
                    fill="#7fb2d9"
                  />
                  {/* shirt shading + collar */}
                  <path d="M77 62 Q74 88 74 114 L82 114 Q80 88 84 60 Z" fill="#6aa0ca" opacity=".55" />
                  <path d="M85 58 L91 66 L96 59" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  {/* belt */}
                  <rect x="73" y="109" width="21" height="5" rx="2" fill="#4b3a36" />

                  {/* neck */}
                  <path d="M86 48 L86 60 Q91 63 95 59 L94 48 Z" fill="#dba17f" />

                  {/* head */}
                  <ellipse cx="93" cy="35" rx="14.5" ry="16.5" fill="#e3ab84" />
                  {/* nose */}
                  <path d="M106 35 Q111 38 106 41" fill="#e3ab84" stroke="#d29873" strokeWidth="1" strokeLinejoin="round" />
                  {/* ear */}
                  <ellipse cx="86" cy="37" rx="3" ry="4.2" fill="#d79c77" />
                  {/* hair */}
                  <path
                    d="M78 38 Q74 14 94 15 Q112 15 109 31 Q104 24 96 25 Q90 22 86 27 Q83 31 83 40 Z"
                    fill="#3b2b27"
                  />
                  <g className="rg hair-tuft">
                    <path d="M90 19 Q96 6 105 11 Q99 12 98 19 Z" fill="#3b2b27" />
                  </g>
                  {/* face */}
                  <ellipse cx="100" cy="34" rx="1.8" ry="2.4" fill="#3b2b27" />
                  <circle cx="100.7" cy="33.2" r=".7" fill="#fff" />
                  <path d="M96.5 29 Q100.5 27 104 29" stroke="#3b2b27" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M98 44 Q103 48 107 43" stroke="#a45d60" strokeWidth="1.8" strokeLinecap="round" />
                  <ellipse cx="97" cy="42" rx="3.4" ry="2.2" fill="#ef9b9b" opacity=".6" />
                </g>

                {/* ===== near leg (front) ===== */}
                <g className="rg thigh-near">
                  <path d="M84 112 L84 136" stroke="#4a4e69" strokeWidth="13" strokeLinecap="round" />
                  <g className="rg shin-near">
                    <path d="M84 136 L84 158" stroke="#4a4e69" strokeWidth="10.5" strokeLinecap="round" />
                    <path d="M79 158 L79 163 Q79 166 83 166 L97 166 Q101 166 100 162 Q98 159 92 158 Z" fill="#fffaf3" stroke="#e3d8cc" strokeWidth="1" />
                    <path d="M79 163.5 L100 163.5" stroke="#e8667f" strokeWidth="1.6" />
                  </g>
                </g>

                {/* ===== near arm holding the bouquet (in front) ===== */}
                <g transform="rotate(7 84 112)">
                  <g className="rg arm-near-up">
                    <path d="M88 66 L88 84" stroke="#dba17f" strokeWidth="8.5" strokeLinecap="round" />
                    <path d="M88 66 L88 74" stroke="#7fb2d9" strokeWidth="11" strokeLinecap="round" />
                    <g className="rg arm-near-low">
                      <path d="M88 84 L88 99" stroke="#dba17f" strokeWidth="7.5" strokeLinecap="round" />

                      {/* counter-rotate so the bouquet points upward */}
                      <g transform="rotate(116 88 100) translate(88 100) scale(.86) translate(-88 -100)">
                        <g className="rg bouquet-sway">
                          {/* stems */}
                          <path
                            d="M88 100 L80 78 M88 100 L96 72 M88 100 L106 84"
                            stroke="#5f9246"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                          {/* leaves */}
                          <path d="M86 92 Q72 88 70 78 Q82 78 86 92 Z" fill="#6fa656" />
                          <path d="M92 90 Q106 94 110 104 Q96 104 92 90 Z" fill="#6fa656" />

                          {/* flowers */}
                          <Sunflower x={80} y={74} scale={0.85} rotate={-10} />
                          <Sunflower x={97} y={66} scale={1} rotate={8} />
                          <Sunflower x={108} y={82} scale={0.78} rotate={20} />

                          {/* wrap + ribbon */}
                          <path d="M88 106 L74 88 Q88 82 102 88 Z" fill="#fbe9d6" stroke="#eccbb0" strokeWidth="1" strokeLinejoin="round" />
                          <path d="M81 94 Q88 98 95 94" stroke="#e8667f" strokeWidth="3" strokeLinecap="round" />
                          <path d="M88 96 L83 101 M88 96 L94 101" stroke="#e8667f" strokeWidth="2.4" strokeLinecap="round" />
                        </g>
                      </g>

                      {/* hand gripping the stems */}
                      <circle cx="88" cy="101" r="4.8" fill="#dba17f" />
                    </g>
                  </g>
                </g>
              </g>
            </svg>
          </div>
        </div>

        <div className="loader-message" key={messageIndex}>
          {messages[messageIndex]}
        </div>

        <div className="loader-track">
          <div className="loader-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="loader-percent">{percent}%</div>
        {failed.length > 0 && (
          <div className="loader-message" role="alert">
            {failed.length} item(s) could not be downloaded. Check the file paths and refresh the page.
          </div>
        )}

        <div className="loader-footer">A JOURNEY THROUGH OUR LITTLE UNIVERSE ♡</div>
      </div>
    </div>
  );
}
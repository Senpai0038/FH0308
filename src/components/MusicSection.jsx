
import { useState, useRef } from "react";
import { CONFIG } from "../config";
import useInView from "../hooks/useInView";
import useScrollProgress from "../hooks/useScrollProgress";
import cherry from "../assets/cherry.mp4";
import "./Reveal.css";
import "./MusicSection.css";

function formatTime(time) {
  if (!Number.isFinite(time)) return "0:00";

  const min = Math.floor(time / 60);
  const sec = Math.floor(time % 60);

  return `${min}:${String(sec).padStart(2, "0")}`;
}

function SongCard({ song, activeAudioRef }) {
  const audioRef = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const handlePlay = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    try {
      if (audio.paused) {
        // Stop the previously playing song
        const previousAudio = activeAudioRef.current;

        if (previousAudio && previousAudio !== audio) {
          previousAudio.pause();
          previousAudio.currentTime = 0;
          previousAudio.load();
        }

        // Register this song as active
        activeAudioRef.current = audio;

        // Play selected song
        await audio.play();
      } else {
        audio.pause();

        if (activeAudioRef.current === audio) {
          activeAudioRef.current = null;
        }
      }
    } catch (error) {
      console.error("Playback failed:", error);

      if (activeAudioRef.current === audio) {
        activeAudioRef.current = null;
      }
    }
  };

  const handleSeek = (e) => {
    const time = Number(e.target.value);

    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  return (
    <div className="s">
      <audio
        ref={audioRef}
        src={song.audio}
        preload="metadata"
        playsInline
        onLoadedMetadata={() => {
          if (audioRef.current) {
            setDuration(audioRef.current.duration);
          }
        }}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);

          if (activeAudioRef.current === audioRef.current) {
            activeAudioRef.current = null;
          }
        }}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onError={() => {
          console.error("Audio loading error:", song.audio);
        }}
      />

      <div className="in2">
        <div className="cv" />

        <div>
          <b>{song.title}</b>
          <small>{song.artist}</small>
        </div>

        <button
          className="pl"
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={handlePlay}
        >
          {playing ? "❚❚" : "▶"}
        </button>
      </div>

      <div className="progress-row">
        <span className="time-label">
          {formatTime(currentTime)}
        </span>

        <input
          type="range"
          className="seek-bar"
          min="0"
          max={duration || 0}
          step="0.1"
          value={currentTime}
          onChange={handleSeek}
          disabled={!duration}
        />

        <span className="time-label">
          {formatTime(duration)}
        </span>
      </div>
    </div>
  );
}

const clamp = (v, a, b) => Math.min(a > b ? b : b, Math.max(a, v));

export default function MusicSection() {
  const trackRef = useRef(null);
  const activeAudioRef = useRef(null);

  const progress = useScrollProgress(trackRef);
  const [seenRef, seen] = useInView(0.1);

  const songs = CONFIG.song;
  const n = songs.length;

  const pos = progress * Math.max(0, n - 1);
  const current = Math.round(pos) + 1;

  return (
    <section className="music-section music-pinned">
      <div
        className="music-track"
        ref={trackRef}
        style={{
          height: `${100 + Math.max(0, n - 1) * 70}vh`,
        }}
      >
        <div className="music-stage">
          <video
            className="music-bg-video"
            src={cherry}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            poster="../assets/thnail.png"
          />

          <div className="music-overlay" />

          <div className="music-content" ref={seenRef}>
            <div
              className={
                "song-stack reveal left" + (seen ? " show" : "")
              }
            >
              {songs.map((song, i) => {
                const d = i - pos;
                const ad = Math.abs(d);

                const scale =
                  1.12 - clamp(ad, 0, 2) * 0.2;

                const opacity = clamp(1 - ad * 0.5, 0, 1);

                return (
                  <div
                    key={song.title}
                    className="song-slot"
                    style={{
                      transform: `translateY(calc(-50% + ${
                        d * 150
                      }px)) scale(${scale})`,

                      opacity,

                      filter:
                        ad > 0.05
                          ? `blur(${clamp(ad, 0, 2) * 1.2}px)`
                          : undefined,

                      pointerEvents: ad < 0.6 ? "auto" : "none",

                      zIndex: 10 - Math.round(ad),
                    }}
                  >
                    <SongCard
                      song={song}
                      activeAudioRef={activeAudioRef}
                    />
                  </div>
                );
              })}
            </div>

            <div
              className={
                "music-info reveal right" + (seen ? " show" : "")
              }
              style={{ "--rd": "0.25s" }}
            >
              <h2 className="t2">
                A Little Playlist for You
              </h2>

              <p className="sub">
                FEW SONGS, BUT A LOTS OF THOUGHTS
              </p>

              <p className="music-count">
                {current} / {n}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


import { useState, useEffect, useCallback } from "react";
import "./App.css";

import PasswordScreen from "./components/PasswordScreen";
import FlowerGallery from "./components/FlowerGallery";
import MemoryCollage from "./components/MemoryCollage";
import LoveLetter from "./components/LoveLetter";
import MusicSection from "./components/MusicSection";
import FinalMessage from "./components/FinalMessage";
import LoveLoadingScreen from "./components/LoveLoadingScreen";
import { PRELOAD_ASSETS } from "./preloadAssets";


export default function App() {
  const [unlocked, setUnlocked] = useState(false);
  const [loadingComplete, setLoadingComplete] = useState(false);

  const unlock = useCallback(() => setUnlocked(true), []);

  const finishLoading = useCallback(() => {
    setLoadingComplete(true);
  }, []);

  const ready = unlocked && loadingComplete;

  useEffect(() => {
    document.body.style.overflow = ready ? "" : "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [ready]);

  return (
    <>
      <PasswordScreen open={unlocked} onUnlock={unlock} />

      {unlocked && !loadingComplete && (
        <LoveLoadingScreen
  assets={ PRELOAD_ASSETS }
  onComplete={finishLoading}
/>
      )}

      {ready && (
        <>
          <FlowerGallery open={ready} />

          <main>
            <MemoryCollage started={ready} />

            <LoveLetter />

            <section className="memory-section">
              <MusicSection />
            </section>

            <FinalMessage />
          </main>
        </>
      )}
    </>
  );
}

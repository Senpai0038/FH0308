import { useState, useEffect, useCallback } from "react";
import "./App.css";
import PasswordScreen from "./components/PasswordScreen";
import FlowerGallery from "./components/FlowerGallery";
import MemoryCollage from "./components/MemoryCollage";
import LoveLetter from "./components/LoveLetter";
import MusicSection from "./components/MusicSection";
import FinalMessage from "./components/FinalMessage";



export default function App() {
  const [unlocked, setUnlocked] = useState(false);
  const unlock = useCallback(() => setUnlocked(true), []);

  // Block scrolling until the code is right.
  useEffect(() => {
    document.body.style.overflow = unlocked ? "" : "hidden";
  }, [unlocked]);

  return (
    <>
      <PasswordScreen open={unlocked} onUnlock={unlock} />
      <FlowerGallery open={unlocked} />
      <main>
        <MemoryCollage started={unlocked} />

        
        <LoveLetter />
        <section className="memory-section">
          
          <MusicSection />
          
        </section>
        
         <FinalMessage /> 
          
      </main>
      
    </>
  );
}

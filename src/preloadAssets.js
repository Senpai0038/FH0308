
const BASE = import.meta.env.BASE_URL;
import cherryVideo from "./assets/cherry.mp4";
import homeImage from "./assets/home.png";


export const PRELOAD_ASSETS = [
  // =========================
  // MEMORY COLLAGE PHOTOS
  // =========================
  ...Array.from({ length: 6 }, (_, i) =>
    `${BASE}pictures/${i + 1}.jpeg`
  ),
    // =========================
  // OTHER PUBLIC ASSETS
  // =========================
  `${BASE}flower.png`,
  `${BASE}heart.svg`,

  `${import.meta.env.BASE_URL}flower.png`,

  // Imported Vite assets
  cherryVideo,
  homeImage,
  // =========================
  // MUSIC FILES
  // =========================
  ...[
    "Ranjheya_Ve.mp3",
    "Dekha_Hazaro_Dafaa.mp3",
    "Dil_Ye_Bekarar_Kyun_Hai.mp3",
    "O_Meri_Laila.mp3",
    "Pal_Pal_Har_Pal.mp3",
    "Tera_Hone_Laga_Hoon.mp3",
    "Tum_se_hi.mp3",
  ].map((song) => `${BASE}songs/${song}`),



];

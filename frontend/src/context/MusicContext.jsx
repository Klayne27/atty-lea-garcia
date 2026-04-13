import {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";

const TRACK = {
  src: "/lauv.mp3",
  title: "Kids Are Born Stars",
  artist: "For Cha",
};

const fmt = (t) => {
  if (!t || isNaN(t)) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
};

const MusicContext = createContext(null);
export { TRACK, fmt };
export const useMusic = () => useContext(MusicContext);

export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.1); // Default volume (not 0)
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const audio = new Audio(TRACK.src);
    audio.loop = true;
    audio.preload = "metadata";
    audio.muted = false; // Start unmuted
    audio.volume = 0.1; // Start with audible volume
    audioRef.current = audio;

    const startAudio = () => {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          // If successful, remove the global click listener
          window.removeEventListener("click", startAudio);
          window.removeEventListener("touchstart", startAudio);
        })
        .catch(() => {
          console.log("Autoplay blocked. Waiting for user interaction...");
        });
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      setLoaded(true);
      startAudio(); // Try to play immediately
    };

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);

    // Global listeners to "unlock" audio on first interaction if autoplay is blocked
    window.addEventListener("click", startAudio);
    window.addEventListener("touchstart", startAudio);

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);

    if (audio.readyState >= 1) handleLoadedMetadata();

    return () => {
      audio.pause();
      window.removeEventListener("click", startAudio);
      window.removeEventListener("touchstart", startAudio);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
    };
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true));
    }
  }, [isPlaying]);

  const handleSeek = useCallback((val) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = val;
    setCurrentTime(val);
  }, []);

  const handleVolume = useCallback((val) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = val;
    audio.muted = val === 0;
    setVolume(val);
  }, []);

  const handleUnmuteClick = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.8;
    audio.muted = false;
    setVolume(0.8);
  }, []);

  return (
    <MusicContext.Provider
      value={{
        isPlaying,
        currentTime,
        duration,
        volume,
        loaded,
        togglePlay,
        handleSeek,
        handleVolume,
        handleUnmuteClick,
        fmt,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}
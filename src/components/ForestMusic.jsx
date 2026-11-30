import { useEffect, useRef, useState } from "react";
import score from "../assets/forest-score.mp3";

export default function ForestMusic() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = audio.current;
    function onVisibility() {
      if (document.hidden) player.pause();
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      player.pause();
    };
  }, []);

  async function toggle() {
    const player = audio.current;
    if (!player.paused) {
      player.pause();
      return;
    }
    setFailed(false);
    try {
      await player.play();
    } catch (error) {
      if (error.name !== "AbortError") setFailed(true);
    }
  }

  return (
    <>
      <audio ref={audio} src={score} preload="none" loop
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="forest-music" aria-label="Forest music"
        aria-pressed={playing} onClick={toggle}>
        <span className="music-bars" aria-hidden="true"><i /><i /><i /><i /></span>
        {failed ? "Retry music" : playing ? "Music on" : "Music off"}
      </button>
    </>
  );
}

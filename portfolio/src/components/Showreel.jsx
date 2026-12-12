import { useEffect, useRef, useState } from "react";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const mediaPath = `${import.meta.env.BASE_URL}showreel/portfolio-showreel`;

export default function Showreel() {
  const videoRef = useRef(null);
  const frameRef = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const [playing, setPlaying] = useState(false);

  const trackRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const width = useTransform(scrollYProgress, [0, 0.78], ["76vw", "88vw"]);

  useEffect(() => {
    const video = videoRef.current;
    if (!("IntersectionObserver" in window)) return;

    let inView = false;
    let blocked = false;

    function startPlayback() {
      blocked = false;
      video.play().catch((error) => {
        if (!inView || error.name !== "NotAllowedError") return;
        blocked = true;
      });
    }

    function retryPlayback(event) {
      if (blocked && !event.target.closest?.("[data-showreel-play]")) startPlayback();
    }

    function clearPlaybackBlock() {
      blocked = false;
    }

    const observer = new IntersectionObserver(([entry]) => {
      const visible = entry.intersectionRatio >= 0.5;
      if (visible === inView) return;
      inView = visible;
      if (!visible) {
        blocked = false;
        video.pause();
      } else {
        startPlayback();
      }
    }, { threshold: 0.5 });

    observer.observe(video);
    video.addEventListener("playing", clearPlaybackBlock);
    window.addEventListener("click", retryPlayback);
    window.addEventListener("keydown", retryPlayback);
    return () => {
      inView = false;
      observer.disconnect();
      video.removeEventListener("playing", clearPlaybackBlock);
      window.removeEventListener("click", retryPlayback);
      window.removeEventListener("keydown", retryPlayback);
      video.pause();
    };
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  function toggleSound() {
    const video = videoRef.current;
    if (video.muted || video.volume === 0) {
      if (video.volume === 0) video.volume = 1;
      video.muted = false;
    } else {
      video.muted = true;
    }
  }

  return (
    <section id="showreel" className="showreel" aria-labelledby="showreel-title">
      <div className="container showreel__header">
        <h2 id="showreel-title" className="display display--md">
          Show<em className="display--italic">reel</em>
        </h2>
      </div>
      <div className="showreel__track" ref={trackRef}>
        <div className="showreel__stage">
          <motion.div
            ref={frameRef}
            className="showreel__frame"
            style={reducedMotion ? undefined : { width }}
          >
            <button
              type="button"
              className="showreel__sound"
              role="switch"
              aria-label={soundOn ? "Mute showreel" : "Unmute showreel"}
              aria-checked={soundOn}
              aria-controls="showreel-video"
              onClick={toggleSound}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4z" />
                {soundOn ? (
                  <>
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                    <path d="M18 6a8.5 8.5 0 0 1 0 12" />
                  </>
                ) : (
                  <>
                    <path d="m16 9 5 6" />
                    <path d="m21 9-5 6" />
                  </>
                )}
              </svg>
            </button>
            <video
              ref={videoRef}
              id="showreel-video"
              className="showreel__video"
              aria-label="Aryan’s portfolio showreel"
              playsInline
              preload="metadata"
              width="1920"
              height="1080"
              poster={`${mediaPath}.webp`}
              src={`${mediaPath}.mp4`}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              onVolumeChange={({ currentTarget }) => {
                setSoundOn(!currentTarget.muted && currentTarget.volume > 0);
              }}
            >
              <a href={`${mediaPath}.mp4`}>Download the portfolio showreel</a>
            </video>
            <div className="showreel__controls">
              <button
                type="button"
                data-showreel-play
                aria-label={playing ? "Pause showreel" : "Play showreel"}
                onClick={togglePlayback}
              >
                {playing ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5h3v14H8zM15 5h3v14h-3z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m8 5 12 7-12 7z" />
                  </svg>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const mediaPath = `${import.meta.env.BASE_URL}showreel/portfolio-showreel`;

export default function Showreel() {
  const videoRef = useRef(null);
  const frameRef = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const trackRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const inset = useTransform(scrollYProgress, [0, 0.78], ["10%", "0%"]);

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
    const frame = frameRef.current;
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === frame);
    document.addEventListener("fullscreenchange", syncFullscreen);
    video.addEventListener("playing", clearPlaybackBlock);
    window.addEventListener("click", retryPlayback);
    window.addEventListener("keydown", retryPlayback);
    return () => {
      inView = false;
      observer.disconnect();
      document.removeEventListener("fullscreenchange", syncFullscreen);
      video.removeEventListener("playing", clearPlaybackBlock);
      window.removeEventListener("click", retryPlayback);
      window.removeEventListener("keydown", retryPlayback);
      video.pause();
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    function exitOnEscape(event) {
      if (event.key === "Escape") setExpanded(false);
    }
    window.addEventListener("keydown", exitOnEscape);
    return () => window.removeEventListener("keydown", exitOnEscape);
  }, [expanded]);

  function togglePlayback() {
    const video = videoRef.current;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  function toggleFullscreen() {
    const frame = frameRef.current;
    if (document.fullscreenElement === frame) {
      document.exitFullscreen().catch(() => {});
    } else if (expanded) {
      setExpanded(false);
    } else if (frame.requestFullscreen && document.fullscreenEnabled) {
      frame.requestFullscreen().catch(() => setExpanded(true));
    } else {
      setExpanded(true);
    }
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
            className={expanded ? "showreel__frame showreel__frame--expanded" : "showreel__frame"}
            data-lenis-prevent={expanded ? "" : undefined}
            style={reducedMotion ? undefined : { inset }}
          >
            <button
              type="button"
              className="showreel__sound label-mono"
              role="switch"
              aria-label="Showreel sound"
              aria-checked={soundOn}
              aria-controls="showreel-video"
              onClick={toggleSound}
            >
              Sound
              <span className="showreel__switch" aria-hidden="true" />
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
              onTimeUpdate={({ currentTarget }) => setTime(currentTarget.currentTime)}
              onDurationChange={({ currentTarget }) => {
                setDuration(Number.isFinite(currentTarget.duration) ? currentTarget.duration : 0);
              }}
              onVolumeChange={({ currentTarget }) => {
                setSoundOn(!currentTarget.muted && currentTarget.volume > 0);
              }}
            >
              <a href={`${mediaPath}.mp4`}>Download the portfolio showreel</a>
            </video>
            <div className="showreel__controls label-mono">
              <button type="button" data-showreel-play onClick={togglePlayback}>
                {playing ? "Pause" : "Play"}
              </button>
              <input
                type="range"
                aria-label="Showreel playback position"
                min={0}
                max={duration}
                step="any"
                value={Math.min(time, duration)}
                disabled={!duration}
                onChange={(event) => {
                  const nextTime = event.currentTarget.valueAsNumber;
                  videoRef.current.currentTime = nextTime;
                  setTime(nextTime);
                }}
              />
              <button type="button" onClick={toggleFullscreen}>
                {fullscreen || expanded ? "Exit fullscreen" : "Fullscreen"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

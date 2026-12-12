import { useEffect, useRef, useState } from "react";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const mediaPath = `${import.meta.env.BASE_URL}showreel/portfolio-showreel`;
const playlistPath = `${mediaPath}/hls/master.m3u8`;

export default function Showreel() {
  const videoRef = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const [playing, setPlaying] = useState(false);

  const trackRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const width = useTransform(scrollYProgress, [0, 0.78], ["76vw", "88vw"]);

  useEffect(() => {
    const video = videoRef.current;
    if (!("IntersectionObserver" in window)) {
      video.src = `${mediaPath}.mp4`;
      return;
    }

    let inView = false;
    let blocked = false;
    let sourceReady = false;
    let sourceRequested = false;
    let disposed = false;
    let hls;

    function startPlayback() {
      if (!inView || !sourceReady) return;
      blocked = false;
      video.play().catch((error) => {
        if (!inView || error.name !== "NotAllowedError") return;
        blocked = true;
      });
    }

    function retryPlayback(event) {
      if (blocked && !event.target?.closest?.("[data-showreel-play]")) startPlayback();
    }

    function clearPlaybackBlock() {
      blocked = false;
    }

    function setProgressiveFallbackSource() {
      if (disposed) return;
      sourceReady = true;
      video.src = `${mediaPath}.mp4`;
      video.load();
      startPlayback();
    }

    async function loadStream() {
      try {
        const { default: Hls } = await import("hls.js/dist/hls.light.mjs");
        if (disposed) return;

        if (Hls.isSupported()) {
          hls = new Hls({
            capLevelToPlayerSize: true,
            maxBufferLength: 12,
            maxMaxBufferLength: 18,
            backBufferLength: 12,
            abrEwmaDefaultEstimate: 2_500_000,
          });
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            sourceReady = true;
            startPlayback();
          });
          hls.on(Hls.Events.ERROR, (_, data) => {
            if (!data.fatal || disposed) return;
            hls.destroy();
            hls = null;
            setProgressiveFallbackSource();
          });
          hls.loadSource(playlistPath);
          hls.attachMedia(video);
          return;
        }

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = playlistPath;
          video.load();
          sourceReady = true;
          startPlayback();
          return;
        }

        setProgressiveFallbackSource();
      } catch {
        setProgressiveFallbackSource();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      const visible = entry.intersectionRatio >= 0.5;
      if (visible === inView) return;
      inView = visible;
      if (!visible) {
        blocked = false;
        video.pause();
      } else {
        if (!sourceRequested) {
          sourceRequested = true;
          loadStream();
        } else {
          startPlayback();
        }
      }
    }, { threshold: 0.5 });

    observer.observe(video);
    video.addEventListener("playing", clearPlaybackBlock);
    window.addEventListener("click", retryPlayback);
    window.addEventListener("keydown", retryPlayback);
    return () => {
      inView = false;
      disposed = true;
      observer.disconnect();
      hls?.destroy();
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
              preload="none"
              width="1920"
              height="1080"
              poster={`${mediaPath}.webp`}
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

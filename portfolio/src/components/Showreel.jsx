import { useEffect, useRef, useState } from "react";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const mediaPath = `${import.meta.env.BASE_URL}showreel/portfolio-showreel`;

export default function Showreel() {
  const videoRef = useRef(null);
  const retryLoadRef = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [loadState, setLoadState] = useState("idle");
  const [loadPercent, setLoadPercent] = useState(0);

  const trackRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const width = useTransform(scrollYProgress, [0, 0.78], ["76vw", "88vw"]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    let inView = false;
    let blocked = false;
    let sourceReady = false;
    let sourceRequested = false;
    let downloading = false;
    let disposed = false;
    let objectUrl = null;
    const controller = new AbortController();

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

    function markReady() {
      if (disposed) return;
      sourceReady = true;
      downloading = false;
      setLoadPercent(100);
      setLoadState("ready");
      startPlayback();
    }

    function markMediaError() {
      if (disposed || !video.src.startsWith("blob:")) return;
      sourceReady = false;
      downloading = false;
      setLoadState("error");
    }

    async function loadVideo() {
      if (disposed || downloading || sourceReady) return;
      downloading = true;
      setLoadState("loading");
      setLoadPercent(0);

      try {
        const response = await fetch(`${mediaPath}.mp4`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Showreel download failed (${response.status})`);

        const totalBytes = Number(response.headers.get("content-length")) || 0;
        const chunks = [];
        let receivedBytes = 0;
        const reader = response.body?.getReader();
        let blob;

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            receivedBytes += value.byteLength;
            setLoadPercent(totalBytes
              ? Math.min(99, Math.floor((receivedBytes / totalBytes) * 100))
              : null);
          }
          blob = new Blob(chunks, { type: "video/mp4" });
        } else {
          blob = await response.blob();
          setLoadPercent(99);
        }

        if (disposed) return;
        if (!blob.size) throw new Error("The showreel file was empty");

        objectUrl = URL.createObjectURL(blob);
        video.addEventListener("canplay", markReady, { once: true });
        video.src = objectUrl;
        video.load();
      } catch (error) {
        if (disposed || error.name === "AbortError") return;
        downloading = false;
        setLoadState("error");
      }
    }

    function retryLoad() {
      if (disposed || downloading) return;
      sourceReady = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      }
      video.pause();
      video.removeAttribute("src");
      video.load();
      loadVideo();
    }

    retryLoadRef.current = retryLoad;
    video.addEventListener("playing", clearPlaybackBlock);
    video.addEventListener("error", markMediaError);
    window.addEventListener("click", retryPlayback);
    window.addEventListener("keydown", retryPlayback);

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        const visible = entry.intersectionRatio >= 0.5;
        if (visible === inView) return;
        inView = visible;
        if (!visible) {
          blocked = false;
          video.pause();
        } else if (!sourceRequested) {
          sourceRequested = true;
          loadVideo();
        } else {
          startPlayback();
        }
      }, { threshold: 0.5 });

      observer.observe(video);
      return () => {
        inView = false;
        disposed = true;
        controller.abort();
        observer.disconnect();
        video.removeEventListener("playing", clearPlaybackBlock);
        video.removeEventListener("error", markMediaError);
        window.removeEventListener("click", retryPlayback);
        window.removeEventListener("keydown", retryPlayback);
        video.pause();
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        retryLoadRef.current = null;
      };
    }

    inView = true;
    sourceRequested = true;
    loadVideo();

    return () => {
      inView = false;
      disposed = true;
      controller.abort();
      video.removeEventListener("playing", clearPlaybackBlock);
      video.removeEventListener("error", markMediaError);
      window.removeEventListener("click", retryPlayback);
      window.removeEventListener("keydown", retryPlayback);
      video.pause();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      retryLoadRef.current = null;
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

  const isLoading = loadState === "loading";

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
            {(isLoading || loadState === "error") && (
              <div
                className={`showreel__loader${loadState === "error" ? " showreel__loader--error" : ""}`}
                role="status"
                aria-live="polite"
                aria-busy={isLoading}
              >
                <div className="showreel__loader-content">
                  <div className="showreel__loader-topline">
                    <span className="showreel__loader-label">
                      <span className="showreel__loader-light" />
                      {loadState === "error" ? "DOWNLOAD INTERRUPTED" : "LOADING SHOWREEL"}
                    </span>
                    <span className="showreel__loader-spec">1920 × 1080 / 60 FPS</span>
                  </div>
                  {loadState === "error" ? (
                    <div className="showreel__loader-error-content">
                      <p>COULDN’T LOAD THE REEL</p>
                      <button type="button" onClick={() => retryLoadRef.current?.()}>
                        TRY AGAIN <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="showreel__loader-readout">
                        <span className="showreel__loader-number">
                          {loadPercent === null ? "--" : String(loadPercent).padStart(2, "0")}
                        </span>
                        <span className="showreel__loader-percent">%</span>
                      </div>
                      <div className="showreel__loader-bar" aria-hidden="true">
                        <span
                          className={loadPercent === null ? "showreel__loader-bar--indeterminate" : ""}
                          style={loadPercent === null ? undefined : { width: `${loadPercent}%` }}
                        />
                      </div>
                      <div className="showreel__loader-bottomline">
                        <span>FULL QUALITY DOWNLOAD</span>
                        <span>{loadPercent === null ? "RECEIVING FILE" : `${loadPercent}% COMPLETE`}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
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
